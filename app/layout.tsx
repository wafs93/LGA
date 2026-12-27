import type { Metadata, Viewport } from 'next'
import Link from 'next/link'
import { latest } from '@/lib/data'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL('https://lga-bice.vercel.app'),
  title: { default: 'NaijaTrack: see the money your local government received', template: '%s | NaijaTrack' },
  description: 'See how much public money each Nigerian state and local government receives every month, who runs it, and what is known about the spending.',
  openGraph: { images: ['/photos/gate.jpg'], siteName: 'NaijaTrack', type: 'website' },
}
export const viewport: Viewport = { width: 'device-width', initialScale: 1 }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;700;800&display=swap" /></head>
      <body>
        <p className="note">Figures shown run to {latest}. 2026 figures are being added.</p>
        <nav><div className="w"><Link href="/">NaijaTrack</Link><Link href="/federal">President</Link><Link href="/states">States</Link><Link href="/about">About</Link></div></nav>
        <main>{children}</main>
        <footer><div className="w"><p>Source: monthly reports from the <a href="https://oagf.gov.ng/publications/faac-report/">Office of the Accountant General of the Federation</a>. NaijaTrack is independent and supports no party.</p></div></footer>
      </body>
    </html>
  )
}
