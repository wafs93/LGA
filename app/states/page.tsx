import type { Metadata } from 'next'
import Directory from '@/components/Directory'
import { SourceAttribution } from '@/components/ui'
import { latest, monthOf, period, span, states, yearLabel } from '@/lib/data'
import { zoneNames } from '@/lib/zones'
export const metadata: Metadata = { title: 'All states', description: `What every Nigerian state received up to ${period(latest.states)}. Search, sort and compare.` }
export default function States() {
  const year = latest.states.slice(0, 4)
  return <section className="section"><div className="wrap"><div className="title"><h1>All states</h1><p>{span(states[0].net.series)}, after deductions. Choose a state to see its local governments.</p></div>
    <Directory views what="states and FCT" month={monthOf(latest.states)} year={year} totalName={yearLabel(states[0].net.series)} zones={zoneNames}
      items={states.map(s => ({ name: s.name, href: `/state/${s.slug}`, latest: s.net.latest, total: s.net.total, zone: s.zone, councils: s.lgas.length }))} />
    <SourceAttribution latestKey={latest.states} /></div></section>
}
