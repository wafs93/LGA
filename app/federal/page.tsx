import type { Metadata } from 'next'
import { AllocationCard, AllocationChart, AllocationTable, Breadcrumbs, Change, Duties, GovernmentOfficialCard, Photo, Section, SourceAttribution, TransparencyStatus, previousMonth } from '@/components/ui'
import { abujaNote, federalSplit, latest, national, outOf100, period, span, yearLabel } from '@/lib/data'
import { duties } from '@/lib/duties'
import { naira, nairaShort, percent } from '@/lib/format'

const f = national.federal
const description = `The Federal Government received ${naira(f.total)} (${span(f.series)}, before deductions).`
export const metadata: Metadata = { title: 'Federal Government', description, openGraph: { title: 'Federal Government', description, url: '/federal', images: [{ url: '/card/federal.png', width: 1200, height: 630 }] } }

const PARTS: Record<string, [string, string]> = {
  crf: ['Main federal account', 'Pays for the federal budget'],
  natural_resources: ['Natural resources fund', 'Set aside for farming and minerals'],
  fct: ['Abuja (FCT)', 'Runs the capital territory'],
  ecology: ['Ecology and derivation fund', 'Set aside for erosion, floods and similar problems'],
  stabilization: ['Stabilization fund', 'Set aside for when revenue falls'],
}

export default function Federal() {
  const year = f.series.year
  // The election note removes itself once the vote has passed and the site is rebuilt.
  const vote = new Date() < new Date('2027-01-17')
  return <>
    <section className="top-band"><div className="wrap"><Breadcrumbs items={[['Home', '/'], ['Federal Government']]} /><h1>Federal Government</h1><p>It pays for the army, federal highways and federal universities.</p></div></section>
    <Section title={`Money received in ${year}`} note={`Before deductions. ${abujaNote}`}>
      <div className="grid three">
        <AllocationCard label={period(latest.national)} value={nairaShort(f.latest)}><Change value={f.change} from={previousMonth(f.series.points)} /></AllocationCard>
        <AllocationCard label={yearLabel(f.series)} value={nairaShort(f.total)}>{f.yearChange === null ? span(f.series) : `${percent(f.yearChange)} on the same months of ${Number(year) - 1}`}</AllocationCard>
        <AllocationCard label="Out of every ₦100 shared" value={`₦${outOf100.federal}`}>In {period(latest.national)}</AllocationCard>
      </div>
      <div className="split"><AllocationChart money={f} label="Federal Government, before deductions" /><AllocationTable money={f} valueName="Before deductions" caption={`Federal Government, ${year}`} /></div>
      <SourceAttribution latestKey={latest.national} />
    </Section>
    <Section title="Who is in charge" tone="paper"><div className="grid three">
      <GovernmentOfficialCard id="federal" roles={['President', 'Vice President']} /><div className="card"><h3>What it takes care of</h3><Duties items={duties.federal} /></div><TransparencyStatus id="federal" name="the Federal Government" /></div>
      {vote && <p className="muted vote">The presidential and National Assembly election is on 16 January 2027. Source: <a href="https://www.inecnigeria.org/">INEC</a>.</p>}</Section>
    <Photo id="federal" className="band" sizes="100vw" />
    <Section title={`How ${period(latest.national)} was split`} note={`${naira(federalSplit.total)} was left after deductions. It went into five accounts.`}>
      <ul className="split-list">{federalSplit.parts.map(p => <li key={p.key}><div><b>{PARTS[p.key][0]}</b><span className="muted">{PARTS[p.key][1]}</span></div><b className="figure">{nairaShort(p.amount)}</b><i style={{ width: `${(p.amount / federalSplit.total) * 100}%` }} /></li>)}</ul>
    </Section>
  </>
}
