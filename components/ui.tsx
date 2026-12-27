import fs from 'fs'
import path from 'path'
import { slugify } from '@/lib/site'
import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { monthOf, newest, period, reportUrl, type Money, type Point } from '@/lib/data'
import { naira, nairaShort, percent } from '@/lib/format'
import { people } from '@/lib/people'
import { photos } from '@/lib/photos'
import { REPORTS } from '@/lib/site'

export function Breadcrumbs({ items }: { items: [string, string?][] }) {
  return <nav aria-label="Breadcrumb" className="crumbs"><ol>{items.map(([name, href]) => <li key={name}>{href ? <Link href={href}>{name}</Link> : <span aria-current="page">{name}</span>}</li>)}</ol></nav>
}

export function Section({ title, note, children, id, tone = '' }: { title: string; note?: ReactNode; children: ReactNode; id?: string; tone?: string }) {
  return <section className={`section ${tone}`} id={id}><div className="wrap"><div className="heading"><h2>{title}</h2>{note && <p>{note}</p>}</div>{children}</div></section>
}

export function Change({ value, from }: { value: number | null; from: string }) {
  if (value === null) return <span className="muted">No earlier month to compare</span>
  return <span className={value < 0 ? 'down' : 'up'}>{percent(value)} <span className="muted">from {from}</span></span>
}

/** One figure in a small card. */
export function AllocationCard({ label, value, children }: { label: string; value: string; children?: ReactNode }) {
  return <div className="card stat"><p className="label">{label}</p><p className="figure">{value}</p>{children && <p className="sub">{children}</p>}</div>
}

export function previousMonth(points: Point[]) {
  const key = points[points.length - 1].key
  return key.endsWith('-01') ? 'December' : monthOf(`${key.slice(0, 5)}${String(Number(key.slice(5)) - 1).padStart(2, '0')}`)
}

export function AllocationChart({ money, label }: { money: Money; label: string }) {
  const { points, year } = money.series
  const max = Math.max(...points.flatMap(p => [p.value ?? 0, p.last ?? 0]))
  const top = points.reduce((a, p) => ((p.value ?? 0) > (a.value ?? 0) ? p : a), points[0])
  const compare = points.some(p => p.last !== null)
  return (
    <figure className="chart">
      <div className="bars" role="img" aria-label={`${label} by month in ${year}. Highest: ${naira(top.value ?? 0)} in ${monthOf(top.key)}. Latest: ${naira(newest(money.series))} in ${monthOf(points[points.length - 1].key)}. The table has every month.`}>
        {points.map((p, i) => (
          <div key={p.key} className={i === points.length - 1 ? 'now' : ''}>
            <span className={p === top || i === points.length - 1 ? 'amount keep' : 'amount'}>{p.value === null ? '' : nairaShort(p.value)}</span>
            <span className="column">
              {p.last !== null && <i className="last" style={{ height: `${(p.last / max) * 100}%` }} />}
              {p.value === null ? <i className="gap">?</i> : <i style={{ height: `${(p.value / max) * 100}%` }} />}
            </span>
            <span className="month"><span>{monthOf(p.key).slice(0, 3)}</span></span>
          </div>
        ))}
      </div>
      <figcaption>
        <span className="key now">{period(points[points.length - 1].key)}</span><span className="key">Other months of {year}</span>
        {compare && <span className="key last">Same month of {Number(year) - 1}</span>}
        {points.some(p => p.value === null) && <span>? means that report is missing or failed our checks</span>}
      </figcaption>
    </figure>
  )
}

/** Every month as text. Give gross to show what was due and what was taken off first. */
export function AllocationTable({ money, gross, valueName, caption }: { money: Money; gross?: Money; valueName: string; caption: string }) {
  const rows = money.series.points.map((p, i) => ({ ...p, change: money.changes[i], gross: gross?.series.points[i].value ?? null })).reverse()
  const cell = (n: number | null) => (n === null ? 'Not checked' : nairaShort(n))
  return (
    <div className="scroll"><table>
      <caption>{caption}</caption>
      <thead><tr><th scope="col">Month</th>{gross && <><th scope="col">Due</th><th scope="col">Taken off</th></>}<th scope="col">{valueName}</th><th scope="col">Change</th></tr></thead>
      <tbody>{rows.map(r => <tr key={r.key}><th scope="row">{monthOf(r.key)}</th>
        {gross && <><td>{cell(r.gross)}</td><td>{r.gross === null || r.value === null ? '' : nairaShort(r.gross - r.value)}</td></>}
        <td><b>{cell(r.value)}</b></td><td className={(r.change ?? 0) < 0 ? 'down' : 'up'}>{r.change === null ? '' : percent(r.change)}</td></tr>)}</tbody>
    </table></div>
  )
}

