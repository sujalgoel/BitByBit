import { describe, it, expect } from 'vitest'
import { prisma } from '@/lib/prisma'

describe('Prisma client', () => {
  it('exports a PrismaClient instance', () => {
    expect(prisma).toBeDefined()
    expect(typeof prisma.user.findMany).toBe('function')
  })
})
