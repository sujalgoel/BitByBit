import type { Metadata } from 'next'
import { Syne, Space_Mono } from 'next/font/google'
import { Providers } from '@/components/session-provider'
import './globals.css'

const syne = Syne({
  subsets: ['latin'],
  variable: '--font-syne',
  display: 'swap',
})

const spaceMono = Space_Mono({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-space-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'BitByBit — AI Freelance Escrow',
  description: 'Autonomous AI-powered milestone-based freelance payments',
  authors: [{ name: 'Sujal Goel' }],
  keywords: ['AI', 'freelance', 'escrow', 'IIT Roorkee', 'cogni2053350'],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={`${syne.variable} ${spaceMono.variable} font-sans bg-background text-foreground min-h-screen`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
