'use client';

import { useMemo, useState } from 'react';
import { MiniKit } from '@worldcoin/minikit-js';

type DemoUser = {
  id: string;
  name: string;
  role: 'contributor' | 'partner' | 'foundation' | 'government';
  isVerified: boolean;
  marketFocus: string;
  headline: string;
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
  metrics: Metrics;
};

type Tab = 'exchange' | 'agent' | 'passport' | 'treasury';
type MissionFilter = 'All' | 'Creator' | 'Partner' | 'Local' | 'Foundation';

type Mission = {
  id: string;
  title: string;
  layer: string;
  source: 'Creator' | 'Foundation' | 'Local Project' | 'Partner';
  filter: MissionFilter;
  giveBack?: string;
  pool: string;
  contributors: number;
  capacity: number;
  requestedWork: string;
  valueCreated: string;
  proof: string;
  review: string;
};

const COMMUNITY_SITE = 'https://howonchae.replit.app/';

const missions: Mission[] = [
  {
    id: 'creator-launch',
    title: 'Help launch a creator-funded public project',
    layer: 'Attention',
    source: 'Creator',
    filter: 'Creator',
    giveBack: '90%',
    pool: 'Creator Give-Back Pool · placeholder',
    contributors: 182,
    capacity: 500,
    requestedWork: 'Subscribe, share, clip, or localize launch content.',
    valueCreated: 'Audience growth, sponsor leverage, and project fund capital.',
    proof: 'Public link, screenshot, or contribution note.',
    review: 'Human-readable, non-spammy, visibly connected to the campaign.',
  },
  {
    id: 'world-churn',
    title: 'Interview 3 former World users',
    layer: 'Market Intelligence',
    source: 'Foundation',
    filter: 'Foundation',
    pool: 'Foundation Activation Pool · mock',
    contributors: 31,
    capacity: 120,
    requestedWork: 'Collect specific churn reasons without private personal data.',
    valueCreated: 'Dormant user reactivation insight and localization signal.',
    proof: 'Structured summary with 3 anonymized answers.',
    review: 'Must include specific reasons, not generic sentiment.',
  },
  {
    id: 'food-access',
    title: 'Map affordable food access in your area',
    layer: 'Local Infrastructure',
    source: 'Local Project',
    filter: 'Local',
    pool: 'Local Project Fund · 25 USDC mock',
    contributors: 14,
    capacity: 80,
    requestedWork: 'Document affordable food options with price, location, and notes.',
    valueCreated: 'Local food access map and future civic project pipeline.',
    proof: 'Short report plus optional photo or map link.',
    review: 'Two reviewers check price, accessibility, and recency.',
  },
  {
    id: 'launch-scripts',
    title: 'Create three short-form launch scripts',
    layer: 'Creative Production',
    source: 'Foundation',
    filter: 'Creator',
    giveBack: '80%',
    pool: 'Foundation / Creator activation pool',
    contributors: 22,
    capacity: 100,
    requestedWork: 'Write three 30-second scripts explaining verified human contribution.',
    valueCreated: 'Launch content assets and attention-to-agency conversion.',
    proof: 'Text submission or media link.',
    review: 'Must be concrete, clear, and not generic crypto marketing.',
  },
];

function RadarChart() {
  return (
    <svg className="exchange-radar" viewBox="0 0 220 220" role="img" aria-label="Contribution Star">
      <g className="radar-grid-lines">
        <polygon points="110,20 174,46 200,110 174,174 110,200 46,174 20,110 46,46" />
        <polygon points="110,48 154,66 172,110 154,154 110,172 66,154 48,110 66,66" />
        <line x1="110" y1="20" x2="110" y2="200" />
        <line x1="20" y1="110" x2="200" y2="110" />
        <line x1="46" y1="46" x2="174" y2="174" />
        <line x1="174" y1="46" x2="46" y2="174" />
      </g>
      <polygon className="radar-area community" points="110,34 158,62 184,108 154,148 112,178 62,154 42,104 70,58" />
      <polygon className="radar-area foundation" points="110,58 144,74 160,112 138,138 110,150 78,140 64,106 80,78" />
      <circle cx="110" cy="110" r="4" />
    </svg>
  );
}

