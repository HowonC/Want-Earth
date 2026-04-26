import { db } from './db';

export type DemoUser = {
  id: string;
  name: string;
  role: 'contributor' | 'partner' | 'foundation' | 'government';
  isVerified: boolean;
  marketFocus: string;
  headline: string;
};

type QuestRow = {
  id: number;
  title: string;
  summary: string;
  region: string;
  category: string;
  reward_credits: number;
  status: string;
  created_by: string;
};

type UserRow = {
  id: string;
  name: string;
  role: DemoUser['role'];
  is_verified: number;
  market_focus: string;
  headline: string;
};

type QuestForUserRow = {
  id: number;
  title: string;
  summary: string;
  region: string;
  category: string;
  reward_credits: number;
  status: string;
  created_by: string;
  acceptance_id: number | null;
  submission_id: number | null;
  submission_status: string | null;
};

type PendingSubmissionRow = {
  id: number;
  quest_id: number;
  user_id: string;
  evidence: string;
  status: string;
  quest_title: string;
  reward_credits: number;
  contributor_name: string;
};

type RewardRow = {
  id: number;
  credits: number;
  state: string;
  created_at: string;
  title: string;
};

type MetricsRow = {
  verified_humans: number;
  total_quests: number;
  approved_submissions: number;
  total_credits: number;
  rewarded_contributors: number;
};

type SubmissionWithQuestRow = {
  id: number;
  quest_id: number;
  user_id: string;
  reward_credits: number;
};

export function getUsers(): DemoUser[] {
  const rows = db
    .prepare(
      'SELECT id, name, role, is_verified, market_focus, headline FROM users ORDER BY name',
    )
    .all() as UserRow[];

  return rows.map((row) => ({
      id: row.id,
      name: row.name,
      role: row.role,
      isVerified: Boolean(row.is_verified),
      marketFocus: row.market_focus,
      headline: row.headline,
    }));
}

export function getUserById(id: string) {
  const row = db
    .prepare(
      'SELECT id, name, role, is_verified, market_focus, headline FROM users WHERE id = ?',
    )
    .get(id) as UserRow | undefined;

  if (!row) return null;

  return {
    id: row.id,
    name: row.name,
    role: row.role,
    isVerified: Boolean(row.is_verified),
    marketFocus: row.market_focus,
    headline: row.headline,
  } satisfies DemoUser;
}

export function getQuestsForUser(userId?: string | null) {
  const quests = (db
    .prepare(
      `
      SELECT
        q.id,
        q.title,
        q.summary,
        q.region,
        q.category,
        q.reward_credits,
        q.status,
        q.created_by,
        a.id AS acceptance_id,
        s.id AS submission_id,
        s.status AS submission_status
      FROM quests q
      LEFT JOIN acceptances a
        ON a.quest_id = q.id AND a.user_id = ?
      LEFT JOIN submissions s
        ON s.quest_id = q.id AND s.user_id = ?
      ORDER BY q.id DESC
    `,
    )
    .all(userId ?? '', userId ?? '') as QuestForUserRow[]);

  return quests.map((quest) => ({
    id: quest.id,
    title: quest.title,
    summary: quest.summary,
    region: quest.region,
    category: quest.category,
    rewardCredits: quest.reward_credits,
    status: quest.status,
    createdBy: quest.created_by,
    accepted: Boolean(quest.acceptance_id),
    submissionId: quest.submission_id ?? null,
    submissionStatus: quest.submission_status ?? null,
  }));
}

export function createQuest(input: {
  title: string;
  summary: string;
  region: string;
  category: string;
  rewardCredits: number;
  createdBy: string;
}) {
  const result = db
    .prepare(
      `
      INSERT INTO quests (title, summary, region, category, reward_credits, created_by)
      VALUES (@title, @summary, @region, @category, @rewardCredits, @createdBy)
    `,
    )
    .run(input);

  return result.lastInsertRowid;
}

export function acceptQuest(userId: string, questId: number) {
  db.prepare(
    `
      INSERT OR IGNORE INTO acceptances (user_id, quest_id)
      VALUES (?, ?)
    `,
  ).run(userId, questId);
}

export function submitQuest(input: {
  userId: string;
  questId: number;
  evidence: string;
}) {
  return db
    .prepare(
      `
      INSERT INTO submissions (quest_id, user_id, evidence)
      VALUES (@questId, @userId, @evidence)
    `,
    )
    .run(input);
}

