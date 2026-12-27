'use client'
import { useState } from 'react'
import Link from 'next/link'
import { nairaShort } from '@/lib/format'
import { slugify } from '@/lib/site'

export type Item = { name: string; href: string; latest: number; total: number; zone?: string; councils?: number; also?: string }
type Sort = 'name' | 'latest' | 'total'

/** Search, sort and list places. Used for all states and for a state's local governments. */
export default function Directory({ items, zones, what, month, year, totalName, views = false }: { items: Item[]; zones?: string[]; what: string; month: string; year: string; totalName: string; views?: boolean }) {
  const [q, setQ] = useState('')
  const [sort, setSort] = useState<Sort>('name')
  const [zone, setZone] = useState('')
  const [table, setTable] = useState(!views)
  const k = slugify(q)
  const shown = items.filter(i => (slugify(`${i.name} ${i.also ?? ''}`).includes(k) || slugify(i.name).replace(/-/g, '').includes(k.replace(/-/g, ''))) && (!zone || i.zone === zone))
    .sort((a, b) => (sort === 'name' ? a.name.localeCompare(b.name) : b[sort] - a[sort]))
  return (
    <div className="directory">
      <div className="controls">
        <label className="grow"><span>Search</span><input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder={`Search ${what}`} /></label>
        {zones && <label><span>Zone</span><select value={zone} onChange={e => setZone(e.target.value)}><option value="">All zones</option>{zones.map(z => <option key={z}>{z}</option>)}</select></label>}
        <label><span>Sort by</span><select value={sort} onChange={e => setSort(e.target.value as Sort)}><option value="name">Name</option><option value="latest">Most in {month}</option><option value="total">Most in {year}</option></select></label>
        {views && <div className="toggle" role="group" aria-label="View"><button type="button" aria-pressed={!table} onClick={() => setTable(false)}>Cards</button><button type="button" aria-pressed={table} onClick={() => setTable(true)}>Table</button></div>}
      </div>
      <p className="muted small" role="status">{shown.length} of {items.length} {what}</p>
      {!shown.length ? <p className="card">Nothing matches. <button type="button" className="text" onClick={() => { setQ(''); setZone('') }}>Clear the filters</button></p>
        : table ? <div className="scroll"><table><thead><tr><th scope="col">Name</th>{zones && <th scope="col" className="wide">Zone</th>}<th scope="col">{month}</th><th scope="col">{totalName}</th></tr></thead>
          <tbody>{shown.map(i => <tr key={i.href}><th scope="row"><Link href={i.href} prefetch={false}>{i.name}</Link></th>{zones && <td className="wide">{i.zone}</td>}<td>{nairaShort(i.latest)}</td><td><b>{nairaShort(i.total)}</b></td></tr>)}</tbody></table></div>
        : <div className="grid places">{shown.map(i => <Link key={i.href} className="card place" href={i.href} prefetch={false}><b>{i.name}</b><span className="figure">{nairaShort(i.latest)}</span><span className="muted small">{nairaShort(i.total)} in {year}</span><span className="muted small">{i.zone}, {i.councils} {i.name === 'FCT Abuja' ? 'area councils' : 'local governments'}</span></Link>)}</div>}
    </div>
  )
}
