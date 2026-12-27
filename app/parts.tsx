import type { ReactNode } from 'react'
import { monthNames, naira, short, year } from '@/lib/data'
import { people, type Person } from '@/lib/people'
import { photos, type Photo } from '@/lib/photos'

export function Credit({ p }: { p: Photo }) {
  return <>{p.caption}. Photo: <a href={p.page}>{p.by}</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>, cropped</>
}

export function Picture({ id, className = 'pic' }: { id: string; className?: string }) {
  const p = photos[id]
  if (!p) return null
  return <figure className={className}><img src={`/photos/${p.file}.jpg`} alt={p.caption} /><figcaption><Credit p={p} /></figcaption></figure>
}

export function Head({ crumb, name, amount, line }: { crumb: ReactNode; name: string; amount: string; line: string }) {
  return <section className="top"><div className="w"><p>{crumb}</p><h1 style={{ marginTop: 8 }}>{name}</h1><p className="big">{amount}</p><p className="soft">{line}</p></div></section>
}

export function Money({ amounts }: { amounts: number[] }) {
  const max = Math.max(...amounts)
  return <div><h2>Money received in {year}</h2><p className="soft">{naira(amounts.reduce((a, b) => a + b, 0))} in total</p>
    <div className="bars">{amounts.map((v, i) => <div key={i}><span>{monthNames[i].slice(0, 3)}</span><i style={{ width: `${v / max * 100}%` }} /><b>{short(v)}</b></div>)}</div></div>
}

export function Who({ id, roles }: { id: string; roles: string[] }) {
  const list: Person[] = people[id] || roles.map(role => ({ role, name: 'Not yet confirmed' }))
  return <><h2>Who is in charge</h2>{list.map(p => <div className="who" key={p.role}><small>{p.role}</small><b>{p.name}</b>
    {p.note && <small>{p.note}{p.url && <>. <a href={p.url}>Source: {p.source}</a></>}</small>}</div>)}</>
}

export function Spending({ id }: { id: string }) {
  return <><h2 style={{ marginTop: 36 }}>What it was spent on</h2>
    {id === 'ogun' ? <>
      <p><b>₦1.67 trillion</b> was proposed for the whole of 2026. This is a plan, so it does not show what was spent.</p>
      <div className="who"><small>Education</small><b>₦275.40 billion</b></div>
      <div className="who"><small>Health</small><b>₦210.59 billion</b></div>
      <p><small><a href="https://leadership.ng/?p=506511">Source: Leadership</a></small></p>
    </> : <><p>No spending information added yet.</p><p className="soft" style={{ marginTop: 8 }}>If a government has published nothing, this section will say so.</p></>}</>
}
