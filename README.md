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
6. You land on the project page — milestones are generated, escrow is funded

#### Step 2 — Employer: Assign the Freelancer
1. On the project page, click **Assign Freelancer**
2. Enter the freelancer's user ID (shown in the seed output, or find it in Supabase)
3. The project is now assigned — the freelancer can see it in their dashboard

#### Step 3 — Freelancer: Submit Work
1. Sign in as **freelancer@demo.com**
2. Open the assigned project
3. On the next pending milestone, click **Submit for AI Review**
4. Choose the deliverable type: **Code** (GitHub URL) / **Content** (doc URL) / **Design** (Figma URL)
5. Paste the URL and submit

#### Step 4 — AI Evaluates
1. The QA Agent fetches the deliverable content (README, file tree for GitHub repos)
2. It scores each checklist item from 0–1 and computes an overall score (0–100)
3. Verdict:
   - **≥ 85** → `FULL` — payment released instantly
   - **50–84** → `PARTIAL` — partial release, feedback given
   - **< 50** → `UNMET` — refund triggered

#### Step 5 — PFI Score
1. As a freelancer, click your **PFI Score** badge on the dashboard
2. See the breakdown: QA average, on-time delivery, completion rate, dispute-free rate
3. Score updates after every approved milestone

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
