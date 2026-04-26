import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';

const dataDir = path.join(process.cwd(), '.data');
const dbPath = path.join(dataDir, 'want-earth.sqlite');

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('busy_timeout = 5000');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    is_verified INTEGER NOT NULL DEFAULT 0,
    market_focus TEXT NOT NULL,
    headline TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS quests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    summary TEXT NOT NULL,
    region TEXT NOT NULL,
    category TEXT NOT NULL,
    reward_credits INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'open',
    created_by TEXT NOT NULL,
    verification_mode TEXT NOT NULL DEFAULT 'human_review',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS acceptances (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    quest_id INTEGER NOT NULL,
    accepted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, quest_id)
  );

  CREATE TABLE IF NOT EXISTS submissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    quest_id INTEGER NOT NULL,
    user_id TEXT NOT NULL,
    evidence TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    submitted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, quest_id)
  );

  CREATE TABLE IF NOT EXISTS verification_decisions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    submission_id INTEGER NOT NULL,
    verifier_id TEXT NOT NULL,
    decision TEXT NOT NULL,
    rationale TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS reward_ledger_entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    quest_id INTEGER NOT NULL,
    submission_id INTEGER NOT NULL,
    credits INTEGER NOT NULL,
    state TEXT NOT NULL DEFAULT 'approved',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, quest_id)
  );

  CREATE TABLE IF NOT EXISTS app_meta (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`);

function initializeDatabase() {
  db.exec('BEGIN IMMEDIATE');

  try {
    const seedVersion = db
      .prepare(`SELECT value FROM app_meta WHERE key = 'seed_version'`)
      .get() as { value: string } | undefined;

    if (!seedVersion) {
      const insertUser = db.prepare(`
        INSERT OR IGNORE INTO users (id, name, role, is_verified, market_focus, headline)
        VALUES (@id, @name, @role, @isVerified, @marketFocus, @headline)
      `);

      const seedUsers = [
        {
          id: 'contributor-verified',
          name: 'Mika',
          role: 'contributor',
          isVerified: 1,
          marketFocus: 'Philippines-led demo wedge',
          headline: 'Verified contributor ready to complete local opportunity quests.',
        },
        {
          id: 'observer-unverified',
          name: 'Orbital Partners',
          role: 'partner',
          isVerified: 1,
          marketFocus: 'Partner demand and campaign funding',
          headline: 'Partner looking for verified human work, market signal, and campaign proof.',
        },
        {
          id: 'organizer',
          name: 'Earth Foundation',
          role: 'foundation',
          isVerified: 1,
          marketFocus: 'Public-good mission design',
          headline: 'Foundation creating contribution opportunities with clear proof and reward standards.',
        },
        {
          id: 'verifier',
          name: 'City Resilience Office',
          role: 'government',
          isVerified: 1,
          marketFocus: 'Civic trust and local infrastructure',
          headline: 'Government stakeholder reviewing local infrastructure proof and civic value.',
        },
      ];

      const insertQuest = db.prepare(`
        INSERT INTO quests (title, summary, region, category, reward_credits, created_by)
        VALUES (@title, @summary, @region, @category, @rewardCredits, @createdBy)
      `);

      const seedQuests = [
        {
          title: 'Map trusted local onboarding hubs',
          summary:
            'Identify and submit three trustworthy local spaces where new contributors could learn how verified quests work.',
          region: 'SEA-led / globally extensible',
          category: 'community research',
          rewardCredits: 40,
          createdBy: 'organizer',
        },
        {
          title: 'Translate a contributor onboarding script',
          summary:
            'Turn one short onboarding script into locally usable language while keeping the contribution logic globally reusable.',
          region: 'Philippines / Thailand examples',
          category: 'translation',
          rewardCredits: 55,
          createdBy: 'organizer',
        },
        {
          title: 'Verify real-world quest completion evidence',
          summary:
            'Review one pending submission and confirm whether the evidence is sufficient for reward approval.',
          region: 'Global trust layer',
          category: 'verification',
          rewardCredits: 25,
          createdBy: 'organizer',
        },
      ];

      const insertAcceptance = db.prepare(`
        INSERT OR IGNORE INTO acceptances (user_id, quest_id)
        VALUES (?, ?)
      `);

      const insertSubmission = db.prepare(`
        INSERT OR IGNORE INTO submissions (quest_id, user_id, evidence, status)
        VALUES (?, ?, ?, ?)
      `);

      const insertDecision = db.prepare(`
        INSERT INTO verification_decisions (submission_id, verifier_id, decision, rationale)
        VALUES (?, ?, ?, ?)
      `);

      const insertReward = db.prepare(`
        INSERT OR IGNORE INTO reward_ledger_entries (user_id, quest_id, submission_id, credits)
        VALUES (?, ?, ?, ?)
      `);

      for (const user of seedUsers) {
        insertUser.run(user);
      }

      for (const quest of seedQuests) {
        insertQuest.run(quest);
      }

      insertAcceptance.run('contributor-verified', 1);
      insertSubmission.run(
        1,
        'contributor-verified',
        'Submitted a short list of community hubs with notes on why each space can host trusted onboarding.',
        'approved',
      );

      const seededSubmission = db
        .prepare(
          `
          SELECT id
          FROM submissions
          WHERE quest_id = ? AND user_id = ?
        `,
        )
        .get(1, 'contributor-verified') as { id: number } | undefined;

      if (seededSubmission) {
        const existingDecision = db
          .prepare(
            `
            SELECT id
            FROM verification_decisions
            WHERE submission_id = ?
          `,
          )
          .get(seededSubmission.id) as { id: number } | undefined;

        if (!existingDecision) {
          insertDecision.run(
            seededSubmission.id,
            'verifier',
            'approved',
            'Evidence is specific, inspectable, and fits the quest scope.',
          );
        }

        insertReward.run('contributor-verified', 1, seededSubmission.id, 40);
      }

      db.prepare(
        `
        INSERT OR REPLACE INTO app_meta (key, value)
        VALUES ('seed_version', '1')
      `,
      ).run();
    }

    db.prepare(
      `
      UPDATE users
      SET name = CASE id
        WHEN 'contributor-verified' THEN 'Mika'
        WHEN 'observer-unverified' THEN 'Orbital Partners'
        WHEN 'organizer' THEN 'Earth Foundation'
        WHEN 'verifier' THEN 'City Resilience Office'
        ELSE name
      END,
      role = CASE id
        WHEN 'contributor-verified' THEN 'contributor'
        WHEN 'observer-unverified' THEN 'partner'
        WHEN 'organizer' THEN 'foundation'
        WHEN 'verifier' THEN 'government'
        ELSE role
      END,
      is_verified = CASE id
        WHEN 'contributor-verified' THEN 1
        WHEN 'observer-unverified' THEN 1
        WHEN 'organizer' THEN 1
        WHEN 'verifier' THEN 1
        ELSE is_verified
      END,
      market_focus = CASE id
        WHEN 'contributor-verified' THEN 'SEA-led proof / globally portable'
        WHEN 'observer-unverified' THEN 'Partner demand and campaign funding'
        WHEN 'organizer' THEN 'Public-good mission design'
        WHEN 'verifier' THEN 'Civic trust and local infrastructure'
        ELSE market_focus
      END,
      headline = CASE id
        WHEN 'contributor-verified' THEN 'Verified contributor building visible community value through inspectable participation.'
        WHEN 'observer-unverified' THEN 'Partner looking for verified human work, market signal, and campaign proof.'
        WHEN 'organizer' THEN 'Foundation creating contribution opportunities with clear proof and reward standards.'
        WHEN 'verifier' THEN 'Government stakeholder reviewing local infrastructure proof and civic value.'
        ELSE headline
      END
      WHERE id IN ('contributor-verified', 'observer-unverified', 'organizer', 'verifier')
    `,
    ).run();

    db.prepare(
      `
      UPDATE quests
      SET
        title = CASE id
          WHEN 1 THEN 'Map trustworthy community onboarding nodes'
          WHEN 2 THEN 'Adapt a contribution guide for a local context'
          WHEN 3 THEN 'Review completion evidence for contribution integrity'
          ELSE title
        END,
        summary = CASE id
          WHEN 1 THEN 'Identify places, people, or channels that can responsibly help new participants enter the contribution economy without reducing it to a job board.'
          WHEN 2 THEN 'Rewrite one onboarding guide so it fits a local language or region while preserving the same contribution logic for any geography.'
          WHEN 3 THEN 'Inspect a pending submission and decide whether the claimed contribution created real, reviewable value for the community.'
          ELSE summary
        END,
        region = CASE id
          WHEN 1 THEN 'SEA-led first proof / globally extensible'
          WHEN 2 THEN 'Local context, global contribution logic'
          WHEN 3 THEN 'Global trust layer'
          ELSE region
        END,
        category = CASE id
          WHEN 1 THEN 'community architecture'
          WHEN 2 THEN 'local adaptation'
          WHEN 3 THEN 'verification'
          ELSE category
        END
      WHERE id IN (1, 2, 3)
    `,
    ).run();

    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

initializeDatabase();

export { db };
