import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Head, Money, Spending, Who } from '../../../parts'
import { change, findState, latest, naira, newest, states } from '@/lib/data'

type Props = { params: { slug: string; lga: string } }
export const dynamicParams = false
export const generateStaticParams = () => states.flatMap(s => s.lgas.map(l => ({ slug: s.slug, lga: l.slug })))
const find = (p: Props['params']) => { const s = findState(p.slug); const l = s?.lgas.find(x => x.slug === p.lga); return s && l ? { s, l } : null }
export function generateMetadata({ params }: Props): Metadata {
  const f = find(params)
  return f ? { title: `${f.l.name}, ${f.s.name}`, description: `${f.l.name} local government received ${naira(newest(f.l.amounts))} in ${latest}.` } : {}
}

export default function LgaPage({ params }: Props) {
  const f = find(params)
  if (!f) notFound()
  const { s, l } = f, id = `${s.slug}/${l.slug}`
  return <><Head crumb={<><Link href="/states">States</Link> / <Link href={`/state/${s.slug}`}>{s.title}</Link></>} name={l.name} amount={naira(newest(l.amounts))} line={change(l.amounts)} />
    <section className="band"><div className="w cols"><Money amounts={l.amounts} /><div><Who id={id} roles={['Chairman']} /><Spending id={id} /></div></div></section></>
}
