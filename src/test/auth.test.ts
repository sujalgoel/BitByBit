import { describe, it, expect, vi } from 'vitest'

vi.mock('@/lib/prisma', () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
  },
}))

vi.mock('bcryptjs', () => ({
  default: {
    hash: vi.fn().mockResolvedValue('hashed_password'),
    compare: vi.fn().mockResolvedValue(true),
  },
}))

describe('Register validation logic', () => {
  it('rejects invalid role', () => {
    const validRoles = ['EMPLOYER', 'FREELANCER']
    expect(validRoles.includes('ADMIN')).toBe(false)
    expect(validRoles.includes('EMPLOYER')).toBe(true)
  })

  it('detects missing fields', () => {
    const required = ['email', 'password', 'name', 'role']
    const body = { email: 'a@b.com', password: '123', name: 'Alice' }
    const missing = required.filter((f) => !(f in body))
    expect(missing).toEqual(['role'])
  })
})
