import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import Link from 'next/link'
import Header from '@/components/Header'
import { latest, period } from '@/lib/data'
import { REPORTS, SITE } from '@/lib/site'
import './globals.css'

// The -ext files hold the naira sign and Yoruba and Igbo letters.
const inter = localFont({ src: './fonts/inter-latin.woff2', weight: '100 900', variable: '--inter', display: 'swap' })
const interExt = localFont({ src: './fonts/inter-ext.woff2', weight: '100 900', variable: '--inter-ext', display: 'swap', declarations: [{ prop: 'unicode-range', value: 'U+20A6, U+0100-017F, U+1E00-1EFF' }], adjustFontFallback: false })
const jakarta = localFont({ src: './fonts/jakarta-latin.woff2', weight: '200 800', variable: '--jakarta', display: 'swap' })
const jakartaExt = localFont({ src: './fonts/jakarta-ext.woff2', weight: '200 800', variable: '--jakarta-ext', display: 'swap', declarations: [{ prop: 'unicode-range', value: 'U+20A6, U+0100-017F, U+1E00-1EFF' }], adjustFontFallback: false, preload: false })

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: 'NaijaTrack: follow the money in your community', template: '%s | NaijaTrack' },
  description: 'See how much public money every Nigerian state and local government receives each month, who is in charge, and what is known about the spending.',
  openGraph: { images: [{ url: '/card/home.png', width: 1200, height: 630 }], siteName: 'NaijaTrack', type: 'website', locale: 'en_NG' },
  twitter: { card: 'summary_large_image' },
}
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#102B27' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const old = latest.states < '2026'
  return (
    <html lang="en" className={`${inter.variable} ${interExt.variable} ${jakarta.variable} ${jakartaExt.variable}`}>
      <body>
        <a className="skip" href="#main">Skip to the page</a>
        <p className="period">Latest checked month: <b>{period(latest.states)}</b>.{old && ' 2026 figures are being added.'}</p>
        <Header />
        <main id="main">{children}</main>
        <footer className="footer"><div className="wrap">
          <div><p className="wordmark">Naija<span>Track</span></p><p>An independent site that shows public money in plain numbers. It supports no party and no candidate.</p></div>
          <div><h2>Explore</h2><Link href="/states">All states</Link><Link href="/federal">Federal Government</Link><Link href="/about">How we check the figures</Link></div>
          <div><h2>Sources</h2><a href={REPORTS}>Official monthly reports (OAGF)</a><a href="https://github.com/wafs93/LGA">Our code and data</a><p>Figures run to {period(latest.states)}.</p></div>
          <p className="credit">Designed by <a href="https://wafstech.com" target="_blank" rel="noopener">Wafs Tech</a></p>
        </div></footer>
      </body>
    </html>
  )
}
