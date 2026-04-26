'use client';

import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { MiniKit } from '@worldcoin/minikit-js';
import { Tokens, tokenToDecimals } from '@worldcoin/minikit-js/commands';

type DemoUser = {
  id: string;
  name: string;
  role: 'contributor' | 'partner' | 'foundation' | 'government';
  isVerified: boolean;
  marketFocus: string;
  headline: string;
};

type Quest = {
  id: number;
  title: string;
  summary: string;
  region: string;
  category: string;
  rewardCredits: number;
  status: string;
  createdBy: string;
  accepted: boolean;
  submissionId: number | null;
  submissionStatus: string | null;
};

type Reward = {
  id: number;
  credits: number;
  state: string;
  createdAt: string;
  questTitle: string;
};

type PendingSubmission = {
  id: number;
  questId: number;
  userId: string;
  evidence: string;
  status: string;
  questTitle: string;
  rewardCredits: number;
  contributorName: string;
};

type Metrics = {
  verifiedHumans: number;
  totalQuests: number;
  approvedSubmissions: number;
  totalCredits: number;
  rewardedContributors: number;
};

type Bootstrap = {
  users: DemoUser[];
  currentUser: DemoUser | null;
  quests: Quest[];
  rewards: Reward[];
  metrics: Metrics;
  pendingSubmissions: PendingSubmission[];
};

type EconomicLayer =
  | 'Attention'
  | 'Market Intelligence'
  | 'Distribution'
  | 'Trust & Verification'
  | 'Human Capital'
  | 'Operations'
  | 'Local Infrastructure'
  | 'Creative Production'
  | 'Care / Continuity'
  | 'Capital Allocation';

type SourceType = 'Community' | 'Foundation' | 'Partner' | 'Agent' | 'Creator' | 'Local Project';
type MissionRoomStatus = 'none' | 'coming_soon' | 'manual_link' | 'active';
type LayerScores = Partial<Record<EconomicLayer, number>>;
type SourceScores = Partial<Record<SourceType, LayerScores>>;
type StakeholderRole = DemoUser['role'];

type Mission = {
  id: number;
  title: string;
  building: string;
  economicLayer: EconomicLayer;
  sourceType: SourceType;
  location: string;
  xp: number;
  participants: number;
  capacity: number;
  estimatedTime: string;
  requestedWork: string;
  valueCreated: string;
  proofRequired: string;
  whyItMatters: string;
  giveBackRate?: string;
  futureRewardPool: string;
  missionRoomStatus: MissionRoomStatus;
  worldChatInviteLink?: string;
  missionRoomMemberCount: number;
  activeUpdateCount: number;
  x: number;
  buildingHeight: number;
  locked?: boolean;
  quest?: Quest;
};

type ContributorStar = {
  id: string;
  name: string;
  title: string;
  xp: number;
  approvedContributions: number;
  revenueLinkedCampaigns: number;
  giveBackPoolsSupported: string;
  nextUnlock: string;
  strongestLayers: EconomicLayer[];
  sourceScores: SourceScores;
  recentProof: string;
  x: number;
};

type FloatingEvent = {
  id: string;
  title: string;
  kind: 'Community Event' | 'Partner Promotion' | 'Foundation Sprint' | 'Civic Forum';
  host: string;
  hostRole: SourceType;
  hostReputation: number;
  trustNote: string;
  reward: string;
  schedule: string;
  x: number;
  y: number;
};

const radarAxes: EconomicLayer[] = [
  'Attention',
  'Market Intelligence',
  'Trust & Verification',
  'Human Capital',
  'Local Infrastructure',
  'Creative Production',
  'Operations',
  'Capital Allocation',
];

const layerColors: Record<EconomicLayer, string> = {
  Attention: '#ff4fb8',
  'Market Intelligence': '#8758ff',
  Distribution: '#3f8cff',
  'Trust & Verification': '#f2bd35',
  'Human Capital': '#31c76a',
  Operations: '#ff6157',
  'Local Infrastructure': '#1fcb8f',
  'Creative Production': '#a965ff',
  'Care / Continuity': '#ff9d42',
  'Capital Allocation': '#f6f7fb',
};

const sourceColors: Record<SourceType, string> = {
  Community: '#38bdf8',
  Foundation: '#f2bd35',
  Partner: '#8758ff',
  Agent: '#96a0b8',
  Creator: '#ff4fb8',
  'Local Project': '#1fcb8f',
};

const REWARD_TREASURY_ADDRESS = process.env.NEXT_PUBLIC_REWARD_TREASURY_ADDRESS;

const roleLabels: Record<StakeholderRole, string> = {
  contributor: 'Contributor',
  partner: 'Partner',
  foundation: 'Foundation',
  government: 'Government',
};

function canReviewContribution(role: StakeholderRole) {
  return role === 'partner' || role === 'foundation' || role === 'government';
}

