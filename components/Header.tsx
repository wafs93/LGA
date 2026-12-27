'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import GlobalSearch from './GlobalSearch'

const LINKS = [['/', 'Home'], ['/states', 'States'], ['/federal', 'Federal Government'], ['/about', 'About']]

export default function Header() {
  const path = usePathname()
  const [menu, setMenu] = useState(false)
  const [search, setSearch] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => { setMenu(false); setSearch(false) }, [path])
  useEffect(() => { const d = dialog.current; if (search && d && !d.open) { d.showModal(); d.querySelector('input')?.focus() } if (!search && d?.open) d.close() }, [search])
  const here = (href: string) => (href === '/' ? path === '/' : path === href || (href === '/states' && path.startsWith('/state/')))
  return (
    <header className="header">
      <div className="wrap">
        <Link className="wordmark" href="/">Naija<span>Track</span></Link>
        <nav aria-label="Main" id="menu" className={menu ? 'open' : ''} onKeyDown={e => { if (e.key === 'Escape') setMenu(false) }}>
          {LINKS.map(([href, name]) => <Link key={href} href={href} aria-current={here(href) ? 'page' : undefined} onClick={() => setMenu(false)}>{name}</Link>)}
        </nav>
        <button className="icon" type="button" onClick={() => setSearch(true)}><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" /><path d="m13 13 4.5 4.5" /></svg><span>Search</span></button>
        <button className="icon burger" type="button" aria-expanded={menu} aria-controls="menu" aria-label={menu ? 'Close menu' : 'Open menu'} onClick={() => setMenu(!menu)}><svg viewBox="0 0 20 20" aria-hidden="true">{menu ? <path d="m4 4 12 12M16 4 4 16" /> : <path d="M2 5h16M2 10h16M2 15h16" />}</svg></button>
      </div>
      <dialog ref={dialog} aria-label="Search" onClose={() => setSearch(false)} onClick={e => { if (e.target === dialog.current) setSearch(false) }}>
        {search && <div><div className="bar"><b>Find a place</b><button type="button" className="text" onClick={() => setSearch(false)}>Close</button></div><GlobalSearch onGo={() => setSearch(false)} /></div>}
      </dialog>
    </header>
  )
}
