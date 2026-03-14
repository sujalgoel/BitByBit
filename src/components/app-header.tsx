'use client'
import { signOut, useSession } from 'next-auth/react'
import Link from 'next/link'

export function AppHeader() {
  const { data: session } = useSession()
  const role = session?.user?.role
  const isEmployer = role === 'EMPLOYER'

  return (
    <header className="border-b border-border/40 bg-background/95 backdrop-blur sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
        <Link href={isEmployer ? '/employer' : '/freelancer'} className="flex items-center gap-2.5 group">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
              <rect width="24" height="24" rx="5" fill="#1a2235"/>
              <text x="12" y="17" textAnchor="middle" fill="#c13030" fontSize="14" fontWeight="900" fontFamily="sans-serif">V</text>
            </svg>
          <span className="font-black tracking-tight text-sm text-foreground">Vouch</span>
        </Link>

        <div className="flex items-center gap-4">
          <Link href="/how-it-works" className="text-xs text-muted-foreground hover:text-foreground transition-colors font-mono hidden sm:block">
            how it works
          </Link>
          {session && (
            <>
              <div className="hidden sm:flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                <span className="text-xs text-muted-foreground font-mono">{session.user.name}</span>
                <span className="text-xs text-muted-foreground/40 font-mono">·</span>
                <span className="text-xs font-mono text-muted-foreground/70">{role}</span>
              </div>
              <button
                onClick={() => signOut({ callbackUrl: '/login' })}
                className="text-xs text-muted-foreground hover:text-foreground transition-colors font-mono"
              >
                sign out
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
