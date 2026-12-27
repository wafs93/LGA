import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Directory from '@/components/Directory'
import SocialShareCard from '@/components/SocialShareCard'
import { AllocationCard, AllocationChart, AllocationTable, Breadcrumbs, Change, GovernmentOfficialCard, Photo, Section, SourceAttribution, TransparencyStatus, previousMonth } from '@/components/ui'
import { findState, latest, monthOf, period, span, states, yearLabel } from '@/lib/data'
import { lcdas } from '@/lib/lcdas'
import { naira, nairaShort, percent } from '@/lib/format'

type Props = { params: { slug: string } }
export const dynamicParams = false
export const generateStaticParams = () => states.map(s => ({ slug: s.slug }))
export function generateMetadata({ params }: Props): Metadata {
  const s = findState(params.slug)
  if (!s) return {}
  const description = `${s.title} received ${naira(s.net.total)} (${span(s.net.series)}, after deductions). See every month and its ${s.lgas.length} councils.`
  return { title: s.title, description, openGraph: { title: s.title, description, url: `/state/${s.slug}`, images: [{ url: `/card/${s.slug}.png`, width: 1200, height: 630 }] } }
}

export default function StatePage({ params }: Props) {
  const s = findState(params.slug)
  if (!s) notFound()
  const fct = s.slug === 'fct-abuja', councils = fct ? 'area councils' : 'local governments', year = s.net.series.year
  return <>
    <section className="top-band"><div className="wrap"><Breadcrumbs items={[['Home', '/'], ['States', '/states'], [s.title]]} /><h1>{s.title}</h1><p>{s.zone}</p></div></section>
    <Section title={`Money received in ${year}`} note="What reached the state government after deductions such as debt repayments. Local governments are paid separately.">
      <div className="grid four">
        <AllocationCard label={period(latest.states)} value={nairaShort(s.net.latest)}><Change value={s.net.change} from={previousMonth(s.net.series.points)} /></AllocationCard>
        <AllocationCard label={yearLabel(s.net.series)} value={nairaShort(s.net.total)}>{s.net.yearChange === null ? span(s.net.series) : `${percent(s.net.yearChange)} on the same months of ${Number(year) - 1}`}</AllocationCard>
        <AllocationCard label={`Taken off first in ${monthOf(latest.states)}`} value={nairaShort(s.gross.latest - s.net.latest)}>From {nairaShort(s.gross.latest)} due</AllocationCard>
        <AllocationCard label={fct ? 'Area councils' : 'Local governments'} value={String(s.lgas.length)}><a href="#councils">See what each received</a></AllocationCard>
      </div>
      <div className="split"><AllocationChart money={s.net} label={`${s.title}, after deductions`} /><AllocationTable money={s.net} gross={s.gross} valueName="Received" caption={`${s.title}, ${year}`} /></div>
      <SourceAttribution latestKey={latest.states} />
    </Section>
    <Section title="Who is in charge" tone="paper"><div className="grid two">
      <GovernmentOfficialCard id={s.slug} roles={fct ? ['FCT Minister'] : ['Governor', 'Deputy Governor']} /><TransparencyStatus id={s.slug} name={s.title} /></div></Section>
    <Photo id={s.slug} className="band" sizes="100vw" />
    <Section id="councils" title={`${s.lgas.length} ${councils}`} note={`${span(s.lgas[0].money.series)}, after deductions.`}>
      <Directory what={councils} month={monthOf(latest.lgas)} year={latest.lgas.slice(0, 4)} totalName={yearLabel(s.lgas[0].money.series)} items={s.lgas.map(l => ({ name: l.name, href: `/state/${s.slug}/${l.slug}`, latest: l.money.latest, total: l.money.total, also: s.slug === 'lagos' ? lcdas[l.slug]?.join(' ') : undefined }))} />
    </Section>
    <Section title="Share this page" tone="paper"><SocialShareCard path={`/state/${s.slug}`} name={s.title} text={`${s.title} received ${naira(s.net.total)} after deductions (${span(s.net.series)}).`} /></Section>
  </>
}
