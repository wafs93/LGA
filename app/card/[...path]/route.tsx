import fs from 'fs'
import path from 'path'
import { ImageResponse } from 'next/og'
import { findState, latest, national, period, span, type Money } from '@/lib/data'
import { naira } from '@/lib/format'

// Share pictures: /card/ogun.png, /card/ogun/ado-odo-ota.png, /card/federal.png, /card/home.png
// The first two are drawn at build time. The rest are drawn when first opened, then kept.
export const dynamic = 'force-static'
export const dynamicParams = true
export const generateStaticParams = () => [{ path: ['home.png'] }, { path: ['federal.png'] }]

const font = (name: string, file: string, weight: 600 | 700) => ({ name, weight, data: fs.readFileSync(path.join(process.cwd(), 'card-fonts', `${file}.ttf`)) })
const fonts = [
  font('Jakarta', 'jakarta-latin-700', 700), font('JakartaExt', 'jakarta-ext-700', 700),
  font('Inter', 'inter-latin-600', 600), font('InterExt', 'inter-ext-600', 600), font('Inter', 'inter-latin-700', 700), font('InterExt', 'inter-ext-700', 700),
]

function find(parts: string[]): { name: string; where: string; money: Money; month: string; basis: string; unsure?: boolean } | null {
  if (parts.length > 2 || !parts[parts.length - 1].endsWith('.png')) return null
  const p = parts.map(x => x.replace(/\.png$/, ''))
  if (p[0] === 'home') return { name: 'Follow the money in your community', where: 'Shared to all governments in Nigeria', money: national.all, month: latest.national, basis: 'before deductions' }
  if (p[0] === 'federal') return { name: 'Federal Government', where: 'Nigeria', money: national.federal, month: latest.national, basis: 'before deductions' }
  const s = findState(p[0])
  if (!s) return null
  if (p.length === 1) return { name: s.title, where: 'State government', money: s.net, month: latest.states, basis: 'after deductions' }
  const l = s.lgas.find(x => x.slug === p[1])
  return l ? { name: l.name, where: s.title, money: l.money, month: latest.lgas, basis: 'after deductions', unsure: l.unsure } : null
}

export function GET(_: Request, { params }: { params: { path: string[] } }) {
  const c = find(params.path)
  if (!c) return new Response('Not found', { status: 404 })
  return new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#102B27', color: '#fff', padding: '56px 64px', fontFamily: 'Inter, InterExt', fontWeight: 600 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 30 }}>
        <div style={{ display: 'flex', fontFamily: 'Jakarta', fontWeight: 700 }}>NaijaTrack</div><div style={{ display: 'flex', color: '#B9CCC5' }}>{c.where}</div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', fontFamily: 'Jakarta, JakartaExt', fontWeight: 700, fontSize: c.name.length > 22 ? 54 : 68, lineHeight: 1.1 }}>{c.name}</div>
        <div style={{ display: 'flex', fontWeight: 700, fontSize: 104, color: '#E3B54B', marginTop: 14, letterSpacing: -3 }}>{naira(c.money.total)}</div>
        <div style={{ display: 'flex', fontSize: 32 }}>{`Received, ${span(c.money.series)}, ${c.basis}`}</div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderTop: '2px solid #38524C', paddingTop: 24, fontSize: 25, color: '#B9CCC5' }}>
        <div style={{ display: 'flex', flexDirection: 'column' }}><div style={{ display: 'flex' }}>{`${period(c.month)}: ${naira(c.money.latest)}`}</div><div style={{ display: 'flex' }}>Source: Accountant General of the Federation</div></div>
        <div style={{ display: 'flex' }}>{c.unsure ? 'The report may have mixed up this amount' : 'Money received, not money spent'}</div>
      </div>
    </div>,
    { width: 1200, height: 630, fonts },
  )
}
