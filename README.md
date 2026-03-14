# Vouch — Autonomous AI Freelance Escrow Platform

> Built for IIT Roorkee Hackathon 2026 · Team CORE · cogni2053350 · Sujal Goel

**Live:** https://vouch-core.vercel.app · **Explainer:** https://vouch-core.vercel.app/how-it-works

Vouch is an autonomous AI intermediary between employers and freelancers. It generates milestones from a plain-English brief, locks funds in escrow, evaluates submitted work using AI, and releases payment only when quality is verified — no disputes, no manual intervention.

---

## Demo

### Accounts

| Role       | Email                  | Password     |
|------------|------------------------|--------------|
| Employer   | employer@demo.com      | Demo@Vouch1  |
| Freelancer | freelancer@demo.com    | Demo@Vouch1  |

4 pre-seeded projects are live on the marketplace — visible immediately after signing in as a freelancer.

---

### Full Demo Flow

#### Step 1 — Employer: Post a Project
1. Sign in as **employer@demo.com**
2. Click **New Project**
3. Fill in a title, detailed description, budget, and deadline
4. Click **Analyze with AI & Fund Escrow**
   - Employer is charged `budget × 1.10` (10% platform fee)
   - Of that 10%: 5% is held as a success bonus, 5% is Vouch's cut
5. Wait ~10–15s — the AI (Groq / Llama 3.3 70B) generates milestones with checklists and payout amounts
6. Project goes `ACTIVE` — milestones ready, escrow funded

#### Step 2 — Freelancer: Browse & Apply
1. Sign in as **freelancer@demo.com**
2. Go to **Marketplace** (or `/freelancer/marketplace`)
3. Click any project card to view full details — title, description, all milestones with amounts and due dates
4. Click **Apply Now** on the job detail page
5. The employer sees the application with your PFI score

#### Step 3 — Employer: Accept Freelancer
1. On the project page, the **Applicants** panel shows everyone who applied with their PFI score
2. Click **Accept** to assign them — or share the project's invite link to recruit more
3. The freelancer can now see the project on their dashboard

#### Step 4 — Freelancer: Submit Work
1. Open the assigned project
2. On a pending milestone, click **Submit for AI Review**
3. Choose deliverable type: **Code** (GitHub URL) / **Content** (doc URL) / **Design** (Figma URL)
4. Paste the URL and submit

#### Step 5 — AI QA Evaluation
1. The QA Agent fetches the deliverable — for GitHub repos it pulls the README and file tree via GitHub API; for other URLs it fetches raw page content
2. It scores each checklist item 0–1 with written reasoning, then computes an overall weighted score (0–100)
3. Verdict:
   - **≥ 85** → `FULL` — full milestone payout released instantly
   - **50–84** → `PARTIAL` — pro-rated release (`score/100 × payout`)
   - **< 50** → `UNMET` — milestone rejected, freelancer can resubmit

#### Step 5b — Employer: Manual Override
- On any `REJECTED` or `SUBMITTED` milestone, the employer can click **Approve & Release $X** to override the AI verdict and trigger the payout manually

#### Step 6 — Project Settlement & Success Bonus
1. When all milestones are resolved, project becomes `SETTLED`
2. If there were **zero rejections**, a **5% success bonus** is automatically released to the freelancer
3. The employer can raise a dispute on any approved milestone — this flags the project and affects the freelancer's PFI

#### Step 7 — PFI Score
1. As a freelancer, click **PFI Score** on your dashboard
2. See the full breakdown — score range 0–1000:

| Metric | Weight | Description |
|--------|--------|-------------|
| QA Average | ×0.4 | Avg AI score across approved milestones |
| On-time Rate | ×0.3 | Milestones submitted before due date |
| Completion Rate | ×0.2 | Approved vs total milestones |
| Dispute-free Rate | ×0.1 | Penalised if employer raises a dispute |

3. Score updates automatically after every resolved milestone. New freelancers start at 500.

---

## Fee Structure

| | Amount |
|---|---|
| Employer pays | Budget + 10% platform fee |
| Vouch keeps | 5% of budget |
| Success bonus (freelancer) | 5% of budget — paid on zero-rejection delivery |
| Freelancer pays | $0 |

---

## How it Works

Full explainer at **[/how-it-works](https://vouch-core.vercel.app/how-it-works)** — covers PFI formula, escrow lifecycle, milestone verification, all 4 AI agents, and fee breakdown.

---

## Tech Stack

| Layer        | Tech |
|--------------|------|
| Framework    | Next.js 16 (App Router) |
| AI / LLM     | Groq API — Llama 3.3 70B |
| Database     | Supabase (PostgreSQL) via Prisma v7 |
| Auth         | NextAuth v5 (credentials) |
| Payments     | Stripe (test mode) |
| Styling      | Tailwind CSS v4 + Syne + Space Mono |

---

## AI Agents

| Agent | Role |
|-------|------|
| `ORCHESTRATOR` | Coordinates full lifecycle — triggers agents, manages state transitions, initiates settlement |
| `REQUIREMENT` | Reads project brief, generates structured milestones with checklists and payout amounts |
| `QA` | Fetches deliverable content, scores each checklist item, returns FULL / PARTIAL / UNMET verdict |
| `PFI` | Recalculates freelancer reputation score after every milestone evaluation |

---

## Local Setup

```bash
git clone https://github.com/sujalgoel/BitByBit.git
cd BitByBit
npm install
cp .env.example .env.local   # fill in your keys
npx prisma db push
npx prisma db seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Environment Variables

```
GROQ_API_KEY=
DATABASE_URL=
DIRECT_URL=
NEXTAUTH_SECRET=
NEXTAUTH_URL=
STRIPE_SECRET_KEY=
STRIPE_PUBLISHABLE_KEY=
STRIPE_WEBHOOK_SECRET=
```
