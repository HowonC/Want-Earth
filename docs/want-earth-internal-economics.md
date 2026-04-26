# Want: Earth Internal Economics v0.1

## Purpose

Want: Earth should not sound like a generic points app.

The system needs two separate economic objects:

1. Reputation
2. Governance / Mission Credits

They are related, but they should not be the same.

## Core Distinction

### Reputation

Reputation is a non-transferable record of verified contribution quality.

It is not spent when the user votes, creates missions, or claims rewards. It is closer to earned credibility.

Reputation can:

- increase after approved contribution
- increase after reliable review work
- increase after event attendees confirm organizer value
- decrease after rejected work, fraud, spam, or dispute loss
- unlock higher mission limits
- qualify users for reviewer, operator, partner, or governance roles

Reputation should not:

- be bought
- be transferred
- be farmed through empty activity
- be consumed like a token

### Governance / Mission Credits

Governance Credits are consumable coordination rights.

They are used to:

- propose a mission
- boost a mission
- vote on reward pool allocation
- request review priority
- challenge a suspicious mission
- open higher-stakes Mission Rooms

Governance Credits can be earned through contribution, but they are spent when used.

They are not money. They are scarce attention and coordination rights.

## Reputation Model

Each user has a Contribution Star across economic value layers.

Example axes:

- Attention
- Market Intelligence
- Trust & Verification
- Human Capital
- Local Infrastructure
- Creative Production
- Operations
- Capital Allocation

Each approved contribution updates one or more axes.

Basic formula:

```txt
reputation_gain =
  base_layer_value
  x proof_quality_multiplier
  x reviewer_confidence_multiplier
  x source_weight
  x anti_spam_decay
```

## Example Multipliers

### Base Layer Value

```txt
Attention: 8
Market Intelligence: 14
Trust & Verification: 12
Human Capital: 12
Local Infrastructure: 16
Creative Production: 10
Operations: 14
Capital Allocation: 18
```

### Proof Quality Multiplier

```txt
Weak proof: 0.2
Acceptable proof: 1.0
Strong proof: 1.4
Reusable proof: 1.8
```

### Reviewer Confidence Multiplier

```txt
Single reviewer, normal confidence: 1.0
Two reviewers agree: 1.2
High-reputation reviewer: 1.25
Disputed approval: 0.5
```

### Source Weight

```txt
Community: 1.0
Creator: 1.05
Partner: 1.15
Foundation: 1.2
Government / Civic: 1.25
```

### Anti-Spam Decay

```txt
First 3 similar missions in 7 days: 1.0
4th-6th similar mission: 0.7
7th+ similar mission: 0.35
```

## Example Contribution Calculation

Mission:

```txt
Layer: Local Infrastructure
Source: Government / Civic
Base Layer Value: 16
Proof Quality: Strong proof = 1.4
Reviewer Confidence: Two reviewers agree = 1.2
Source Weight: Government / Civic = 1.25
Anti-Spam Decay: first similar mission = 1.0
```

Calculation:

```txt
16 x 1.4 x 1.2 x 1.25 x 1.0 = 33.6
```

Rounded result:

```txt
+34 Local Infrastructure Reputation
```

## Reputation Loss

Reputation should be able to fall, but slowly and with reason.

Example penalties:

```txt
Low-effort rejected proof: -2
Repeated low-effort proof: -5
False claim: -15
Coordinated abuse: -40
Event host fails review threshold: -10 to -30 host reputation
Reviewer approves fraudulent work: -20 Trust reputation
```

Reputation loss should be visible and appealable.

## Governance Credit Model

Governance Credits are consumable.

They are created from verified contribution, but at a lower rate than reputation.

Basic formula:

```txt
governance_credits_earned = floor(reputation_gain / 10)
```

Example:

```txt
+34 reputation -> +3 governance credits
```

These credits can be spent.

## Governance Credit Costs

```txt
Vote on mission pool allocation: 1 credit
Boost a mission request: 2 credits
Request priority review: 3 credits
Propose a small community mission: 5 credits
Propose a partner/foundation mission: 15 credits
Open a high-stakes challenge: 20 credits
```

The purpose is not to make voting expensive. The purpose is to prevent zero-cost spam governance.

## Mission Budget Model

Each mission has a budget.

Budget can include:

- XP budget
- WLD / USDC budget
- reputation budget
- review budget
- organizer stake

Example mission:

```txt
Mission: Map 20 affordable meals near campus
Sponsor: City Resilience Office
Total budget: 25 USDC + 500 XP
Contributor slots: 10
Reward per approved proof: 2 USDC + 40 XP
Review budget: 5 USDC + 100 XP
Organizer stake: 10 governance credits
```

If only 7 contributors are approved:

```txt
Contributor payout: 7 x 2 USDC = 14 USDC
Contributor XP: 7 x 40 XP = 280 XP
Unused budget: 11 USDC + 220 XP
```

Unused budget can:

- return to sponsor
- roll into the next mission
- enter a community pool

This should be chosen by mission settings.

## Event Review Model

Events are not the same as quests.

An event can create:

- attendance proof
- host reputation
- participant reputation
- future mission demand

Example event:

```txt
Event: Local Builder Night
Host stake: 8 governance credits
Expected attendees: 20
Minimum verified attendance: 8
Review threshold: 70% positive
```

After event:

```txt
Verified attendees: 12
Reviews submitted: 10
Positive reviews: 8
Review score: 80%
```

Result:

```txt
Host gains +12 Operations Reputation
Host stake returned
Attendees receive +4 Human Capital Reputation
2 reviewers receive +2 Trust Reputation
```

If review score is below threshold:

```txt
Host loses 4 governance credits
Host gains no Operations Reputation
Event becomes "Needs Review" in public receipts
```

## Claim Flow

Reward claim should require:

1. mission accepted by verified human
2. proof submitted
3. proof reviewed
4. no duplicate claim for same human and mission
5. reward budget available
6. claim signed or confirmed inside World App

The claim button should not mean "free money."

It should mean:

```txt
This contribution passed the proof standard and can now claim from the mission budget.
```

## Example User State

```txt
User: Mika
Verified Human: yes
Wallet: connected

Reputation:
Attention: 42
Market Intelligence: 61
Trust & Verification: 18
Human Capital: 26
Local Infrastructure: 74
Creative Production: 55
Operations: 12
Capital Allocation: 0

Governance Credits:
Earned: 23
Spent: 8
Available: 15

Wallet:
Claimable: 4 USDC + 0.3 WLD
Pending Review: 6 USDC
Claimed: 12 USDC + 1.1 WLD
```

## Founder Demo Mission

A credible founder demo should be tiny but real.

Example:

```txt
Mission: Give brutally honest feedback on Want: Earth demo
Sponsor: Founder
Budget: 1 WLD total
Slots: 5
Reward: 0.2 WLD per approved review
Proof: 3 specific problems + 1 improvement proposal
Review: founder approval
Duplicate rule: one review per verified human
```

This is better than pretending the whole economy already exists.

It proves:

- World ID can gate one-human-one-review
- feedback can become verified contribution
- a tiny WLD pool can reward useful work
- the founder is not only pitching an economy, but using it
