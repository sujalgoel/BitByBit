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
          <div className="w-6 h-6 rounded bg-primary flex items-center justify-center shrink-0">
            <span className="text-primary-foreground text-xs font-black leading-none">B</span>
          </div>
          <span className="font-black tracking-tight text-sm text-foreground">BitByBit</span>
        </Link>

        {session && (
          <div className="flex items-center gap-4">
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
          </div>
        )}
      </div>
    </header>
  )
}
