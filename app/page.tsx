import Link from 'next/link'
import Quiz from './Quiz'
import Search from './Search'
import { Credit, Picture } from './parts'
import { findState, latest, naira, newest } from '@/lib/data'
import { photos } from '@/lib/photos'

const SHARES = [
  ['₦39', 'Federal Government', 'Army and police, federal highways, passports, federal universities and teaching hospitals.', '₦747 billion in December 2025. Led by the President.'],
  ['₦31', 'State governments', 'State roads, general hospitals, secondary schools and state universities.', '₦602 billion. Led by 36 governors.'],
  ['₦23', 'Local governments', 'Refuse, street drains, local roads, markets and motor parks, and a part in primary schools and health centres.', '₦445 billion. Led by chairmen.'],
  ['₦7', 'Oil-producing states, extra', 'By law, at least 13% of oil and mineral revenue goes back to the states it came from.', '₦134 billion. Paid to their governors.'],
]

export default function Home() {
  return (
    <>
      <section className="hero"><img src="/photos/gate.jpg" alt="Abuja City Gate with the coat of arms and the words You are welcome" />
        <div className="w"><h1>How much did your local government get?</h1><p>Every month, public money is shared to all 774 local governments in Nigeria. Check yours.</p>
          <Search />
          <div className="try"><Link href="/state/ogun/ado-odo-ota">Ado-Odo/Ota</Link><Link href="/state/lagos/surulere">Surulere</Link><Link href="/state/kano/dala">Dala</Link><Link href="/states">All states</Link></div>
          <small><Credit p={photos.gate} /></small></div></section>

      <section className="band"><div className="w pres"><p className="soft">President of Nigeria</p><h2>Bola Ahmed Tinubu</h2>
        <p>He leads the Federal Government, which gets the largest share. In December 2025 that was <b>₦747 billion</b>, before deductions. The Vice President is Kashim Shettima.</p>
        <Link className="go" href="/federal">See the federal page</Link></div></section>

      <section><div className="w"><h2>Out of every ₦100 shared, who gets what?</h2>
        <div className="who100">{SHARES.map(([n, who, what, how]) => <div key={n}><p className="big">{n}</p><h3>{who}</h3><p>{what}</p><small>{how}</small></div>)}</div>
        <p style={{ marginTop: 12 }}><small>From the ₦1.93 trillion shared to governments in December 2025, before deductions. The federal share includes Abuja (FCT). Collection costs and savings are not counted.</small></p></div></section>

      <section className="band" style={{ paddingBottom: 0 }}><div className="w"><h2>Start with a state</h2><div className="pics">
        {['lagos', 'ogun', 'fct-abuja'].map(slug => { const s = findState(slug)!; return (
          <Link key={slug} href={`/state/${slug}`}><img src={`/photos/${photos[slug].file}.jpg`} alt={photos[slug].caption} loading="lazy" /><b>{s.name}</b>{naira(newest(s.amounts))} in {latest}</Link>
        ) })}</div><Link className="go" href="/states">See all states</Link></div></section>

      <Picture id="market" className="wide" />
      <section className="band"><div className="w"><h2>Who should fix it?</h2><p className="soft" style={{ marginTop: 6 }}>Five everyday problems. Do you know who to ask?</p><Quiz /></div></section>
    </>
  )
}