const missionTemplates: Array<Omit<Mission, 'id' | 'xp' | 'quest'>> = [
  {
    title: 'Help launch a creator-funded public project',
    building: 'Attention Exchange',
    economicLayer: 'Attention',
    sourceType: 'Creator',
    location: 'Remote / SEA-led launch wedge',
    participants: 28,
    capacity: 80,
    estimatedTime: '35 min',
    requestedWork: 'Subscribe, share, comment, clip, or localize launch content.',
    valueCreated: 'Audience growth, ad revenue potential, sponsor value, and public project capital.',
    proofRequired: 'Screenshot, link, or contribution note.',
    whyItMatters:
      'Attention becomes serious when it is human, inspectable, and connected to a project that can return value to its contributors.',
    giveBackRate: '90% campaign give-back placeholder',
    futureRewardPool: 'Future creator revenue pool eligibility, not active token payout.',
    missionRoomStatus: 'coming_soon',
    missionRoomMemberCount: 12,
    activeUpdateCount: 3,
    x: 13,
    buildingHeight: 118,
  },
  {
    title: 'Interview 3 former World users',
    building: 'Market Observatory',
    economicLayer: 'Market Intelligence',
    sourceType: 'Foundation',
    location: 'SEA-first / globally reusable research format',
    participants: 14,
    capacity: 32,
    estimatedTime: '45 min',
    requestedWork: 'Ask why they stopped using World App and summarize the recurring reasons.',
    valueCreated: 'Dormant user reactivation insight and better localization strategy.',
    proofRequired: 'Structured summary without private personal data.',
    whyItMatters:
      'AI can scrape signals, but verified humans can still reveal why people trust, ignore, join, or leave a system.',
    futureRewardPool: 'Research reputation can later qualify users for partner intelligence pools.',
    missionRoomStatus: 'coming_soon',
    missionRoomMemberCount: 8,
    activeUpdateCount: 1,
    x: 28,
    buildingHeight: 142,
  },
  {
    title: 'Verify 50 local food access reports',
    building: 'Trust Bureau',
    economicLayer: 'Trust & Verification',
    sourceType: 'Local Project',
    location: 'Local proof sprint',
    participants: 7,
    capacity: 18,
    estimatedTime: '25 min',
    requestedWork: 'Check whether submitted locations, prices, and notes are accurate.',
    valueCreated: 'Reliable local food data and higher confidence in community reward allocation.',
    proofRequired: 'Verification decision + short rationale.',
    whyItMatters:
      'No contribution economy survives if proof is fake. Trust work is the immune system of Want: Earth.',
    futureRewardPool: 'Verifier reputation can unlock higher-stakes review missions.',
    missionRoomStatus: 'coming_soon',
    missionRoomMemberCount: 6,
    activeUpdateCount: 2,
    x: 43,
    buildingHeight: 108,
  },
  {
    title: 'Help one user learn an AI tool',
    building: 'Learning Guild',
    economicLayer: 'Human Capital',
    sourceType: 'Community',
    location: 'Remote or local',
    participants: 19,
    capacity: 40,
    estimatedTime: '60 min',
    requestedWork: 'Guide one contributor through a useful AI workflow and summarize what changed.',
    valueCreated: 'Higher contributor capability and a stronger future mission pool.',
    proofRequired: 'Support summary + learner reflection.',
    whyItMatters:
      'The system should not only reward existing skill. It should help people become capable of more valuable contribution.',
    futureRewardPool: 'Human-capital reputation can unlock mentor and operator roles.',
    missionRoomStatus: 'coming_soon',
    missionRoomMemberCount: 15,
    activeUpdateCount: 4,
    x: 57,
    buildingHeight: 96,
  },
  {
    title: 'Map affordable food options near your area',
    building: 'Local Infrastructure Lab',
    economicLayer: 'Local Infrastructure',
    sourceType: 'Local Project',
    location: 'SEA demo wedge / portable local template',
    participants: 21,
    capacity: 50,
    estimatedTime: '40 min',
    requestedWork: 'Find and verify affordable meal options with price, location, and quality notes.',
    valueCreated: 'Food access data and a pipeline for local community projects.',
    proofRequired: 'Short report + optional photo or location evidence.',
    whyItMatters:
      'Want: Earth becomes real when verified contribution touches food, energy, housing, education, mobility, and local resilience.',
    futureRewardPool: 'Local project receipts can later connect to sponsor or partner pools.',
    missionRoomStatus: 'coming_soon',
    missionRoomMemberCount: 18,
    activeUpdateCount: 5,
    x: 72,
    buildingHeight: 132,
  },
  {
    title: 'Create three short-form scripts for Want: Earth',
    building: 'Creative Studio',
    economicLayer: 'Creative Production',
    sourceType: 'Creator',
    location: 'Remote / launch content',
    participants: 11,
    capacity: 28,
    estimatedTime: '50 min',
    requestedWork: 'Write three 30-second scripts explaining why verified human contribution matters.',
    valueCreated: 'Launch content assets, campaign material, education reach, and cultural adoption.',
    proofRequired: 'Text submission or media link.',
    whyItMatters:
      'Culture does not distribute itself. Someone has to make the assets that help a new economic primitive become legible.',
    giveBackRate: '80% creator campaign placeholder',
    futureRewardPool: 'Future creator campaign receipt, no live token economy in MVP.',
    missionRoomStatus: 'coming_soon',
    missionRoomMemberCount: 9,
    activeUpdateCount: 2,
    x: 86,
    buildingHeight: 124,
  },
  {
    title: 'Bring qualified users into a partner beta',
    building: 'Distribution Port',
    economicLayer: 'Distribution',
    sourceType: 'Partner',
    location: 'Coming soon',
    participants: 0,
    capacity: 0,
    estimatedTime: 'Locked',
    requestedWork: 'Recruit and onboard real users who match the target profile.',
    valueCreated: 'Qualified acquisition and local expansion.',
    proofRequired: 'Referral proof and activation evidence.',
    whyItMatters: 'Distribution becomes a serious layer after proof, reputation, and partner quality controls mature.',
    futureRewardPool: 'Deferred expansion vertical.',
    missionRoomStatus: 'none',
    missionRoomMemberCount: 0,
    activeUpdateCount: 0,
    x: 22,
    buildingHeight: 74,
    locked: true,
  },
  {
    title: 'Coordinate a 7-day local research sprint',
    building: 'Operations Center',
    economicLayer: 'Operations',
    sourceType: 'Foundation',
    location: 'Coming soon',
    participants: 0,
    capacity: 0,
    estimatedTime: 'Locked',
    requestedWork: 'Manage contributors, track submissions, summarize results.',
    valueCreated: 'Execution capacity and lower coordination cost.',
    proofRequired: 'Sprint report and contributor status log.',
    whyItMatters: 'Operations is where missions become projects, but it needs Mission Room coordination first.',
    futureRewardPool: 'Deferred operator reputation.',
    missionRoomStatus: 'none',
    missionRoomMemberCount: 0,
    activeUpdateCount: 0,
    x: 36,
    buildingHeight: 78,
    locked: true,
  },
  {
    title: 'Help new contributors finish their first mission',
    building: 'Care Commons',
    economicLayer: 'Care / Continuity',
    sourceType: 'Community',
    location: 'Coming soon',
    participants: 0,
    capacity: 0,
    estimatedTime: 'Locked',
    requestedWork: 'Guide new contributors through their first contribution.',
    valueCreated: 'Activation, retention, and reduced dropout.',
    proofRequired: 'Support summary and user outcome.',
    whyItMatters: 'Care is not decoration. It is the layer that keeps people participating.',
    futureRewardPool: 'Deferred support reputation.',
    missionRoomStatus: 'none',
    missionRoomMemberCount: 0,
    activeUpdateCount: 0,
    x: 64,
    buildingHeight: 76,
    locked: true,
  },
  {
    title: 'Review reward pool proposals',
    building: 'Capital Forum',
    economicLayer: 'Capital Allocation',
    sourceType: 'Community',
    location: 'Coming soon',
    participants: 0,
    capacity: 0,
    estimatedTime: 'Locked',
    requestedWork: 'Evaluate proposed missions based on value created, feasibility, and proof standard.',
    valueCreated: 'Better allocation, transparent funding, and community legitimacy.',
    proofRequired: 'Structured review.',
    whyItMatters: 'Capital allocation should arrive after the system can prove useful work without fake token theater.',
    futureRewardPool: 'Deferred governance reputation.',
    missionRoomStatus: 'none',
    missionRoomMemberCount: 0,
    activeUpdateCount: 0,
    x: 78,
    buildingHeight: 82,
    locked: true,
  },
];

