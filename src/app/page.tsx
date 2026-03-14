import Link from 'next/link'
import { Button } from '@/components/ui/button'


export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <nav className="border-b border-border/50 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect width="24" height="24" rx="5" fill="#1a2235"/>
              <text x="12" y="17" textAnchor="middle" fill="#c13030" fontSize="14" fontWeight="900" fontFamily="sans-serif">V</text>
            </svg>
          <span className="font-bold tracking-tight">Vouch</span>
        </div>
        <div className="flex gap-2 items-center">
          <Link href="/how-it-works" className="text-xs text-muted-foreground hover:text-foreground transition-colors font-mono px-2 hidden sm:block">
            how it works
          </Link>
          <Button asChild variant="ghost" size="sm">
            <Link href="/login">Sign In</Link>
          </Button>
          <Button asChild size="sm">
            <Link href="/register">Get Started</Link>
          </Button>
        </div>
      </nav>

      <section className="flex-1 flex flex-col items-center justify-center px-6 py-24 text-center relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-accent/20 blur-3xl" />
        </div>

        <div className="relative z-10 max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 border border-primary/30 bg-primary/10 text-primary rounded-full px-3 py-1 text-xs font-medium mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            Powered by Groq · Llama 3.3 70B
          </div>

          <h1 className="text-5xl md:text-6xl font-black tracking-tight leading-tight">
            Freelance work,
            <br />
            <span className="text-primary">verified by AI.</span>
          </h1>

          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            An autonomous AI intermediary that generates milestones, evaluates deliverables,
            and releases escrow payments — no disputes, no delays.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <Button asChild size="lg">
              <Link href="/register">Start a Project</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/login">I&apos;m a Freelancer</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="border-t border-border/50 px-6 py-16">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-px bg-border/30 rounded-xl overflow-hidden border border-border/30">
          {[
            { icon: '🧠', title: 'NLP Analysis', desc: 'Brief → milestones in seconds' },
            { icon: '🔒', title: 'Escrow', desc: 'Funds locked until verified' },
            { icon: '✅', title: 'AI QA', desc: 'Code · Content · Design' },
            { icon: '📊', title: 'PFI Score', desc: 'Freelancer reputation index' },
          ].map((f) => (
            <div key={f.title} className="bg-card p-6 flex flex-col gap-2">
              <div className="text-2xl">{f.icon}</div>
              <div className="font-semibold text-sm">{f.title}</div>
              <div className="text-xs text-muted-foreground">{f.desc}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="px-6 pb-20">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-center gap-3 mb-8">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
              How it works
            </h2>
            <Link href="/how-it-works" className="text-xs font-mono text-primary hover:underline">
              full explainer →
            </Link>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { step: '01', title: 'Post a brief', desc: 'Describe your project. AI breaks it into milestones and funds an escrow.' },
              { step: '02', title: 'Freelancer delivers', desc: 'Submit a GitHub link or URL. The QA agent evaluates quality automatically.' },
              { step: '03', title: 'Payment releases', desc: 'Pass QA → payment flows instantly. Each milestone builds the freelancer\'s PFI score.' },
            ].map((s) => (
              <div key={s.step} className="flex gap-4">
                <div className="text-primary font-black text-2xl w-10 shrink-0">{s.step}</div>
                <div>
                  <div className="font-semibold mb-1">{s.title}</div>
                  <div className="text-sm text-muted-foreground">{s.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-border/50 px-6 py-6 text-center text-xs text-muted-foreground space-y-1">
        <div>Vouch · Built for IIT Roorkee Hackathon 2026</div>
        <div className="opacity-60">Team CORE · cogni2053350 · Sujal Goel</div>
      </footer>
    </div>
  )
}
