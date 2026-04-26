'use client';

import { useState } from 'react';

const scenes = [
  {
    id: 'world',
    eyebrow: 'World ID',
    title: 'One verified human.',
    body: 'No fake crowd. No anonymous farming. The first rule is simple: one person, one claimable path.',
  },
  {
    id: 'missions',
    eyebrow: 'Mission Screen',
    title: 'Work is sorted by value layer.',
    body: 'Attention, market signal, trust review, local infrastructure, and creative production are different kinds of economic work.',
  },
  {
    id: 'agent',
    eyebrow: 'Earth Agent',
    title: 'The agent routes demand.',
    body: 'It does not replace the community. It points a verified human toward work that actually needs a human.',
  },
  {
    id: 'chat',
    eyebrow: 'Mission Room',
    title: 'Join the group before claiming.',
    body: 'World Chat becomes the coordination room. Contributors divide work, ask questions, and leave a visible trail.',
  },
  {
    id: 'claim',
    eyebrow: 'Review To Claim',
    title: 'Proof first. Claim after review.',
    body: 'A reward is not a button. It is released from a mission budget after proof survives review.',
  },
  {
    id: 'night',
    eyebrow: 'Night Layer',
    title: 'Reputation is not spent.',
    body: 'Reputation records credibility. Governance Credits are the scarce rights used to propose, vote, boost, or challenge.',
  },
  {
    id: 'personal',
    eyebrow: 'Personal Chat',
    title: 'Ask for a human route.',
    body: 'A contributor can request a private path: what should I do next, what can I claim, what am I trusted for?',
  },
  {
    id: 'passport',
    eyebrow: 'My Page',
    title: 'Passport, wallet, activity.',
    body: 'The personal page shows the Contribution Star, claimable balance, governance credits, and recent proof log.',
  },
];

const missionRows = [
  ['Local Infrastructure', 'Map 20 affordable meals', '2 USDC + 40 XP'],
  ['Market Intelligence', 'Interview 3 former users', '0.2 WLD pool'],
  ['Trust Review', 'Check submitted evidence', '+12 Reputation'],
];

export function DemoReel() {
  const [sceneIndex, setSceneIndex] = useState(0);
  const scene = scenes[sceneIndex];

  return (
    <main className="demo-stage">
      <section className={`demo-phone scene-${scene.id}`}>
        <div className="demo-status">
          <span>9:41</span>
          <span>Want: Earth</span>
        </div>

        <div className="demo-hero">
          <div className="demo-orb">
            <span className="orb-core" />
            <span className="orb-ring r1" />
            <span className="orb-ring r2" />
          </div>
          <div className="demo-copy">
            <p>{scene.eyebrow}</p>
            <h1>{scene.title}</h1>
            <span>{scene.body}</span>
          </div>
        </div>

        <div className="demo-world">
          <div className="demo-sun" />
          <div className="demo-balloon">
            <strong>Local Builder Night</strong>
            <span>Host stake: 8 gov credits</span>
          </div>
          <div className="demo-planet">
            <button className="demo-building attention">
              <i>!</i>
              <span>Attention</span>
            </button>
            <button className="demo-building trust">
              <i>!</i>
              <span>Trust</span>
            </button>
            <button className="demo-building local">
              <i>!</i>
              <span>Local</span>
            </button>
          </div>
        </div>

        <div className="demo-mission-screen">
          {missionRows.map(([layer, title, reward]) => (
            <article key={title}>
              <small>{layer}</small>
              <strong>{title}</strong>
              <span>{reward}</span>
            </article>
          ))}
        </div>

        <div className="demo-agent-panel">
          <div className="demo-agent-face">
            <span />
          </div>
          <div>
            <strong>Recommended route</strong>
            <p>Start with Local Infrastructure. Your proof history is strongest there.</p>
          </div>
        </div>

        <div className="demo-chat-panel">
          <strong>Mission Room</strong>
          <p>Founder, 4 contributors, 1 reviewer</p>
          <div>
            <span>Join World Chat</span>
            <span>Ask for role</span>
          </div>
        </div>

        <div className="demo-card-stack">
          <article className="mission-card primary">
            <small>Mission Budget</small>
            <h2>Founder feedback sprint</h2>
            <div>
              <span>1 WLD pool</span>
              <span>5 slots</span>
              <span>0.2 WLD / approved review</span>
            </div>
          </article>
          <article className="mission-card receipt">
            <small>Review Result</small>
            <h2>Proof accepted by reviewer</h2>
            <div>
              <span>+34 Local Reputation</span>
              <span>+3 Gov Credits</span>
            </div>
          </article>
        </div>

        <div className="demo-night-layer">
          <div className="night-stars">
            <span />
            <span />
            <span />
          </div>
          <strong>Reputation stays. Governance Credits are spent.</strong>
          <p>15 credits available. Propose mission costs 5. Challenge costs 20.</p>
        </div>

        <div className="demo-personal-chat">
          <strong>Personal route request</strong>
          <p>“What can I do next that actually matters?”</p>
          <span>Agent checks reputation, wallet, and pending reviews.</span>
        </div>

        <div className="demo-passport">
          <div className="passport-star">
            <span />
            <span />
            <span />
            <span />
          </div>
          <div>
            <strong>Earth Passport</strong>
            <p>4 USDC claimable · 0.3 WLD pending · 15 Gov Credits</p>
          </div>
          <button>Claim</button>
        </div>

        <div className="demo-log">
          <span>Recent activity</span>
          <strong>Food map proof approved</strong>
          <p>Event review due in 6h. Host score waits for attendee verification.</p>
        </div>

        <div className="demo-controls">
          {scenes.map((candidate, index) => (
            <button
              key={candidate.id}
              className={index === sceneIndex ? 'active' : ''}
              onClick={() => setSceneIndex(index)}
              aria-label={`Show ${candidate.title}`}
            />
          ))}
        </div>

        <button className="demo-next" onClick={() => setSceneIndex((current) => (current + 1) % scenes.length)}>
          Next
        </button>
      </section>
    </main>
  );
}
