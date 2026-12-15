import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Inter, JetBrains_Mono } from 'next/font/google'
import IntroPreloader from '@/components/IntroPreloader'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const jetBrainsMono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains-mono' })

export const metadata: Metadata = {
  title: 'Mohamed Hassan — Cyber Security Engineer & Full-Stack Developer',
  description: 'Mohamed Hassan (0xmohsaar) is a cybersecurity engineer, bug bounty hunter, and full-stack developer focused on web application security and secure software.',
  keywords: ['Mohamed Hassan', '0xmohsaar', 'cybersecurity', 'bug bounty', 'full-stack developer', 'application security'],
  openGraph: {
    title: 'Mohamed Hassan — Security Researcher & Developer',
    description: 'Breaking web applications to make them stronger — and building secure, scalable full-stack systems from the ground up.',
    type: 'website',
  },
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#0a0a0a',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={`${inter.variable} ${jetBrainsMono.variable} bg-background`} suppressHydrationWarning><body className="antialiased"><IntroPreloader />{children}{process.env.NODE_ENV === 'production' && <Analytics />}</body></html>
}
