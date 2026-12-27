import type { Metadata } from 'next'
import { allLgas, latest, period } from '@/lib/data'
import { REPORTS } from '@/lib/site'
export const metadata: Metadata = { title: 'How we check the figures', description: 'Where NaijaTrack figures come from, how they are checked, and what they cannot tell you.' }
const mixed = allLgas.filter(l => l.unsure).length
export default function About() {
  return <section className="section"><div className="wrap prose"><h1>How we check the figures</h1>
    <p>NaijaTrack shows how much public money each government in Nigeria receives. It is independent and supports no party. The latest checked month is {period(latest.states)}.</p>
    <h2>Where the figures come from</h2><p>Every amount comes from the <a href={REPORTS}>monthly reports</a> of the Office of the Accountant General of the Federation.</p>
    <h2>How we check them</h2><p>We read each report and add it up again. Every state and every council must match the totals printed in the same report. A month that does not match is left out.</p>
    {mixed > 0 && <><h2 id="mixed">Councils the report seems to mix up</h2><p>Part of every council’s money is an ecology share, which is always the same fraction of its main allocation. In {mixed} councils the two do not fit, and the amount looks like it belongs to another council in the same state. We show what the report printed and put a warning on those pages. State totals still add up.</p></>}
    <h2>Before and after deductions</h2><p>Debt repayments and other sums are taken off before the money arrives. National and federal totals are shown before deductions. State and local government amounts are shown after them. Each page says which one you are looking at.</p>
    <h2>Which month</h2><p>The month shown is when the money was shared. It was collected a month earlier.</p>
    <h2>What the figures cannot tell you</h2><p>They show money received. They do not show what it was spent on. Spending is shown only when a government or a named source has published it.</p>
    <h2>Names of officials</h2><p>We show a name only after checking a recent source, with the date we checked. Everyone else is marked “Not yet confirmed”.</p>
    <h2>Photos</h2><p>Photos are from Wikimedia Commons, used under CC BY-SA 4.0. The photographer is named under each one.</p></div></section>
}
