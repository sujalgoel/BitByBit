'use client'
import { useState } from 'react'

export function PayoutButton({ totalEarned }: { totalEarned: number }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="h-9 px-4 rounded-lg border border-primary text-primary text-xs font-bold hover:bg-primary hover:text-primary-foreground transition-all font-mono"
      >
        Withdraw Earnings
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="relative bg-card border border-border/60 rounded-2xl p-7 max-w-md w-full shadow-2xl space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-black">Withdraw ${totalEarned.toFixed(2)}</h2>
                <p className="text-xs text-muted-foreground font-mono mt-0.5">How payouts work on Vouch</p>
              </div>
              <button onClick={() => setOpen(false)} className="text-muted-foreground hover:text-foreground text-lg leading-none mt-0.5">✕</button>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex gap-3">
                <span className="text-primary font-black font-mono shrink-0 mt-0.5">01</span>
                <div>
                  <div className="font-semibold">Payouts are milestone-triggered</div>
                  <div className="text-muted-foreground text-xs mt-0.5">Every time the AI approves a milestone, your payout is released instantly — no manual request needed.</div>
                </div>
              </div>
              <div className="flex gap-3">
                <span className="text-primary font-black font-mono shrink-0 mt-0.5">02</span>
                <div>
                  <div className="font-semibold">Currently in test mode</div>
                  <div className="text-muted-foreground text-xs mt-0.5">Vouch runs on Stripe test mode. Real money isn&apos;t moved yet — payouts are simulated and logged by the agent.</div>
                </div>
              </div>
              <div className="flex gap-3">
                <span className="text-primary font-black font-mono shrink-0 mt-0.5">03</span>
                <div>
                  <div className="font-semibold">Production uses Stripe Connect</div>
                  <div className="text-muted-foreground text-xs mt-0.5">In production, freelancers connect a bank account via Stripe Connect. Funds are transferred directly — no platform holding your money.</div>
                </div>
              </div>
              <div className="flex gap-3">
                <span className="text-primary font-black font-mono shrink-0 mt-0.5">04</span>
                <div>
                  <div className="font-semibold">+5% success bonus</div>
                  <div className="text-muted-foreground text-xs mt-0.5">Complete a full project with zero rejections and earn an automatic 5% success fee on top of your milestone payouts.</div>
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-primary/10 border border-primary/20 px-4 py-3">
              <p className="text-xs font-mono text-primary">Your balance of <span className="font-bold">${totalEarned.toFixed(2)}</span> will be auto-transferred to your connected bank account once Stripe Connect is enabled.</p>
            </div>

            <button
              onClick={() => setOpen(false)}
              className="w-full h-10 rounded-lg bg-primary text-primary-foreground text-sm font-bold hover:bg-primary/90 transition-all"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  )
}