export function MissionExchangeApp({ bootstrap }: { bootstrap: Bootstrap }) {
  const [tab, setTab] = useState<Tab>('exchange');
  const [filter, setFilter] = useState<MissionFilter>('All');
  const [selectedMissionId, setSelectedMissionId] = useState<string | null>(null);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const selectedUser = bootstrap.currentUser ?? bootstrap.users[0];
  const selectedMission = missions.find((mission) => mission.id === selectedMissionId) ?? null;

  const visibleMissions = useMemo(
    () => missions.filter((mission) => filter === 'All' || mission.filter === filter || mission.source === filter),
    [filter],
  );

  async function handleWorldLogin() {
    if (!MiniKit.isInWorldApp()) {
      setWalletAddress('desktop-preview');
      setToast('Desktop preview active. Open inside World App for real wallet authentication.');
      return;
    }

    try {
      const result = await MiniKit.walletAuth({
        nonce: crypto.randomUUID().replaceAll('-', '').slice(0, 16),
        statement: 'Sign in to Want: Earth to join verified contribution missions.',
        fallback: () => ({
          address: 'desktop-preview',
          message: 'fallback',
          signature: 'fallback',
        }),
      });
      setWalletAddress(result.data.address);
      setToast('World wallet authenticated.');
    } catch (error) {
      setToast(error instanceof Error ? error.message : 'World login was not completed.');
    }
  }

  function openCommunitySite(path = '') {
    window.open(`${COMMUNITY_SITE}${path}`, '_blank', 'noopener,noreferrer');
  }

  return (
    <main className="exchange-shell">
      <section className="exchange-phone">
        <header className="exchange-header">
          <div>
            <span>Want: Earth</span>
            <strong>Verified human contribution layer</strong>
          </div>
          <button onClick={() => void handleWorldLogin()}>
            {walletAddress ? 'Verified' : 'World ID'}
          </button>
        </header>

        {tab === 'exchange' ? (
          <section className="exchange-content">
            <article className="exchange-hero">
              <span className="verified-badge">Verified human access</span>
              <h1>World proves humans. Want: Earth turns verified humans into useful work.</h1>
              <p>Mission pools, proof review, receipts, and contribution reputation in one mobile layer.</p>
            </article>

            <div className="exchange-stats">
              <span><strong>38M+</strong> humans</span>
              <span><strong>6</strong> pools</span>
              <span><strong>124</strong> receipts</span>
              <span><strong>90%</strong> max give-back</span>
            </div>

            <div className="section-heading">
              <span>Mission Exchange</span>
              <button onClick={() => openCommunitySite()}>Community site</button>
            </div>

            <div className="filter-tabs">
              {(['All', 'Creator', 'Partner', 'Local', 'Foundation'] as MissionFilter[]).map((item) => (
                <button key={item} className={filter === item ? 'active' : ''} onClick={() => setFilter(item)}>
                  {item}
                </button>
              ))}
            </div>

            <div className="exchange-missions">
              {visibleMissions.map((mission) => (
                <article key={mission.id} className="exchange-mission-card">
                  <div className="mission-card-top">
                    <span>{mission.layer}</span>
                    <small>{mission.source}</small>
                  </div>
                  <h2>{mission.title}</h2>
                  <div className="mission-data-grid">
                    <span>{mission.giveBack ? `${mission.giveBack} give-back` : 'Proof-reviewed'}</span>
                    <span>{mission.pool}</span>
                    <span>{mission.contributors}/{mission.capacity} contributors</span>
                  </div>
                  <p>{mission.requestedWork}</p>
                  <button onClick={() => setSelectedMissionId(mission.id)}>View Mission</button>
                </article>
              ))}
            </div>
          </section>
        ) : null}

        {tab === 'agent' ? (
          <section className="exchange-content">
            <article className="agent-command-card">
              <span>Earth Agent</span>
              <h1>Agent recommends. Human approves. System records.</h1>
              <p>Routing support for mission discovery, personal growth paths, and human-to-human connection.</p>
            </article>
            <div className="agent-sections">
              <article>
                <small>Recommended for you</small>
                <strong>Map affordable food access in your area</strong>
                <p>Your strongest current layer is Local Infrastructure.</p>
              </article>
              <article>
                <small>Pain point to mission</small>
                <strong>Turn a problem into a mission request</strong>
                <p>Describe who is affected, what proof is needed, and who might fund the pool.</p>
              </article>
              <article>
                <small>Human Hub</small>
                <strong>Request personal connection</strong>
                <p>Find a reviewer, mission partner, local lead, or mentor. MVP uses request queue mock data.</p>
                <button onClick={() => setToast('Connection request queued. Real World Chat routing comes after MVP review.')}>
                  Request human route
                </button>
              </article>
            </div>
          </section>
        ) : null}

        {tab === 'passport' ? (
          <section className="exchange-content">
            <article className="passport-summary">
              <span>Verified Human</span>
              <h1>{selectedUser?.name ?? 'Contributor'}</h1>
              <p>Total Contribution XP: 4,820 · Approved Contributions: 38</p>
            </article>
            <RadarChart />
            <div className="passport-lists">
              <article>
                <small>Strongest value layers</small>
                <strong>Creative Production · Market Intelligence · Attention</strong>
              </article>
              <article>
                <small>Recent receipt</small>
                <strong>Food access map proof approved</strong>
                <p>Claimable: 4 USDC · Pending review: 0.3 WLD</p>
              </article>
              <article>
                <small>Next unlock</small>
                <strong>Campaign Operator</strong>
                <p>Complete 2 Operations missions and keep 85% approval.</p>
              </article>
            </div>
          </section>
        ) : null}

        {tab === 'treasury' ? (
          <section className="exchange-content">
            <article className="treasury-hero">
              <span>Treasury</span>
              <h1>Reward pools are accounting surfaces until proof clears review.</h1>
              <p>No real payments in MVP. Real payout requires World App confirmation and backend verification.</p>
            </article>
            <div className="treasury-list">
              {[
                ['Community Reward Pool', '4 USDC claimable · 6 USDC pending'],
                ['Foundation Activation Pool', '18 USDC research budget'],
                ['Partner Mission Pool', '1.2 WLD campaign signal'],
                ['Creator Give-Back Pool', '90% max give-back placeholder'],
              ].map(([name, value]) => (
                <article key={name}>
                  <strong>{name}</strong>
                  <p>{value}</p>
                </article>
              ))}
            </div>
            <button className="community-link" onClick={() => openCommunitySite()}>Open community website</button>
          </section>
        ) : null}

        <nav className="exchange-nav" aria-label="Want Earth navigation">
          {[
            ['exchange', 'Exchange'],
            ['agent', 'Agent'],
            ['passport', 'Passport'],
            ['treasury', 'Treasury'],
          ].map(([id, label]) => (
            <button key={id} className={tab === id ? 'active' : ''} onClick={() => setTab(id as Tab)}>
              {label}
            </button>
          ))}
        </nav>

        {selectedMission ? (
          <section className="exchange-sheet" role="dialog" aria-modal="true">
            <button className="sheet-close-dark" onClick={() => setSelectedMissionId(null)}>Close</button>
            <span>{selectedMission.layer} · {selectedMission.source}</span>
            <h2>{selectedMission.title}</h2>
            <div className="mission-data-grid detail">
              <span>{selectedMission.giveBack ? `${selectedMission.giveBack} give-back` : 'No give-back set'}</span>
              <span>{selectedMission.contributors}/{selectedMission.capacity} contributors</span>
              <span>{selectedMission.pool}</span>
            </div>
            <article>
              <strong>Value created</strong>
              <p>{selectedMission.valueCreated}</p>
            </article>
            <article>
              <strong>Requested work</strong>
              <p>{selectedMission.requestedWork}</p>
            </article>
            <article>
              <strong>Proof required</strong>
              <p>{selectedMission.proof}</p>
            </article>
            <article>
              <strong>Review standard</strong>
              <p>{selectedMission.review}</p>
            </article>
            <div className="sheet-actions">
              <button onClick={() => setToast('Mission joined. Submit proof after completion.')}>Join Mission</button>
              <button onClick={() => setToast('Mission Room placeholder. Real World Chat routing is disabled in MVP.')}>Open Mission Room</button>
            </div>
          </section>
        ) : null}

        {toast ? (
          <button className="exchange-toast" onClick={() => setToast(null)}>
            {toast}
          </button>
        ) : null}
      </section>
    </main>
  );
}
