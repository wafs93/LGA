import type { Metadata } from 'next'
import Link from 'next/link'
import { Head, Picture, Spending, Who } from '../parts'
export const metadata: Metadata = { title: 'Federal Government' }
export default function Federal() {
  return <><Picture id="federal" /><Head crumb={<Link href="/">Home</Link>} name="Federal Government" amount="₦747.16 billion" line="Share in December 2025, before deductions. This includes Abuja (FCT)." />
    <section className="band"><div className="w cols"><div><Who id="federal" roles={[]} /><p className="soft" style={{ marginTop: 14 }}>The presidential election is on 16 January 2027. This page changes when a new term begins.</p></div>
      <div><h2>What it takes care of</h2><p>The army and police, federal highways, passports, federal universities and teaching hospitals.</p><Spending id="federal" /></div></div></section></>
}