const contributorStars: ContributorStar[] = [
  {
    id: 'mika',
    name: 'Mika',
    title: 'Local infrastructure scout',
    xp: 4820,
    approvedContributions: 38,
    revenueLinkedCampaigns: 3,
    giveBackPoolsSupported: '$12.4k simulated',
    nextUnlock: 'Campaign Operator: complete 3 Operations missions with 85% approval.',
    strongestLayers: ['Creative Production', 'Market Intelligence', 'Attention'],
    recentProof: 'Created launch scripts, interviewed former users, and mapped local contribution paths.',
    x: 18,
    sourceScores: {
      Community: { Attention: 42, 'Human Capital': 66, 'Local Infrastructure': 58 },
      Foundation: { 'Market Intelligence': 74, 'Trust & Verification': 42, 'Human Capital': 55 },
      Creator: { Attention: 82, 'Creative Production': 92 },
      'Local Project': { 'Local Infrastructure': 68, 'Trust & Verification': 35 },
    },
  },
  {
    id: 'arun',
    name: 'Arun',
    title: 'Trust and verification reviewer',
    xp: 3910,
    approvedContributions: 31,
    revenueLinkedCampaigns: 1,
    giveBackPoolsSupported: '$4.8k simulated',
    nextUnlock: 'Senior Verifier: review 10 more proofs without rejection reversal.',
    strongestLayers: ['Trust & Verification', 'Market Intelligence', 'Operations'],
    recentProof: 'Reviewed proof quality and protected one-human-one-reward assumptions.',
    x: 38,
    sourceScores: {
      Foundation: { 'Trust & Verification': 86, 'Market Intelligence': 62 },
      Partner: { 'Market Intelligence': 54, Operations: 40 },
      Community: { 'Human Capital': 35, 'Trust & Verification': 45 },
    },
  },
  {
    id: 'lina',
    name: 'Lina',
    title: 'Contribution path builder',
    xp: 3440,
    approvedContributions: 27,
    revenueLinkedCampaigns: 2,
    giveBackPoolsSupported: '$7.1k simulated',
    nextUnlock: 'Local Project Lead: create one repeatable mission template.',
    strongestLayers: ['Human Capital', 'Local Infrastructure', 'Creative Production'],
    recentProof: 'Turned contributor onboarding into reusable local mission formats.',
    x: 58,
    sourceScores: {
      Community: { 'Human Capital': 80, 'Care / Continuity': 60, Attention: 38 },
      Creator: { 'Creative Production': 72, Attention: 48 },
      'Local Project': { 'Local Infrastructure': 76, 'Trust & Verification': 32 },
    },
  },
  {
    id: 'noah',
    name: 'Noah',
    title: 'Observer candidate',
    xp: 1210,
    approvedContributions: 8,
    revenueLinkedCampaigns: 0,
    giveBackPoolsSupported: '$0 simulated',
    nextUnlock: 'Contributor: finish one approved proof submission.',
    strongestLayers: ['Attention', 'Human Capital', 'Market Intelligence'],
    recentProof: 'Explored missions and submitted early product feedback after verification.',
    x: 78,
    sourceScores: {
      Community: { Attention: 38, 'Human Capital': 32 },
      Foundation: { 'Market Intelligence': 28 },
    },
  },
];

