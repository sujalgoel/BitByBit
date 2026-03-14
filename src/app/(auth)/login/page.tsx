'use client'
import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function LoginPage() {
  const router = useRouter()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const result = await signIn('credentials', { ...form, redirect: false })
    if (result?.error) {
      setError('Invalid email or password')
      setLoading(false)
      return
    }
    const res = await fetch('/api/auth/session')
    const session = await res.json()
    router.push(session?.user?.role === 'EMPLOYER' ? '/employer' : '/freelancer')
  }

  return (
    <div className="min-h-screen grid md:grid-cols-2">
      <div className="hidden md:flex flex-col justify-between bg-card border-r border-border/40 p-10">
        <div className="flex items-center gap-2.5">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect width="24" height="24" rx="5" fill="#1a2235"/>
              <text x="12" y="17" textAnchor="middle" fill="#c13030" fontSize="14" fontWeight="900" fontFamily="sans-serif">V</text>
            </svg>
          <span className="font-black tracking-tight">Vouch</span>
        </div>

        <div className="space-y-8">
          <div>
            <h1 className="text-3xl font-black leading-tight">
              The AI that pays<br />
              <span className="text-primary">when work is done.</span>
            </h1>
            <p className="text-muted-foreground text-sm mt-3 leading-relaxed">
              Autonomous milestone generation, AI quality verification,
              and instant escrow release — no disputes, no waiting.
            </p>
          </div>

          <div className="space-y-3">
            {[
              { icon: '⚡', text: 'Milestones generated in seconds' },
              { icon: '🤖', text: 'AI evaluates every submission' },
              { icon: '🔒', text: 'Funds locked until verified' },
            ].map((f) => (
              <div key={f.text} className="flex items-center gap-3 text-sm text-muted-foreground">
                <span className="text-base">{f.icon}</span>
                {f.text}
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <Link href="/how-it-works" className="text-xs font-mono text-primary hover:underline block">
            How Vouch works →
          </Link>
          <div className="text-xs text-muted-foreground/50 font-mono">
            Team CORE · cogni2053350 · Sujal Goel
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm space-y-8">
          <div>
            <h2 className="text-2xl font-black">Welcome back</h2>
            <p className="text-muted-foreground text-sm mt-1">Sign in to your account</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                required
                className="w-full h-10 rounded-lg border border-border bg-muted/30 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all placeholder:text-muted-foreground/40"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Password</label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
                required
                className="w-full h-10 rounded-lg border border-border bg-muted/30 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all placeholder:text-muted-foreground/40"
              />
            </div>

            {error && (
              <div className="rounded-lg bg-destructive/10 border border-destructive/20 px-3 py-2 text-xs text-destructive">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-10 rounded-lg bg-primary text-primary-foreground text-sm font-bold hover:bg-primary/90 disabled:opacity-50 transition-all"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="rounded-lg border border-border/40 bg-muted/20 p-3 space-y-1">
            <p className="text-xs font-mono text-muted-foreground/60 uppercase tracking-wider mb-2">Demo accounts</p>
            <p className="text-xs font-mono text-muted-foreground">employer@demo.com · Demo@Vouch1</p>
            <p className="text-xs font-mono text-muted-foreground">freelancer@demo.com · Demo@Vouch1</p>
          </div>

          <p className="text-center text-sm text-muted-foreground">
            No account?{' '}
            <Link href="/register" className="text-primary hover:underline font-medium">
              Create one
            </Link>
          </p>
          <p className="text-center text-xs text-muted-foreground/60">
            <Link href="/how-it-works" className="hover:text-muted-foreground transition-colors">
              How does Vouch work?
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
