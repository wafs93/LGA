import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Head, Money, Picture, Spending, Who } from '../../parts'
import { change, findState, latest, naira, newest, short, states } from '@/lib/data'

type Props = { params: { slug: string } }
export const dynamicParams = false
export const generateStaticParams = () => states.map(s => ({ slug: s.slug }))
export function generateMetadata({ params }: Props): Metadata {
  const s = findState(params.slug)
  return s ? { title: s.title, description: `${s.title} received ${naira(newest(s.amounts))} in ${latest}. See every month and all its local governments.` } : {}
}

export default function StatePage({ params }: Props) {
  const s = findState(params.slug)
  if (!s) notFound()
  const fct = s.slug === 'fct-abuja'
  return <><Picture id={s.slug} /><Head crumb={<Link href="/states">States</Link>} name={s.title} amount={naira(newest(s.amounts))} line={`${change(s.amounts)}, after deductions`} />
    <section className="band"><div className="w cols"><Money amounts={s.amounts} /><div><Who id={s.slug} roles={fct ? ['FCT Minister'] : ['Governor', 'Deputy Governor']} /><Spending id={s.slug} /></div></div></section>
    <section className="band tint"><div className="w"><h2>{s.lgas.length} {fct ? 'area councils' : 'local governments'}</h2><p className="soft" style={{ marginTop: 8 }}>Received in {latest}</p>
      <div className="list">{s.lgas.map(l => <Link key={l.slug} prefetch={false} href={`/state/${s.slug}/${l.slug}`}><span>{l.name}</span><b>{short(newest(l.amounts))}</b></Link>)}</div></div></section></>
}
