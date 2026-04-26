'use client';

import { useState } from 'react';

const scenes = [
  {
    id: 'verify',
    eyebrow: 'World ID',
    title: 'One human enters.',
    body: 'A verified person can join contribution missions without becoming a bot, farm, or fake account.',
  },
  {
    id: 'mission',
    eyebrow: 'Earth Agent',
    title: 'A real mission appears.',
    body: 'Market signal, local infrastructure, creative production, and trust work become visible.',
  },
  {
    id: 'proof',
    eyebrow: 'Proof Loop',
    title: 'Work becomes evidence.',
    body: 'The contributor submits proof. A trusted stakeholder reviews it before reputation or reward moves.',
  },
  {
    id: 'claim',
    eyebrow: 'Reward Rail',
    title: 'Value becomes claimable.',
    body: 'XP records contribution. WLD/USDC rails can fund tiny quest pools when the demo runs inside World App.',
  },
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
            <strong>Partner Event</strong>
            <span>92 trust</span>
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

        <div className="demo-card-stack">
          <article className="mission-card primary">
            <small>Local Infrastructure Lab</small>
            <h2>Map affordable meals near campus</h2>
            <div>
              <span>20 XP</span>
              <span>2 USDC</span>
              <span>Proof required</span>
            </div>
          </article>
          <article className="mission-card receipt">
            <small>Impact Receipt</small>
            <h2>Approved by City Resilience Office</h2>
            <div>
              <span>Contribution Star +12</span>
              <span>Host review pending</span>
            </div>
          </article>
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
            <p>Verified contribution profile</p>
          </div>
          <button>Claim</button>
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
          Next scene
        </button>
      </section>
    </main>
  );
}
