import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import SocialShareCard from '@/components/SocialShareCard'
import { AllocationChart, AllocationTable, Breadcrumbs, Change, Duties, GovernmentOfficialCard, LocalGovernmentCard, Section, SourceAttribution, TransparencyStatus, previousMonth } from '@/components/ui'
import { findState, latest, period, span, states } from '@/lib/data'
import { duties } from '@/lib/duties'
import { lcdas } from '@/lib/lcdas'
import { naira, nairaShort, percent } from '@/lib/format'

type Props = { params: { slug: string; lga: string } }
export const dynamicParams = false
export const generateStaticParams = () => states.flatMap(s => s.lgas.map(l => ({ slug: s.slug, lga: l.slug })))
const find = (p: Props['params']) => { const s = findState(p.slug); const l = s?.lgas.find(x => x.slug === p.lga); return s && l ? { s, l } : null }
export function generateMetadata({ params }: Props): Metadata {
  const f = find(params)
  if (!f) return {}
  const title = `${f.l.name}, ${f.s.name}`
  const description = `${f.l.name} received ${naira(f.l.money.total)} (${span(f.l.money.series)}, after deductions). See every month and who is in charge.`
  return { title, description, openGraph: { title, description, url: `/state/${f.s.slug}/${f.l.slug}`, images: [{ url: `/card/${f.s.slug}/${f.l.slug}.png`, width: 1200, height: 630 }] } }
}

export default function LgaPage({ params }: Props) {
  const f = find(params)
  if (!f) notFound()
  const { s, l } = f, m = l.money, id = `${s.slug}/${l.slug}`, i = s.lgas.indexOf(l), year = m.series.year
  const lcda = s.slug === 'lagos' ? lcdas[l.slug] : undefined
  const near = Array.from({ length: Math.min(4, s.lgas.length - 1) }, (_, n) => s.lgas[(i + n + 1) % s.lgas.length])
  return <>
    <section className="top-band"><div className="wrap"><Breadcrumbs items={[['Home', '/'], ['States', '/states'], [s.title, `/state/${s.slug}`], [l.name]]} />
      <h1>{l.name}</h1><p>{s.slug === 'fct-abuja' ? 'Area council' : 'Local government'} in <Link href={`/state/${s.slug}`}>{s.title}</Link></p>
      <p className="huge">{naira(m.total)}</p><p>Received, {span(m.series)}, after deductions{m.yearChange !== null && `. ${percent(m.yearChange)} on the same months of ${Number(year) - 1}`}</p>
      <p className="latest"><b>{naira(m.latest)}</b> in {period(latest.lgas)} <Change value={m.change} from={previousMonth(m.series.points)} /></p></div></section>
    <Section title="Month by month">{lcda && <p id="lcdas" className="caution">Looking for {lcda.length > 1 ? `${lcda.slice(0, -1).join(', ')} or ${lcda[lcda.length - 1]}` : lcda[0]}? {lcda.length > 1 ? 'These are Lagos development areas (LCDAs)' : 'It is a Lagos development area (LCDA)'}. The federal report lists only the 20 main local governments, so what you see here is for {l.name}. Each LCDA has its own chairman.</p>}{l.unsure && <p className="caution"><b>Check this amount with care.</b> The official report seems to have mixed up {l.name} with another council in {s.title}. We show the figure as printed. The state total is not affected. <Link href="/about#mixed">Why we think so</Link></p>}<div className="split"><AllocationChart money={m} label={l.name} /><AllocationTable money={m} valueName="Received" caption={`${l.name}, ${year}`} /></div><SourceAttribution latestKey={latest.lgas} /></Section>
    <Section title="Who is in charge" tone="paper"><div className="grid three">
      <GovernmentOfficialCard id={id} roles={['Chairman']} /><div className="card"><h3>What a local government takes care of</h3><Duties items={duties.local} /></div><TransparencyStatus id={id} name={l.name} /></div></Section>
    <Section title={`Share ${l.name}`}><SocialShareCard path={`/state/${id}`} name={l.name} text={`${l.name}, ${s.title} received ${naira(m.total)} after deductions (${span(m.series)}).${l.unsure ? ' The official report may have mixed up this council with another.' : ''}`} /></Section>
    <Section title={`More in ${s.title}`} tone="paper"><div className="grid four">{near.map(x => <LocalGovernmentCard key={x.slug} href={`/state/${s.slug}/${x.slug}`} name={x.name} amount={nairaShort(x.money.total)} note={span(x.money.series)} />)}</div><Link className="button" href={`/state/${s.slug}#councils`}>See all {s.lgas.length}</Link></Section>
  </>
}
