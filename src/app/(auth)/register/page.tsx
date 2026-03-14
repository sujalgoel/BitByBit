'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { signIn } from 'next-auth/react'
import Link from 'next/link'

export default function RegisterPage() {
  const router = useRouter()
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'EMPLOYER' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })

    if (!res.ok) {
      const data = await res.json()
      setError(data.error)
      setLoading(false)
      return
    }

    const result = await signIn('credentials', {
      email: form.email,
      password: form.password,
      redirect: false,
    })
    if (result?.error) {
      router.push('/login')
      return
    }
    router.push(form.role === 'EMPLOYER' ? '/employer' : '/freelancer')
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

        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-black leading-tight">
              Join the future<br />
              <span className="text-primary">of freelancing.</span>
            </h1>
            <p className="text-muted-foreground text-sm mt-3">
              Post projects as an Employer and let AI break them into verified milestones.
              Or join as a Freelancer and build your PFI reputation score.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { role: 'EMPLOYER', emoji: '🏢', label: 'Employer', desc: 'Post projects, fund escrow, approve work' },
              { role: 'FREELANCER', emoji: '💻', label: 'Freelancer', desc: 'Complete milestones, build PFI score' },
            ].map((r) => (
              <div key={r.role} className={`rounded-xl border p-3 text-sm transition-all ${form.role === r.role ? 'border-primary bg-primary/10' : 'border-border/40'}`}>
                <div className="text-xl mb-1">{r.emoji}</div>
                <div className="font-semibold text-xs">{r.label}</div>
                <div className="text-muted-foreground text-xs mt-0.5">{r.desc}</div>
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
            <h2 className="text-2xl font-black">Create account</h2>
            <p className="text-muted-foreground text-sm mt-1">Get started in seconds</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Full Name</label>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Jane Smith"
                required
                className="w-full h-10 rounded-lg border border-border bg-muted/30 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all placeholder:text-muted-foreground/40"
              />
            </div>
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
                placeholder="Min 8 characters"
                required
                className="w-full h-10 rounded-lg border border-border bg-muted/30 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all placeholder:text-muted-foreground/40"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-mono text-muted-foreground uppercase tracking-wider">I am a</label>
              <div className="grid grid-cols-2 gap-2">
                {['EMPLOYER', 'FREELANCER'].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setForm({ ...form, role: r })}
                    className={`h-9 rounded-lg border text-xs font-bold transition-all ${
                      form.role === r
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border bg-muted/20 text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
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
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link href="/login" className="text-primary hover:underline font-medium">
              Sign in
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