const floatingEvents: FloatingEvent[] = [
  {
    id: 'local-builder-night',
    title: 'Local Builder Night',
    kind: 'Community Event',
    host: 'Earth Seoul Circle',
    hostRole: 'Community',
    hostReputation: 92,
    trustNote: '18 approved events, 96% attendee review completion.',
    reward: 'Attendance badge + 12 XP',
    schedule: 'Tonight / local',
    x: 20,
    y: 35,
  },
  {
    id: 'partner-launch-signal',
    title: 'Partner Launch Signal',
    kind: 'Partner Promotion',
    host: 'Orbital Partners',
    hostRole: 'Partner',
    hostReputation: 87,
    trustNote: 'Verified partner, 4 funded campaigns, no unresolved disputes.',
    reward: '5 USDC + campaign receipt',
    schedule: '48h campaign',
    x: 72,
    y: 31,
  },
  {
    id: 'food-map-sprint',
    title: 'Food Access Mapping Sprint',
    kind: 'Civic Forum',
    host: 'City Resilience Office',
    hostRole: 'Local Project',
    hostReputation: 81,
    trustNote: 'Civic stakeholder, reviewed by foundation verifier pool.',
    reward: '20 XP + review eligibility',
    schedule: 'Weekend sprint',
    x: 52,
    y: 42,
  },
];

async function jsonFetch<T>(url: string, userId: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      'x-demo-user-id': userId,
      ...(init?.headers ?? {}),
    },
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || 'Request failed');
  }

  return response.json();
}

function buildMissions(quests: Quest[]): Mission[] {
  const liveTemplates = missionTemplates.filter((mission) => !mission.locked);
  const lockedTemplates = missionTemplates.filter((mission) => mission.locked);

  const liveMissions = liveTemplates.map((template, index) => {
    const quest = quests[index % Math.max(quests.length, 1)];
    return {
      ...template,
      id: quest?.id ?? -(index + 1),
      xp: quest?.rewardCredits ?? 20 + index * 8,
      quest,
    };
  });

  const lockedMissions = lockedTemplates.map((template, index) => ({
    ...template,
    id: -(index + 100),
    xp: 0,
  }));

  return [...liveMissions, ...lockedMissions];
}

function getStarStyle(star: ContributorStar) {
  const size = 20 + Math.min(star.xp / 180, 30);
  const top = 16 + contributorStars.findIndex((candidate) => candidate.id === star.id) * 11;
  const brightness = 0.64 + Math.min(star.xp / 9000, 0.34);

  return {
    left: `${star.x}%`,
    top: `${top}%`,
    width: size,
    height: size,
    opacity: brightness,
    boxShadow: `0 0 ${Math.round(size * 1.4)}px rgba(255, 255, 255, ${brightness})`,
  };
}

function getMissionRewardLabel(mission: Mission) {
  if (mission.locked) return 'Locked';
  if (mission.economicLayer === 'Attention') return `5 USDC + ${mission.xp} XP`;
  if (mission.economicLayer === 'Market Intelligence') return `3 USDC + ${mission.xp} XP`;
  if (mission.economicLayer === 'Local Infrastructure') return `2 USDC + ${mission.xp} XP`;
  return `${mission.xp} XP`;
}

function sourceTotals(sourceScores: SourceScores) {
  return Object.entries(sourceScores).map(([source, scores]) => {
    const total = Object.values(scores ?? {}).reduce((sum, value) => sum + (value ?? 0), 0);
    return { source: source as SourceType, total };
  });
}

