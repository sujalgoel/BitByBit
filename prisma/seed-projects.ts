import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { loadEnvConfig } from '@next/env'

loadEnvConfig(process.cwd())

const connectionString = (process.env.DATABASE_URL ?? '').replace('?pgbouncer=true', '').replace(':6543/', ':5432/')
const adapter = new PrismaPg({ connectionString })
const prisma = new PrismaClient({ adapter })

const projects = [
  {
    title: 'Mobile App UI Design (Figma)',
    description: 'Design a complete mobile app UI in Figma for a food delivery startup. Includes: onboarding screens, home feed, restaurant detail, cart, checkout, and order tracking. Must follow Material Design 3 guidelines, include a dark mode variant, and deliver a clickable prototype.',
    totalBudget: 800,
    deadline: new Date('2026-04-15'),
    milestones: [
      { title: 'Brand Guidelines & Design System', description: 'Define color palette, typography, icon set, and component library in Figma', payoutAmount: 150, dueDate: new Date('2026-03-25'), order: 1, checklist: [{ item: 'Color system defined', required: true, weight: 0.3 }, { item: 'Typography scale created', required: true, weight: 0.3 }, { item: 'Component library set up', required: true, weight: 0.4 }] },
      { title: 'Onboarding & Auth Screens', description: 'Design splash, onboarding carousel, sign up, and login screens', payoutAmount: 150, dueDate: new Date('2026-03-30'), order: 2, checklist: [{ item: 'Splash screen designed', required: true, weight: 0.2 }, { item: 'Onboarding flow (3 screens)', required: true, weight: 0.4 }, { item: 'Auth screens (login/register)', required: true, weight: 0.4 }] },
      { title: 'Core App Screens', description: 'Design home feed, restaurant detail, menu items, and search screens', payoutAmount: 250, dueDate: new Date('2026-04-05'), order: 3, checklist: [{ item: 'Home feed with restaurant cards', required: true, weight: 0.3 }, { item: 'Restaurant detail page', required: true, weight: 0.3 }, { item: 'Search and filter UI', required: true, weight: 0.4 }] },
      { title: 'Cart, Checkout & Order Tracking', description: 'Design cart, checkout flow, payment screen, and live order tracking', payoutAmount: 250, dueDate: new Date('2026-04-12'), order: 4, checklist: [{ item: 'Cart and checkout screens', required: true, weight: 0.4 }, { item: 'Payment method screen', required: true, weight: 0.2 }, { item: 'Order tracking map screen', required: true, weight: 0.4 }] },
    ],
  },
  {
    title: 'REST API with Node.js & PostgreSQL',
    description: 'Build a production-ready REST API for a task management SaaS. Tech stack: Node.js, Express, PostgreSQL, Prisma ORM, JWT auth. Required endpoints: user registration/login, workspace CRUD, project CRUD, task CRUD with assignees and priorities, file attachment upload to S3. Must include Swagger docs, rate limiting, and 80%+ test coverage.',
    totalBudget: 1200,
    deadline: new Date('2026-04-20'),
    milestones: [
      { title: 'Project Setup & Auth System', description: 'Initialize project, set up Express, Prisma schema, and JWT authentication', payoutAmount: 250, dueDate: new Date('2026-03-28'), order: 1, checklist: [{ item: 'Express app with middleware configured', required: true, weight: 0.2 }, { item: 'Prisma schema for users and workspaces', required: true, weight: 0.4 }, { item: 'JWT register/login endpoints working', required: true, weight: 0.4 }] },
      { title: 'Workspaces & Projects API', description: 'CRUD endpoints for workspaces and projects with role-based access', payoutAmount: 300, dueDate: new Date('2026-04-04'), order: 2, checklist: [{ item: 'Workspace CRUD with member roles', required: true, weight: 0.5 }, { item: 'Project CRUD within workspaces', required: true, weight: 0.5 }] },
      { title: 'Tasks API & File Uploads', description: 'Task CRUD with assignees, priorities, due dates, and S3 file attachments', payoutAmount: 350, dueDate: new Date('2026-04-11'), order: 3, checklist: [{ item: 'Task CRUD with all fields', required: true, weight: 0.4 }, { item: 'Assignee management', required: true, weight: 0.3 }, { item: 'S3 file upload endpoint', required: true, weight: 0.3 }] },
      { title: 'Swagger Docs, Tests & Deployment', description: 'Swagger/OpenAPI documentation, Jest test suite (80%+ coverage), deploy to Railway', payoutAmount: 300, dueDate: new Date('2026-04-18'), order: 4, checklist: [{ item: 'Swagger docs for all endpoints', required: true, weight: 0.3 }, { item: '80%+ Jest test coverage', required: true, weight: 0.5 }, { item: 'Deployed and accessible URL', required: true, weight: 0.2 }] },
    ],
  },
  {
    title: 'Technical Blog — Web Performance Series',
    description: 'Write a 5-part technical blog series on web performance optimization for a developer tools company. Each article: 1500–2000 words, with code examples, real benchmarks, and diagrams. Topics: Core Web Vitals, image optimization, JS bundle splitting, caching strategies, and database query optimization. SEO-optimized, published on company blog.',
    totalBudget: 600,
    deadline: new Date('2026-04-10'),
    milestones: [
      { title: 'Part 1 & 2 — Core Web Vitals & Images', description: 'Write articles on Core Web Vitals fundamentals and advanced image optimization techniques', payoutAmount: 200, dueDate: new Date('2026-03-24'), order: 1, checklist: [{ item: 'Core Web Vitals article (1500+ words)', required: true, weight: 0.5 }, { item: 'Image optimization article with benchmarks', required: true, weight: 0.5 }] },
      { title: 'Part 3 & 4 — Bundle Splitting & Caching', description: 'Write articles on JS code splitting strategies and HTTP caching / CDN setup', payoutAmount: 200, dueDate: new Date('2026-04-01'), order: 2, checklist: [{ item: 'Bundle splitting article with webpack/vite examples', required: true, weight: 0.5 }, { item: 'Caching strategies article with diagrams', required: true, weight: 0.5 }] },
      { title: 'Part 5 — DB Query Optimization', description: 'Write article on PostgreSQL query optimization with EXPLAIN ANALYZE examples and indexing strategies', payoutAmount: 200, dueDate: new Date('2026-04-08'), order: 3, checklist: [{ item: 'Article with real query examples', required: true, weight: 0.4 }, { item: 'EXPLAIN ANALYZE screenshots/output', required: true, weight: 0.3 }, { item: 'Indexing strategy section', required: true, weight: 0.3 }] },
    ],
  },
  {
    title: 'Chrome Extension — AI Writing Assistant',
    description: 'Build a Chrome extension that adds an AI writing assistant to any text input on the web. Features: highlight text to rephrase/summarize/expand, tone selector (professional/casual/formal), grammar check, custom prompt field. Uses OpenAI API. Clean popup UI, context menu integration, keyboard shortcuts. Publish-ready with proper permissions and manifest v3.',
    totalBudget: 900,
    deadline: new Date('2026-04-25'),
    milestones: [
      { title: 'Extension Setup & Popup UI', description: 'Set up manifest v3, background service worker, content script, and build the popup UI', payoutAmount: 200, dueDate: new Date('2026-04-01'), order: 1, checklist: [{ item: 'Manifest v3 with correct permissions', required: true, weight: 0.3 }, { item: 'Popup UI with tone selector', required: true, weight: 0.4 }, { item: 'Content script injected on all pages', required: true, weight: 0.3 }] },
      { title: 'Text Selection & Context Menu', description: 'Detect text selection, show floating toolbar, integrate context menu with action options', payoutAmount: 250, dueDate: new Date('2026-04-09'), order: 2, checklist: [{ item: 'Floating toolbar on text selection', required: true, weight: 0.5 }, { item: 'Context menu with rephrase/summarize/expand', required: true, weight: 0.5 }] },
      { title: 'OpenAI Integration & Actions', description: 'Connect OpenAI API, implement all writing actions, handle streaming responses', payoutAmount: 300, dueDate: new Date('2026-04-17'), order: 3, checklist: [{ item: 'OpenAI API integration with streaming', required: true, weight: 0.4 }, { item: 'All 4 actions working (rephrase/summarize/expand/grammar)', required: true, weight: 0.4 }, { item: 'Custom prompt field working', required: true, weight: 0.2 }] },
      { title: 'Keyboard Shortcuts & Polish', description: 'Add keyboard shortcuts, error states, loading indicators, and prepare for Chrome Web Store submission', payoutAmount: 150, dueDate: new Date('2026-04-23'), order: 4, checklist: [{ item: 'Keyboard shortcuts implemented', required: true, weight: 0.3 }, { item: 'Error and loading states', required: true, weight: 0.3 }, { item: 'Store-ready icons and description', required: true, weight: 0.4 }] },
    ],
  },
]

async function main() {
  const employer = await prisma.user.findUnique({ where: { email: 'employer@demo.com' } })
  if (!employer) { console.error('Run seed.ts first'); process.exit(1) }

  for (const p of projects) {
    const platformFee = Math.round(p.totalBudget * 0.10 * 100) / 100
    const project = await prisma.project.create({
      data: {
        title: p.title,
        description: p.description,
        totalBudget: p.totalBudget,
        platformFee,
        status: 'ACTIVE',
        employerId: employer.id,
      },
    })

    await prisma.milestone.createMany({
      data: p.milestones.map((m) => ({
        projectId: project.id,
        title: m.title,
        description: m.description,
        checklist: m.checklist,
        payoutAmount: m.payoutAmount,
        dueDate: m.dueDate,
        order: m.order,
      })),
    })

    console.log(`Created: ${p.title} ($${p.totalBudget})`)
  }

  console.log('\nDone — 4 projects seeded and visible on marketplace.')
}

main().catch(console.error).finally(() => prisma.$disconnect())