/** A portrait shows by itself once its file is added, e.g. public/people/federal-president.jpg */
const portrait = (id: string, role: string) => {
  const file = `/people/${id.replace('/', '-')}-${slugify(role)}.jpg`
  return fs.existsSync(path.join(process.cwd(), 'public', file)) ? file : null
}

export function GovernmentOfficialCard({ id, roles }: { id: string; roles: string[] }) {
  return <ul className="officials">{roles.map(role => {
    const p = people[id]?.find(x => x.role === role)
    const photo = p && portrait(id, role)
    return <li key={role} className={photo ? 'with-photo' : ''}>{photo && <Image src={photo} alt={p.name} width={72} height={90} />}<span className="label">{role}</span><b>{p ? p.name : 'Not yet confirmed'}</b>
      {p ? <span className="status ok">Checked {p.checked}{p.url && <>. <a href={p.url}>{p.source}</a></>}</span> : <span className="status no">We show a name only after checking a recent source</span>}</li>
  })}</ul>
}

const PLANS: Record<string, { text: string; rows: [string, string][]; url: string; source: string }> = {
  ogun: { text: '₦1.67 trillion was proposed for the whole of 2026. A budget is a plan. It does not show what was spent.', rows: [['Education', '₦275.40 billion'], ['Health', '₦210.59 billion']], url: 'https://leadership.ng/?p=506511', source: 'Leadership' },
}

export function TransparencyStatus({ id, name }: { id: string; name: string }) {
  const plan = PLANS[id]
  return (
    <div className="card transparency">
      <h3>Where did the money go?</h3>
      <dl>
        <div><dt>Money received</dt><dd className="status ok">Available and checked</dd></div>
        <div><dt>Budget</dt><dd className={`status ${plan ? 'ok' : 'no'}`}>{plan ? 'Plan added' : 'Not added yet'}</dd></div>
        <div><dt>Money spent</dt><dd className="status no">Not available here yet</dd></div>
      </dl>
      {plan ? <><p>{plan.text}</p><ul className="plan">{plan.rows.map(([k, v]) => <li key={k}><span>{k}</span><b>{v}</b></li>)}</ul><p className="muted small">Source: <a href={plan.url}>{plan.source}</a></p></>
        : <p>The figures on this page show what {name} received. They do not show what it was spent on.</p>}
    </div>
  )
}

export function SourceAttribution({ latestKey }: { latestKey: string }) {
  const url = reportUrl(latestKey)
  return <p className="source">Source: {url ? <a href={url}>{period(latestKey)} report</a> : `${period(latestKey)} report`}, Office of the Accountant General of the Federation. <a href={REPORTS}>All reports</a>. The month is when the money was shared. <Link href="/about">How we check the figures</Link></p>
}

export function Photo({ id, className, sizes, priority }: { id: string; className: string; sizes: string; priority?: boolean }) {
  const p = photos[id]
  if (!p) return null
  return <figure className={`photo ${className}`}><div><Image src={`/photos/${p.file}.jpg`} alt={p.caption} fill sizes={sizes} priority={priority} /></div>
    <figcaption>{p.caption}. Photo: <a href={p.page}>{p.by}</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>, cropped</figcaption></figure>
}

export function LocalGovernmentCard({ href, name, amount, note }: { href: string; name: string; amount: string; note: string }) {
  return <Link className="card place" href={href} prefetch={false}><b>{name}</b><span className="figure">{amount}</span><span className="muted small">{note}</span></Link>
}

export function Duties({ items }: { items: string[] }) {
  return <ul className="duties">{items.map(d => <li key={d}>{d}</li>)}</ul>
}