function ContributionStarChart({ sourceScores, size = 230 }: { sourceScores: SourceScores; size?: number }) {
  const center = size / 2;
  const radius = size * 0.37;
  const axisPoints = radarAxes.map((_, index) => {
    const angle = (Math.PI * 2 * index) / radarAxes.length - Math.PI / 2;
    return {
      x: center + Math.cos(angle) * radius,
      y: center + Math.sin(angle) * radius,
      labelX: center + Math.cos(angle) * (radius + 22),
      labelY: center + Math.sin(angle) * (radius + 22),
    };
  });

  function polygonPoints(scores: LayerScores) {
    return radarAxes
      .map((axis, index) => {
        const value = Math.max(0, Math.min(scores[axis] ?? 0, 100)) / 100;
        const angle = (Math.PI * 2 * index) / radarAxes.length - Math.PI / 2;
        return `${center + Math.cos(angle) * radius * value},${center + Math.sin(angle) * radius * value}`;
      })
      .join(' ');
  }

  return (
    <div className="contribution-chart" style={{ width: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Contribution Star radar chart">
        <defs>
          <filter id="radar-soft-glow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="3.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <radialGradient id="radar-center-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx={center} cy={center} r={radius * 0.94} fill="url(#radar-center-glow)" className="radar-halo" />
        {[0.25, 0.5, 0.75, 1].map((scale) => (
          <polygon
            key={scale}
            points={axisPoints
              .map((point) => `${center + (point.x - center) * scale},${center + (point.y - center) * scale}`)
              .join(' ')}
            className="radar-grid"
          />
        ))}
        {axisPoints.map((point, index) => (
          <g key={radarAxes[index]}>
            <line x1={center} y1={center} x2={point.x} y2={point.y} className="radar-axis" />
            <text x={point.labelX} y={point.labelY} textAnchor="middle" dominantBaseline="middle" className="radar-label">
              {radarAxes[index].replace('Market Intelligence', 'Market').replace('Trust & Verification', 'Trust').replace('Local Infrastructure', 'Local')}
            </text>
          </g>
        ))}
        {Object.entries(sourceScores).map(([source, scores]) => (
          <polygon
            key={source}
            points={polygonPoints(scores ?? {})}
            fill={sourceColors[source as SourceType]}
            stroke={sourceColors[source as SourceType]}
            className="radar-polygon"
            filter="url(#radar-soft-glow)"
          />
        ))}
        <circle cx={center} cy={center} r="3" className="radar-core" />
      </svg>
    </div>
  );
}

export function WantEarthApp({ bootstrap }: { bootstrap: Bootstrap }) {
  const [hasStarted, setHasStarted] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState(bootstrap.currentUser?.id ?? bootstrap.users[0]?.id ?? 'contributor-verified');
  const [users] = useState(bootstrap.users);
  const [quests, setQuests] = useState(bootstrap.quests);
  const [rewards, setRewards] = useState(bootstrap.rewards);
  const [metrics, setMetrics] = useState(bootstrap.metrics);
  const [pendingSubmissions, setPendingSubmissions] = useState(bootstrap.pendingSubmissions);
  const [mode, setMode] = useState<'day' | 'night'>('day');
  const [selectedMission, setSelectedMission] = useState<Mission | null>(null);
  const [selectedStar, setSelectedStar] = useState<ContributorStar | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<FloatingEvent | null>(null);
  const [evidenceDraft, setEvidenceDraft] = useState('');
  const [roomMessage, setRoomMessage] = useState<string | null>(null);
  const [message, setMessage] = useState("Earth Agent found missions across today's economic value layers.");
  const [error, setError] = useState<string | null>(null);
  const [mobileTab, setMobileTab] = useState<'planet' | 'passport' | 'review'>('planet');
  const [isWorldApp, setIsWorldApp] = useState(false);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);

  const selectedUser = useMemo(() => users.find((user) => user.id === selectedUserId) ?? users[0], [selectedUserId, users]);
  const missions = useMemo(() => buildMissions(quests), [quests]);
  const activeQuest = selectedMission?.quest;
  const activeReward = rewards[0];
  const passportStar = contributorStars[0];

  async function refreshAll(nextUserId = selectedUserId) {
    const [questResponse, rewardResponse, metricsResponse] = await Promise.all([
      jsonFetch<{ quests: Quest[] }>('/api/quests', nextUserId),
      jsonFetch<{ rewards: Reward[] }>('/api/me/rewards', nextUserId),
      jsonFetch<{ metrics: Metrics }>('/api/community/metrics', nextUserId),
    ]);

    setQuests(questResponse.quests);
    setRewards(rewardResponse.rewards);
    setMetrics(metricsResponse.metrics);

    const nextUser = users.find((user) => user.id === nextUserId) ?? selectedUser;
    if (canReviewContribution(nextUser.role)) {
      const pending = await jsonFetch<{ pendingSubmissions: PendingSubmission[] }>('/api/bootstrap?pending=1', nextUserId);
      setPendingSubmissions(pending.pendingSubmissions);
    } else {
      setPendingSubmissions([]);
    }
  }

  useEffect(() => {
    refreshAll().catch((err) => setError(err.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedUserId]);

  useEffect(() => {
    setIsWorldApp(MiniKit.isInWorldApp());
  }, []);

  function switchUser(userId: string) {
    setSelectedUserId(userId);
    setMessage('Earth Agent recalibrated missions for the selected role.');
    setError(null);
  }

  async function handleStartMission() {
    if (!activeQuest || selectedMission?.locked) {
      setMessage('This layer is visible as product direction, but not live in the hackathon MVP yet.');
      return;
    }

    setError(null);
    try {
      await jsonFetch(`/api/quests/${activeQuest.id}/accept`, selectedUserId, { method: 'POST' });
      setMessage('Mission started. Agent recommends coordination first, then proof submission.');
      await refreshAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start mission.');
    }
  }

  async function handleSubmitProof() {
    if (!activeQuest) return;

    setError(null);
    try {
      await jsonFetch('/api/submissions', selectedUserId, {
        method: 'POST',
        body: JSON.stringify({
          questId: activeQuest.id,
          evidence: evidenceDraft || 'Demo proof: contribution completed and ready for review.',
        }),
      });
      setEvidenceDraft('');
      setMessage('Proof submitted. A verifier can now decide whether this work affects the ledger.');
      await refreshAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit proof.');
    }
  }

  async function handleReview(submissionId: number, decision: 'approved' | 'rejected') {
    setError(null);
    try {
      await jsonFetch(`/api/submissions/${submissionId}/review`, selectedUserId, {
        method: 'POST',
        body: JSON.stringify({
          decision,
          rationale:
            decision === 'approved'
              ? 'Contribution evidence is specific, inspectable, and useful to the community.'
              : 'Contribution evidence needs clearer proof before it can affect the ledger.',
        }),
      });
      setMessage(`Mission ${decision}. The ledger only updates after review.`);
      await refreshAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to review mission.');
    }
  }

  async function handleWorldLogin() {
    if (!MiniKit.isInWorldApp()) {
      setHasStarted(true);
      setMessage('Desktop preview opened. Real wallet auth runs only inside World App.');
      return;
    }

    try {
      const result = await MiniKit.walletAuth({
        nonce: crypto.randomUUID().replaceAll('-', '').slice(0, 16),
        statement: 'Sign in to Want: Earth to join verified contribution missions.',
        fallback: () => ({
          address: 'demo-world-wallet',
          message: 'fallback',
          signature: 'fallback',
        }),
      });

      if (result.data.address) {
        setWalletAddress(result.data.address);
        setHasStarted(true);
        setMessage('World wallet authenticated. Rewardable actions can now be gated by real World App context.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'World login was not completed.');
    }
  }

  async function openMissionRoom(mission: Mission) {
    if (mission.worldChatInviteLink) {
      window.open(mission.worldChatInviteLink, '_blank', 'noopener,noreferrer');
      return;
    }

    if (!MiniKit.isInWorldApp()) {
      setRoomMessage('Open this Mini App inside World App to send Mission Room invites through World Chat.');
      return;
    }

    try {
      const result = await MiniKit.chat({
        message: `Want: Earth mission invite: ${mission.title}\nLayer: ${mission.economicLayer}\nReward: ${getMissionRewardLabel(mission)}\nJoin if you can contribute proof.`,
        fallback: () => ({ status: 'fallback', version: 1 }),
      });
      setRoomMessage(`World Chat opened. Sent to ${'count' in result.data ? result.data.count : 'selected'} contact(s).`);
    } catch (err) {
      setRoomMessage(err instanceof Error ? err.message : 'World Chat invite was not completed.');
    }
  }

  async function handleFundTinyQuestPool() {
    if (!MiniKit.isInWorldApp()) {
      setMessage('Open inside World App to fund a tiny real WLD quest pool. Desktop keeps this as simulated.');
      return;
    }

    if (!REWARD_TREASURY_ADDRESS?.startsWith('0x')) {
      setMessage('Set NEXT_PUBLIC_REWARD_TREASURY_ADDRESS to a whitelisted World Chain address before real WLD funding.');
      return;
    }

    try {
      const result = await MiniKit.pay({
        reference: crypto.randomUUID(),
        to: REWARD_TREASURY_ADDRESS,
        tokens: [
          {
            symbol: Tokens.WLD,
            token_amount: tokenToDecimals(0.1, Tokens.WLD).toString(),
          },
        ],
        description: 'Fund a tiny Want: Earth demo quest pool',
        fallback: () => ({
          transactionId: 'fallback',
          reference: 'fallback',
          from: 'fallback',
          chain: 'worldchain' as const,
          timestamp: new Date().toISOString(),
        }),
      });
      setMessage(`Quest pool funding submitted: ${result.data.transactionId}`);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'WLD funding was not completed.');
    }
  }

  function handleEventReview() {
    setMessage('Event review submitted. Organizer reputation would update only after attendee verification.');
  }

  if (!hasStarted) {
    return (
      <main className="mini-onboarding">
        <section className="phone-frame">
          <div className="phone-status">
            <span>9:41</span>
            <span>World Mini App</span>
          </div>
          <div className="onboarding-orbit">
            <div className="onboarding-globe">
              <span className="globe-shine" />
              <span className="globe-land land-a" />
              <span className="globe-land land-b" />
              <span className="globe-land land-c" />
              <span className="globe-orbit orbit-a" />
              <span className="globe-orbit orbit-b" />
            </div>
          </div>
          <div className="onboarding-copy">
            <p className="planet-kicker">Want: Earth</p>
            <h1>World proves humans. Earth proves contribution.</h1>
            <p>
              Join a verified activity economy where useful work becomes proof, reputation, and future reward eligibility.
            </p>
          </div>
          <div className="login-card">
            <div className="login-row">
              <span className={selectedUser.isVerified ? 'verified-dot' : 'blocked-dot'} />
              <div>
                <strong>{isWorldApp ? 'World App detected' : selectedUser.isVerified ? 'Proof of human demo ready' : 'Preview mode selected'}</strong>
                <p>{selectedUser.name} / {roleLabels[selectedUser.role]}</p>
              </div>
            </div>
            <select value={selectedUserId} onChange={(event) => switchUser(event.target.value)} className="role-select mobile-role-select" aria-label="Select demo role">
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name} / {roleLabels[user.role]}
                </option>
              ))}
            </select>
            <button
              className="world-login-button"
              onClick={() => void handleWorldLogin()}
            >
              {isWorldApp ? 'Sign in with World Wallet' : selectedUser.isVerified ? 'Enter demo preview' : 'Preview without rewards'}
            </button>
            <p className="small-copy">
              Desktop uses safe preview. Inside World App, this button uses MiniKit wallet auth; proof and payment responses still need backend verification.
            </p>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className={`planet-app ${mode} mobile-${mobileTab}`}>
      <div className="mini-app-bar">
        <div>
          <span>Want: Earth</span>
          <strong>{walletAddress ? `Wallet ${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}` : selectedUser.isVerified ? `${roleLabels[selectedUser.role]} verified` : 'Preview mode'}</strong>
        </div>
        <button onClick={() => setHasStarted(false)}>Switch</button>
      </div>
      <section className="planet-viewport">
        <header className="planet-topbar">
          <div>
            <p className="planet-kicker">Want: Earth</p>
            <h1>Planet 1: Earth</h1>
          </div>
          <div className="topbar-actions">
            <select value={selectedUserId} onChange={(event) => switchUser(event.target.value)} className="role-select" aria-label="Select demo role">
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name} / {roleLabels[user.role]}
                </option>
              ))}
            </select>
            <button className="mode-button" onClick={() => setMode((current) => (current === 'day' ? 'night' : 'day'))}>
              {mode === 'day' ? 'Contribution Sky' : 'Quest Planet'}
              <span aria-hidden="true">-&gt;</span>
            </button>
          </div>
        </header>

        <div className="agent-panel">
          <div className="agent-dot" />
          <div>
            <strong>Earth Agent</strong>
            <p>{message}</p>
          </div>
        </div>

        <div className="verification-chip">
          <span className={selectedUser.isVerified ? 'verified-dot' : 'blocked-dot'} />
          {selectedUser.isVerified ? 'Verified human' : 'Verification required for rewards'}
        </div>

        {mode === 'day' ? (
          <div className="day-sky" aria-label="Quest Planet">
            <div className="sun" />
            <div className="cloud cloud-a" />
            <div className="cloud cloud-b" />
            {floatingEvents.map((event) => (
              <button
                key={event.id}
                className="event-balloon"
                style={{ left: `${event.x}%`, top: `${event.y}%`, '--event-color': sourceColors[event.hostRole] } as CSSProperties}
                onClick={() => setSelectedEvent(event)}
                aria-label={`Open ${event.title}`}
              >
                <span className="balloon-bubble">
                  <strong>{event.kind}</strong>
                  <small>{event.reward}</small>
                </span>
                <span className="balloon-rope" />
                <span className="balloon-basket" />
              </button>
            ))}
            <div className="planet-arc">
              <div className="planet-ring" />
              {missions.map((mission) => (
                <button
                  key={`${mission.building}-${mission.id}`}
                  className={`mission-building value-building ${mission.locked ? 'locked-building' : ''}`}
                  style={{
                    left: `${mission.x}%`,
                    height: mission.buildingHeight,
                    borderTopColor: layerColors[mission.economicLayer],
                  }}
                  onClick={() => {
                    setSelectedMission(mission);
                    setRoomMessage(null);
                    setError(null);
                  }}
                  aria-label={`Open ${mission.building}`}
                >
                  <span className={mission.locked ? 'locked-marker' : 'quest-marker'}>{mission.locked ? 'lock' : '!'}</span>
                  <span className="building-roof" />
                  <span className="building-window window-one" />
                  <span className="building-window window-two" />
                  <span className="building-label">{mission.building}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="night-sky" aria-label="Contribution Sky">
            <div className="moon" />
            <div className="starfield" />
            <p className="sky-caption">Contribution Stars show which economic layers verified work strengthens.</p>
            <section className="night-community-panel">
              <div className="agent-avatar">
                <span />
              </div>
              <div>
                <strong>Earth Agent board</strong>
                <p>3 mission rooms active. 2 partner events need attendee review. 1 civic sprint is forming.</p>
              </div>
              <div className="board-items">
                <span>Community board: food map sprint</span>
                <span>AI route: Trust Bureau needs reviewers</span>
              </div>
            </section>
            {contributorStars.map((star) => (
              <button key={star.id} className="contributor-star" style={getStarStyle(star)} onClick={() => setSelectedStar(star)} aria-label={`Open ${star.name}'s contributor profile`}>
                <span className="star-core" />
              </button>
            ))}
            <div className="planet-arc night-planet">
              <div className="planet-ring" />
            </div>
          </div>
        )}
      </section>

      <aside className="mission-dock">
        <section className="dock-panel dashboard-card">
          <h2>Impact dashboard</h2>
          <div className="impact-grid">
            <div>
              <span>{metrics.verifiedHumans}</span>
              <p>Verified humans</p>
            </div>
            <div>
              <span>{metrics.approvedSubmissions}</span>
              <p>Approved missions</p>
            </div>
            <div>
              <span>{metrics.totalCredits}</span>
              <p>XP issued</p>
            </div>
          </div>
        </section>

        <section className="dock-panel passport-card">
          <h2>Earth Passport</h2>
          <p>Verified Human: {selectedUser.isVerified ? 'Yes' : 'No'}</p>
          <ContributionStarChart sourceScores={passportStar.sourceScores} size={210} />
          <strong>Strongest Value Layers</strong>
          <div className="layer-list">
            {passportStar.strongestLayers.map((layer) => (
              <span key={layer} style={{ borderColor: layerColors[layer] }}>
                {layer}
              </span>
            ))}
          </div>
          <p className="small-copy">Build a stronger Contribution Star by creating value across multiple economic layers.</p>
          <div className="passport-actions">
            <button onClick={() => void handleFundTinyQuestPool()}>Fund 0.1 WLD tiny quest pool</button>
            <button onClick={handleEventReview}>Verify event attendance review</button>
          </div>
          <p className="small-copy">
            Organizer reputation updates after attendees verify the event experience. This keeps promotions accountable.
          </p>
        </section>

        <section className="dock-panel receipt-card">
          <h2>Impact receipt</h2>
          {activeReward ? (
            <>
              <strong>{activeReward.questTitle}</strong>
              <p>{activeReward.credits} XP recorded as {activeReward.state}</p>
            </>
          ) : (
            <p>Complete and approve a mission to generate a receipt.</p>
          )}
        </section>

        {canReviewContribution(selectedUser.role) && (
          <section className="dock-panel review-panel">
            <h2>Admin review</h2>
            {pendingSubmissions.length === 0 ? (
              <p>No pending mission proofs.</p>
            ) : (
              pendingSubmissions.map((submission) => (
                <div key={submission.id} className="review-item">
                  <strong>{submission.questTitle}</strong>
                  <p>{submission.evidence}</p>
                  <div className="review-actions">
                    <button onClick={() => handleReview(submission.id, 'approved')}>Approve</button>
                    <button onClick={() => handleReview(submission.id, 'rejected')}>Reject</button>
                  </div>
                </div>
              ))
            )}
          </section>
        )}
      </aside>

      <nav className="mobile-tabbar" aria-label="Mini app sections">
        <button className={mobileTab === 'planet' ? 'active' : ''} onClick={() => setMobileTab('planet')}>
          Planet
        </button>
        <button className={mobileTab === 'passport' ? 'active' : ''} onClick={() => setMobileTab('passport')}>
          Passport
        </button>
        <button className={mobileTab === 'review' ? 'active' : ''} onClick={() => setMobileTab('review')}>
          Review
        </button>
      </nav>

      {selectedMission ? (
        <div className="overlay-backdrop" role="dialog" aria-modal="true">
          <section className="mission-overlay">
            <button className="close-button" onClick={() => setSelectedMission(null)} aria-label="Close mission">
              X
            </button>
            <p className="overlay-kicker">{selectedMission.building}</p>
            <h2>{selectedMission.title}</h2>
            <div className="mission-facts">
              <span style={{ borderColor: layerColors[selectedMission.economicLayer] }}>Layer: {selectedMission.economicLayer}</span>
              <span style={{ borderColor: sourceColors[selectedMission.sourceType] }}>Source: {selectedMission.sourceType}</span>
              <span>{selectedMission.location}</span>
              <span>{getMissionRewardLabel(selectedMission)}</span>
              {!selectedMission.locked ? <span>{selectedMission.participants}/{selectedMission.capacity} humans</span> : null}
              <span>{selectedMission.estimatedTime}</span>
            </div>

            <div className="mission-economics">
              <div>
                <strong>Value Created</strong>
                <p>{selectedMission.valueCreated}</p>
              </div>
              <div>
                <strong>Requested Work</strong>
                <p>{selectedMission.requestedWork}</p>
              </div>
              <div>
                <strong>Proof Required</strong>
                <p>{selectedMission.proofRequired}</p>
              </div>
              <div>
                <strong>Future Reward Pool</strong>
                <p>{selectedMission.giveBackRate ? `${selectedMission.giveBackRate}. ` : ''}{selectedMission.futureRewardPool}</p>
              </div>
            </div>

            <p className="why-copy">{selectedMission.whyItMatters}</p>

            <div className="mission-room">
              <strong>Mission Room</strong>
              <p>World Chat connects real humans. Want: Earth gives them projects to coordinate.</p>
              <div className="room-stats">
                <span>{selectedMission.missionRoomMemberCount} contributors joined</span>
                <span>{selectedMission.activeUpdateCount} active updates</span>
              </div>
              <button onClick={() => openMissionRoom(selectedMission)} disabled={selectedMission.locked}>
                Open Mission Room
              </button>
              {roomMessage ? <p className="small-copy">{roomMessage}</p> : null}
            </div>

            {activeQuest?.accepted && !activeQuest.submissionStatus && !selectedMission.locked ? (
              <div className="proof-box">
                <label htmlFor="proof">Proof submission</label>
                <textarea id="proof" value={evidenceDraft} onChange={(event) => setEvidenceDraft(event.target.value)} placeholder="Describe the contribution, evidence, and which economic layer it strengthens." />
                <button onClick={handleSubmitProof}>Submit proof</button>
              </div>
            ) : null}

            {activeQuest?.submissionStatus && !selectedMission.locked ? (
              <div className={`mission-status status-${activeQuest.submissionStatus}`}>
                Mission {activeQuest.submissionStatus}. Ledger impact is visible in the dock.
              </div>
            ) : null}

            {error ? <p className="mission-error">{error}</p> : null}

            <button className="start-button" onClick={handleStartMission} disabled={!selectedUser.isVerified || selectedMission.locked}>
              {selectedMission.locked ? 'Coming Soon' : selectedUser.isVerified ? 'Start Mission' : 'Verify to start'}
            </button>
          </section>
        </div>
      ) : null}

      {selectedStar ? (
        <div className="overlay-backdrop" role="dialog" aria-modal="true">
          <section className="profile-overlay">
            <button className="close-button" onClick={() => setSelectedStar(null)} aria-label="Close profile">
              X
            </button>
            <p className="overlay-kicker">Contribution Star</p>
            <h2>{selectedStar.name}</h2>
            <p>{selectedStar.title}</p>
            <div className="profile-xp">{selectedStar.xp.toLocaleString()} XP</div>
            <ContributionStarChart sourceScores={selectedStar.sourceScores} size={260} />
            <div className="profile-metrics">
              <span>{selectedStar.approvedContributions} approved contributions</span>
              <span>{selectedStar.revenueLinkedCampaigns} revenue-linked campaigns</span>
              <span>{selectedStar.giveBackPoolsSupported} give-back pools supported</span>
            </div>
            <div className="source-legend">
              {sourceTotals(selectedStar.sourceScores).map(({ source, total }) => (
                <span key={source} style={{ borderColor: sourceColors[source] }}>
                  {source}: {total}
                </span>
              ))}
            </div>
            <p className="why-copy">{selectedStar.recentProof}</p>
            <p className="small-copy">Next unlock: {selectedStar.nextUnlock}</p>
          </section>
        </div>
      ) : null}

      {selectedEvent ? (
        <div className="overlay-backdrop" role="dialog" aria-modal="true">
          <section className="event-overlay">
            <button className="close-button" onClick={() => setSelectedEvent(null)} aria-label="Close event">
              X
            </button>
            <p className="overlay-kicker">{selectedEvent.kind}</p>
            <h2>{selectedEvent.title}</h2>
            <div className="mission-facts">
              <span style={{ borderColor: sourceColors[selectedEvent.hostRole] }}>Host: {selectedEvent.host}</span>
              <span>Host reputation: {selectedEvent.hostReputation}/100</span>
              <span>{selectedEvent.reward}</span>
              <span>{selectedEvent.schedule}</span>
            </div>
            <p className="why-copy">{selectedEvent.trustNote}</p>
            <div className="mission-economics">
              <div>
                <strong>Why this flies above Earth</strong>
                <p>Not every contribution starts as a reward quest. Some start as a gathering, launch, promotion, or civic signal.</p>
              </div>
              <div>
                <strong>Accountability Loop</strong>
                <p>Attendees review the event after participation. Host reputation improves only when verified humans confirm value.</p>
              </div>
            </div>
            <button className="start-button" onClick={() => setMessage(`${selectedEvent.title} saved. Earth Agent will remind you to review it after attendance.`)}>
              Save Event
            </button>
          </section>
        </div>
      ) : null}
    </main>
  );
}
