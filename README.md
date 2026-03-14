# Vouch — Autonomous AI Freelance Escrow Platform

> Built for IIT Roorkee Hackathon 2026 · Team CORE · cogni2053350 · Sujal Goel

**Live:** https://vouch-core.vercel.app

Vouch is an autonomous AI intermediary between employers and freelancers. It generates milestones from a plain-English brief, locks funds in escrow, evaluates submitted work using AI, and releases payment only when quality is verified.

---

## Demo

### Accounts

| Role       | Email                  | Password     |
|------------|------------------------|--------------|
| Employer   | employer@demo.com      | Demo@Vouch1  |
| Freelancer | freelancer@demo.com    | Demo@Vouch1  |

---

### Full Flow

#### Step 1 — Employer: Post a Project
1. Sign in as **employer@demo.com**
2. Click **New Project**
3. Fill in a project title, description (be detailed — the AI uses this), budget, and deadline
4. Click **Analyze with AI & Fund Escrow**
5. Wait ~10–15 seconds — the AI (Groq / Llama 3.3 70B) breaks the brief into milestones with checklists and payout amounts
6. You land on the project page — milestones are generated, escrow is funded, **Success Fee** (5% of budget) is shown and held until full delivery

#### Step 2 — Freelancer: Apply via Marketplace
1. Sign in as **freelancer@demo.com**
2. Click **Browse Open Projects** on the dashboard (or go to `/freelancer/marketplace`)
3. Find the project and click **Apply Now**
4. The employer sees the application with your PFI score

#### Step 3 — Employer: Accept the Freelancer
1. On the project page, the **Applicants** panel shows everyone who applied with their PFI score
2. Click **Accept** to assign them — or share the marketplace link to invite more freelancers
3. The project is now assigned — the freelancer can see it in their dashboard

#### Step 4 — Freelancer: Submit Work
1. Open the assigned project
2. On the next pending milestone, click **Submit for AI Review**
3. Choose the deliverable type: **Code** (GitHub URL) / **Content** (doc URL) / **Design** (Figma URL)
4. Paste the URL and submit

#### Step 5 — AI Evaluates
1. The QA Agent fetches the deliverable content (README, file tree for GitHub repos)
2. It scores each checklist item from 0–1 and computes an overall score (0–100)
3. Verdict:
   - **≥ 85** → `FULL` — full milestone payment released instantly
   - **50–84** → `PARTIAL` — pro-rated release (`score/100 × payout`), feedback given
   - **< 50** → `UNMET` — refund triggered to employer

#### Step 6 — Project Completion & Success Fee
1. When all milestones are resolved with no rejections, project status becomes `SETTLED`
2. A **5% success fee** is automatically released to the freelancer as a completion bonus
3. The agent feed logs every step in real time

#### Step 7 — PFI Score
1. As a freelancer, click your **PFI Score** badge on the dashboard
2. See the full breakdown:
   - **QA Average** (×0.4) — average score across all approved milestones
   - **On-time Rate** (×0.3) — milestones submitted before their due date
   - **Completion Rate** (×0.2) — approved vs total milestones
   - **Dispute-free Rate** (×0.1) — penalised if employer raises a dispute
3. Score updates after every resolved milestone (range: 0–1000)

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
