'use client'
import { useId, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { slugify } from '@/lib/site'

type Place = [name: string, where: string, href: string]
let saved: Place[] | null = null

export default function GlobalSearch({ onGo }: { onGo?: () => void }) {
  const [places, setPlaces] = useState<Place[] | null>(saved)
  const [q, setQ] = useState('')
  const [at, setAt] = useState(0)
  const [failed, setFailed] = useState(false)
  const loading = useRef(false)
  const router = useRouter()
  const id = useId()

  const load = () => {
    if (places || loading.current) return
    loading.current = true
    setFailed(false)
    fetch('/places.json').then(r => (r.ok ? r.json() : Promise.reject())).then((list: Place[]) => { saved = list; setPlaces(list) })
      .catch(() => setFailed(true)).finally(() => { loading.current = false })
  }
  const k = slugify(q)
  const found = k && places ? places.filter(p => (slugify(`${p[0]} ${p[1]}`).includes(k) || slugify(p[0]).replace(/-/g, '').includes(k.replace(/-/g, ''))))
    .sort((a, b) => Number(slugify(b[0]).startsWith(k)) - Number(slugify(a[0]).startsWith(k))).slice(0, 7) : []
  const open = Boolean(k && (places || failed))
  const go = (href: string) => { setQ(''); onGo?.(); router.push(href) }

  return (
    <div className="search">
      <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" /><path d="m13 13 4.5 4.5" /></svg>
      <input type="search" autoComplete="off" placeholder="Local government or state" role="combobox" aria-label="Find your local government or state"
        aria-expanded={open} aria-controls={`${id}-list`} aria-autocomplete="list" aria-activedescendant={open && found.length ? `${id}-${at}` : undefined}
        value={q} onFocus={load} onChange={e => { load(); setQ(e.target.value); setAt(0) }}
        onKeyDown={e => {
          if (e.key === 'ArrowDown' && found.length) { e.preventDefault(); setAt((at + 1) % found.length) }
          if (e.key === 'ArrowUp' && found.length) { e.preventDefault(); setAt((at - 1 + found.length) % found.length) }
          if (e.key === 'Enter' && found[at]) { e.preventDefault(); go(found[at][2]) }
          if (e.key === 'Escape' && q) { e.preventDefault(); e.stopPropagation(); setQ('') }
        }} />
      <ul id={`${id}-list`} role="listbox" aria-label="Places" hidden={!open || !found.length}>
        {found.map((p, i) => <li key={p[0] + p[2]} id={`${id}-${i}`} role="option" aria-selected={i === at} onMouseEnter={() => setAt(i)} onMouseDown={e => { e.preventDefault(); go(p[2]) }}>{p[0]}<span>{p[1]}</span></li>)}
      </ul>
      {open && !found.length && <p className="empty" role="status">{failed ? 'Search did not load. ' : `Nothing found for “${q.trim()}”. Check the spelling, or try your state. `}<a href="/states">See all states</a></p>}
    </div>
  )
}
