'use client'
import { useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

type Place = [name: string, where: string, href: string]
const plain = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export default function Search() {
  const [places, setPlaces] = useState<Place[] | null>(null)
  const [q, setQ] = useState('')
  const [failed, setFailed] = useState(false)
  const loading = useRef(false)
  const router = useRouter()
  const load = () => {
    if (places || loading.current) return
    loading.current = true
    setFailed(false)
    fetch('/places.json').then(r => r.ok ? r.json() : Promise.reject()).then(setPlaces)
      .catch(() => setFailed(true)).finally(() => { loading.current = false })
  }
  const k = plain(q)
  const found = k && places ? places.filter(p => plain(`${p[0]} ${p[1]}`).includes(k))
    .sort((a, b) => Number(plain(b[0]).startsWith(k)) - Number(plain(a[0]).startsWith(k))).slice(0, 6) : []
  return (
    <div className="find">
      <input id="q" type="search" autoComplete="off" placeholder="Local government or state" aria-label="Find your local government or state"
        value={q} onFocus={load} onChange={e => { load(); setQ(e.target.value) }}
        onKeyDown={e => { if (e.key === 'Enter' && found[0]) router.push(found[0][2]); if (e.key === 'Escape') setQ('') }} />
      {k && (places || failed) && <ul>
        {found.map(p => <li key={p[2]}><Link href={p[2]}>{p[0]}<span>{p[1]}</span></Link></li>)}
        {!found.length && <li><Link href="/states">{failed ? 'Search did not load.' : 'No match.'} See all states</Link></li>}
      </ul>}
    </div>
  )
}
