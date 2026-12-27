import Image from 'next/image'
import Link from 'next/link'
import GlobalSearch from '@/components/GlobalSearch'
import Quiz from '@/components/Quiz'
import { AllocationCard, Change, Duties, GovernmentOfficialCard, Photo, Section, SourceAttribution, previousMonth } from '@/components/ui'
import { abujaNote, allLgas, latest, national, outOf100, period, rank, span, states } from '@/lib/data'
import { duties } from '@/lib/duties'
import { naira, nairaShort } from '@/lib/format'
import { photos } from '@/lib/photos'
import { zoneNames } from '@/lib/zones'

const SHARES = [
  ['federal', 'Federal Government', 'Led by the President'],
  ['states', 'State governments', 'Led by 36 governors'],
  ['councils', 'Local governments', 'Led by 774 chairmen'],
  ['derivation', 'Oil and mineral states, extra', 'By law, at least 13% of that revenue goes back to the states it came from'],
] as const

function Top({ title, rows }: { title: string; rows: { name: string; note?: string; href: string; amount: number }[] }) {
  return <div><h3>{title}</h3><ol className="top">{rows.map(r => <li key={r.href}><Link href={r.href}><span>{r.name}{r.note && <small>{r.note}</small>}</span><b>{nairaShort(r.amount)}</b><i style={{ width: `${(r.amount / rows[0].amount) * 100}%` }} /></Link></li>)}</ol></div>
}

export default function Home() {
  const month = period(latest.national)
  const before = previousMonth(national.all.series.points)
  return (
    <>
      <section className="hero"><div className="wrap">
        <div className="words"><h1>Follow the money in your community</h1>
          <p>Every month, public money is shared to all 36 states and 774 local governments. See what yours received.</p>
          <GlobalSearch />
          <p className="try">Try <Link href="/state/ogun/ado-odo-ota">Ado-Odo/Ota</Link>, <Link href="/state/lagos/surulere">Surulere</Link> or <Link href="/state/kano/dala">Dala</Link></p></div>
        <Photo id="gate" className="gate" sizes="(max-width: 860px) 100vw, 520px" priority />
      </div></section>

      <Section title={`${naira(national.all.latest)} was shared in ${month}`} note="This is what governments were given before debts and other deductions were taken off.">
        <div className="grid four">
          <AllocationCard label="Federal Government" value={nairaShort(national.federal.latest)}><Change value={national.federal.change} from={before} /></AllocationCard>
          <AllocationCard label="State governments" value={nairaShort(national.states.latest)}><Change value={national.states.change} from={before} /></AllocationCard>
          <AllocationCard label="Local governments" value={nairaShort(national.councils.latest)}><Change value={national.councils.change} from={before} /></AllocationCard>
          <AllocationCard label="Oil and mineral states, extra" value={nairaShort(national.derivation.latest)}><Change value={national.derivation.change} from={before} /></AllocationCard>
        </div>
        <SourceAttribution latestKey={latest.national} />
      </Section>

      <Section title="Out of every ₦100, who gets what?" tone="paper">
        <div className="strip" role="img" aria-label={SHARES.map(([k, n]) => `${n} ₦${outOf100[k]}`).join(', ')}>{SHARES.map(([k]) => <span key={k} className={k} style={{ flexGrow: outOf100[k] }}>₦{outOf100[k]}</span>)}</div>
        <ul className="legend">{SHARES.map(([k, name, who]) => <li key={k}><i className={k} /><div><b>{name}</b><span className="muted">{who}</span></div><b className="figure">₦{outOf100[k]}</b></li>)}</ul>
        <p className="muted small">Based on {month}. {abujaNote} Collection costs and savings are not counted.</p>
      </Section>

      <Section title="Who leads the Federal Government?" note={`It received ₦${outOf100.federal} of every ₦100 shared in ${month}.`}>
        <div className="lead"><GovernmentOfficialCard id="federal" roles={['President', 'Vice President']} /><Link className="button" href="/federal">See the federal page</Link></div>
      </Section>

      <Section title="Start with a state" tone="paper">
        <div className="grid three">{['lagos', 'ogun', 'fct-abuja'].map(slug => { const s = states.find(x => x.slug === slug)!; return (
          <Link key={slug} className="card feature" href={`/state/${slug}`}><span className="frame"><Image src={`/photos/${photos[slug].file}.jpg`} alt={photos[slug].caption} fill sizes="(max-width: 700px) 100vw, 360px" /></span>
            <span className="body"><b>{s.name}</b><span className="figure">{nairaShort(s.net.latest)}</span><span className="muted small">{period(latest.states)}, after deductions</span></span></Link>
        ) })}</div>
        <div className="zones">{zoneNames.map(z => <div key={z}><h3>{z}</h3><p>{states.filter(s => s.zone === z).map(s => <Link key={s.slug} href={`/state/${s.slug}`} prefetch={false}>{s.name}</Link>)}</p></div>)}</div>
        <Link className="button" href="/states">Compare all states</Link>
      </Section>

      <Section title="Who received the most?" note={`${span(states[0].net.series)}, after deductions.`}>
        <div className="grid two">
          <Top title="States" rows={rank(states, s => s.net.total, 5).map(s => ({ name: s.name, href: `/state/${s.slug}`, amount: s.net.total }))} />
          <Top title="Local governments" rows={rank(allLgas, l => l.money.total, 5).map(l => ({ name: l.name, note: l.state.name, href: `/state/${l.state.slug}/${l.slug}`, amount: l.money.total }))} />
        </div>
      </Section>

      <Photo id="market" className="band" sizes="100vw" />
      <Section title="Who should take care of what?">
        <div className="grid three"><div className="card"><h3>Federal Government</h3><Duties items={duties.federal} /></div><div className="card"><h3>State government</h3><Duties items={duties.state} /></div><div className="card"><h3>Local government</h3><Duties items={duties.local} /></div></div>
      </Section>

      <Section title="Who should fix it?" note="Five everyday problems. Do you know who to ask?" tone="paper"><Quiz /></Section>

      <Section title="How we get these figures" id="method">
        <ol className="steps"><li><b>We read the official report.</b> The Accountant General publishes one for every month the money is shared.</li><li><b>We add it up again.</b> Every state and council must match the totals printed in the same report.</li><li><b>We leave out what fails.</b> A month that does not add up is not shown.</li></ol>
        <Link className="button" href="/about">Read the full method</Link>
      </Section>
    </>
  )
}