export function getPendingSubmissions() {
  const rows = db
    .prepare(
      `
      SELECT
        s.id,
        s.quest_id,
        s.user_id,
        s.evidence,
        s.status,
        q.title AS quest_title,
        q.reward_credits,
        u.name AS contributor_name
      FROM submissions s
      INNER JOIN quests q ON q.id = s.quest_id
      INNER JOIN users u ON u.id = s.user_id
      WHERE s.status = 'pending'
      ORDER BY s.id DESC
    `,
    )
    .all() as PendingSubmissionRow[];

  return rows.map((row) => ({
      id: row.id,
      questId: row.quest_id,
      userId: row.user_id,
      evidence: row.evidence,
      status: row.status,
      questTitle: row.quest_title,
      rewardCredits: row.reward_credits,
      contributorName: row.contributor_name,
    }));
}

export function reviewSubmission(input: {
  submissionId: number;
  verifierId: string;
  decision: 'approved' | 'rejected';
  rationale: string;
}) {
  const submission = db
    .prepare(
      `
      SELECT s.id, s.quest_id, s.user_id, q.reward_credits
      FROM submissions s
      INNER JOIN quests q ON q.id = s.quest_id
      WHERE s.id = ?
    `,
    )
    .get(input.submissionId) as SubmissionWithQuestRow | undefined;

  if (!submission) {
    throw new Error('Submission not found');
  }

  const tx = db.transaction(() => {
    db.prepare(
      `
      UPDATE submissions
      SET status = ?
      WHERE id = ?
    `,
    ).run(input.decision, input.submissionId);

    db.prepare(
      `
      INSERT INTO verification_decisions (submission_id, verifier_id, decision, rationale)
      VALUES (?, ?, ?, ?)
    `,
    ).run(input.submissionId, input.verifierId, input.decision, input.rationale);

    if (input.decision === 'approved') {
      db.prepare(
        `
        INSERT OR IGNORE INTO reward_ledger_entries (user_id, quest_id, submission_id, credits)
        VALUES (?, ?, ?, ?)
      `,
      ).run(
        submission.user_id,
        submission.quest_id,
        input.submissionId,
        submission.reward_credits,
      );
    }
  });

  tx();
}

export function getRewardsForUser(userId: string) {
  const rows = db
    .prepare(
      `
      SELECT r.id, r.credits, r.state, r.created_at, q.title
      FROM reward_ledger_entries r
      INNER JOIN quests q ON q.id = r.quest_id
      WHERE r.user_id = ?
      ORDER BY r.id DESC
    `,
    )
    .all(userId) as RewardRow[];

  return rows.map((row) => ({
      id: row.id,
      credits: row.credits,
      state: row.state,
      createdAt: row.created_at,
      questTitle: row.title,
    }));
}

export function getCommunityMetrics() {
  const metrics = db
    .prepare(
      `
      SELECT
        (SELECT COUNT(*) FROM users WHERE is_verified = 1) AS verified_humans,
        (SELECT COUNT(*) FROM quests) AS total_quests,
        (SELECT COUNT(*) FROM submissions WHERE status = 'approved') AS approved_submissions,
        (SELECT COALESCE(SUM(credits), 0) FROM reward_ledger_entries) AS total_credits,
        (SELECT COUNT(DISTINCT user_id) FROM reward_ledger_entries) AS rewarded_contributors
    `,
    )
    .get() as MetricsRow;

  return {
    verifiedHumans: metrics.verified_humans,
    totalQuests: metrics.total_quests,
    approvedSubmissions: metrics.approved_submissions,
    totalCredits: metrics.total_credits,
    rewardedContributors: metrics.rewarded_contributors,
  };
}

export function getDashboardBootstrap(userId: string) {
  return {
    users: getUsers(),
    currentUser: getUserById(userId),
    quests: getQuestsForUser(userId),
    rewards: getRewardsForUser(userId),
    metrics: getCommunityMetrics(),
    pendingSubmissions: getPendingSubmissions(),
  };
}

export function getQuestById(questId: number) {
  return db.prepare('SELECT * FROM quests WHERE id = ?').get(questId) as QuestRow | undefined;
}
