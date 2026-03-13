import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import bcrypt from 'bcryptjs'
import { loadEnvConfig } from '@next/env'

loadEnvConfig(process.cwd())

const connectionString = (process.env.DATABASE_URL ?? '').replace('?pgbouncer=true', '')
const adapter = new PrismaPg({ connectionString })
const prisma = new PrismaClient({ adapter })

async function main() {
  const employerHash = await bcrypt.hash('Demo@Vouch1', 12)
  const freelancerHash = await bcrypt.hash('Demo@Vouch1', 12)

  const employer = await prisma.user.upsert({
    where: { email: 'employer@demo.com' },
    update: { passwordHash: employerHash },
    create: { email: 'employer@demo.com', name: 'Demo Employer', role: 'EMPLOYER', passwordHash: employerHash },
  })

  const freelancer = await prisma.user.upsert({
    where: { email: 'freelancer@demo.com' },
    update: { passwordHash: freelancerHash },
    create: { email: 'freelancer@demo.com', name: 'Demo Freelancer', role: 'FREELANCER', passwordHash: freelancerHash, pfiScore: 720 },
  })

  console.log('Seeded demo accounts:')
  console.log('Employer — email: employer@demo.com / password: Demo@Vouch1 / id:', employer.id)
  console.log('Freelancer — email: freelancer@demo.com / password: Demo@Vouch1 / id:', freelancer.id)
}

main().catch(console.error).finally(() => prisma.$disconnect())
