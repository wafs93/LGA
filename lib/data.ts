import fs from 'fs'
import path from 'path'

// Every figure comes from data/faac, which scripts/faac_reader.py builds from the
// official reports. Only months that match the report's own totals are shown.
const YEAR = '2025'
const DIR = path.join(process.cwd(), 'data', 'faac')
const checks = JSON.parse(fs.readFileSync(path.join(DIR, 'checks.json'), 'utf8'))
const months = Object.keys(checks)
  .filter(k => k.startsWith(YEAR) && checks[k].states_ok && checks[k].lgas_ok)
  .sort()
const reports = months.map(m => JSON.parse(fs.readFileSync(path.join(DIR, `${m}.json`), 'utf8')))

const NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
export const year = YEAR
export const monthNames = months.map(m => NAMES[Number(m.slice(5)) - 1])
export const latest = `${monthNames[monthNames.length - 1]} ${YEAR}`
export const previous = monthNames[monthNames.length - 2]

export type Lga = { name: string; slug: string; amounts: number[] }
export type State = { name: string; title: string; slug: string; amounts: number[]; lgas: Lga[] }

const title = (s: string) => s.trim().replace(/\s*([/-])\s*/g, '$1').replace(/[A-Za-z]+(?:'[A-Za-z]+)?/g, w => w[0].toUpperCase() + w.slice(1).toLowerCase())
export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const last = reports[reports.length - 1]

export const states: State[] = Object.keys(last.states).sort().map(key => {
  const name = key === 'FCT ABUJA' ? 'FCT Abuja' : title(key)
  return {
    name, title: key === 'FCT ABUJA' ? name : `${name} State`, slug: slugify(name),
    amounts: reports.map(r => Number(r.states[key].total_net)),
    // The reports list councils in the same order every month.
    lgas: last.lgas[key].map((l: { name: string }, i: number) => ({
      name: title(l.name), slug: slugify(title(l.name)),
      amounts: reports.map(r => Number(r.lgas[key][i].total)),
    })).sort((a: Lga, b: Lga) => a.name.localeCompare(b.name)),
  }
})

export const findState = (slug: string) => states.find(s => s.slug === slug)
export const naira = (n: number) => n >= 1e9 ? `₦${(n / 1e9).toFixed(2)} billion` : `₦${(n / 1e6).toFixed(1)} million`
export const short = (n: number) => n >= 1e9 ? `₦${(n / 1e9).toFixed(1)}bn` : `₦${Math.round(n / 1e6)}m`
export const newest = (a: number[]) => a[a.length - 1]
export function change(a: number[]) {
  const c = (a[a.length - 1] / a[a.length - 2] - 1) * 100
  return `Received in ${latest}, ${c < 0 ? 'down' : 'up'} ${Math.abs(c).toFixed(0)}% from ${previous}`
}
