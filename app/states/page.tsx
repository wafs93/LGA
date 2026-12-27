import type { Metadata } from 'next'
import Link from 'next/link'
import { latest, newest, short, states } from '@/lib/data'
export const metadata: Metadata = { title: 'All states' }
export default function States() {
  return <section className="band"><div className="w"><h1>All states</h1><p className="soft" style={{ marginTop: 10 }}>What each state government received in {latest}, after deductions.</p>
    <div className="list">{states.map(s => <Link key={s.slug} href={`/state/${s.slug}`}><span>{s.name}</span><b>{short(newest(s.amounts))}</b></Link>)}</div></div></section>
}
