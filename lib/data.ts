import fs from 'fs'
import path from 'path'
import { slugify } from './site'
import { zoneOf } from './zones'

// Every figure comes from data/faac, which scripts/faac_reader.py builds from the
// official reports. A part of a month is used only if its own checks passed.
// The site always shows the newest year that has a checked month.

const DIR = path.join(process.cwd(), 'data')
const read = (...p: string[]) => JSON.parse(fs.readFileSync(path.join(DIR, ...p), 'utf8'))

type Check = { national_ok: boolean; states_ok: boolean; lgas_ok: boolean }
type Row = { [field: string]: string | null | undefined }
type LgaRow = Row & { unsure?: any }
type Tiers = Record<'federal' | 'states' | 'councils' | 'derivation' | 'total', string>
type Federal = Record<'crf' | 'ecology' | 'stabilization' | 'natural_resources' | 'fct' | 'total', string>
type Report = { url: string | null; national: { shared: Tiers; federal_net: Federal }; states: Record<string, Row>; lgas: Record<string, LgaRow[]> }

const checks: Record<string, Check> = read('faac', 'checks.json')
const councils: Record<string, { name: string; slug: string }[]> = read('councils.json')
const keys = Object.keys(checks).sort()
const reports: Record<string, Report> = Object.fromEntries(keys.map(k => [k, read('faac', `${k}.json`)]))

const newestWith = (part: keyof Check) => {
  const found = keys.filter(k => checks[k][part])
  if (!found.length) throw new Error(`No checked month for ${part}`)
  return found[found.length - 1]
}

// ---- reporting periods

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
export const monthOf = (key: string) => MONTHS[Number(key.slice(5)) - 1]
export const period = (key: string) => `${monthOf(key)} ${key.slice(0, 4)}`

export const latest = { national: newestWith('national_ok'), states: newestWith('states_ok'), lgas: newestWith('lgas_ok') }

/** One value a month. null means that month's report is missing or failed its checks. */
export type Point = { key: string; value: number | null; last: number | null }
export type Series = { year: string; points: Point[] }

function series(part: keyof Check, newest: string, pick: (r: Report) => number | null): Series {
  const year = newest.slice(0, 4)
  const at = (key: string) => (checks[key]?.[part] ? pick(reports[key]) : null)
  return {
    year,
    points: Array.from({ length: Number(newest.slice(5)) }, (_, i) => {
      const month = String(i + 1).padStart(2, '0')
      return { key: `${year}-${month}`, value: at(`${year}-${month}`), last: at(`${Number(year) - 1}-${month}`) }
    }),
  }
}

// ---- calculations

export const newest = (s: Series) => s.points[s.points.length - 1].value ?? 0
export const total = (s: Series) => s.points.reduce((sum, p) => sum + (p.value ?? 0), 0)
export const monthsCovered = (s: Series) => s.points.filter(p => p.value !== null).length

/** "January to August 2026", or how many months are in when some are missing. */
export function span(s: Series) {
  const have = s.points.filter(p => p.value !== null)
  if (have.length < s.points.length) return `${have.length} checked months of ${s.year}`
  return have.length === 1 ? period(have[0].key) : `${monthOf(have[0].key)} to ${monthOf(have[have.length - 1].key)} ${s.year}`
}

/** "2026 so far", or "All of 2025" once December is in. */
export const yearLabel = (s: Series) => (monthsCovered(s) === 12 ? `All of ${s.year}` : `${s.year} so far`)

const change = (now: number | null, before: number | null) => (now === null || !before ? null : (now / before - 1) * 100)

/** Change from the month before. In January that is December of last year. null if it is not known. */
export function monthChanges(s: Series, december: number | null = null) {
  return s.points.map((p, i) => change(p.value, i ? s.points[i - 1].value : december))
}
/** The same months of last year. null unless every one of them is known. */
export function yearChange(s: Series) {
  const both = s.points.every(p => p.value !== null && p.last !== null)
  return both ? change(total(s), s.points.reduce((sum, p) => sum + p.last!, 0)) : null
}
export const rank = <T,>(list: T[], value: (x: T) => number, count = list.length) => [...list].sort((a, b) => value(b) - value(a)).slice(0, count)

function build(part: keyof Check, newestKey: string, pick: (r: Report) => number | null) {
  const s = series(part, newestKey, pick)
  const dec = `${Number(s.year) - 1}-12`
  const changes = monthChanges(s, checks[dec]?.[part] ? pick(reports[dec]) : null)
  return { series: s, changes, latest: newest(s), change: changes[changes.length - 1], total: total(s), yearChange: yearChange(s) }
}
export type Money = ReturnType<typeof build>

// ---- places. Amounts are after deductions unless the name says gross.

/** unsure: the report seems to have put this council's money on another council's line. */
export type Lga = { name: string; slug: string; money: Money; unsure: boolean }
export type State = { name: string; title: string; slug: string; zone: string; net: Money; gross: Money; lgas: Lga[] }

const num = (v: string | null | undefined) => (v === null || v === undefined ? null : Number(v))
const caps = (s: string) => s.toLowerCase().replace(/\b[a-z]/g, c => c.toUpperCase())

const lgaKeys = keys.filter(k => k.startsWith(latest.lgas.slice(0, 4)) && checks[k].lgas_ok)

/** Names people use, where the report has an old or misspelt one. Links do not change. */
const COMMON: Record<string, string> = {
  'ogun/egbado-north': 'Yewa North (Egbado North)', 'ogun/egbado-south': 'Yewa South (Egbado South)',
  'ogun/shagamu': 'Sagamu', 'ogun/odedah': 'Odeda', 'lagos/amowo-odofin': 'Amuwo-Odofin',
  'oyo/ifeloju': 'Ibarapa East (Ifeloju)', 'oyo/ifedapo': 'Surulere (Ifedapo)', 'oyo/ori-ire': 'Oriire', 'oyo/orelope': 'Oorelope',
  'oyo/ogbomosho-north': 'Ogbomoso North', 'oyo/ogbomosho-south': 'Ogbomoso South',
  'rivers/ahoada': 'Ahoada East', 'rivers/akukutoru': 'Akuku-Toru', 'rivers/asaritoru': 'Asari-Toru', 'rivers/gonaka': 'Gokana',
  'rivers/obua-odual': 'Abua/Odual', 'rivers/omumma': 'Omuma', 'fct-abuja/abuja-municipal': 'Abuja Municipal (AMAC)',
  'edo/orhionwon': 'Orhionmwon', 'edo/uhunmwode': 'Uhunmwonde', 'katsina/maiadua': 'Mai’Adua', 'katsina/dutsinma': 'Dutsin-Ma',
}

export const states: State[] = Object.keys(councils).sort().map(key => {
  const name = key === 'FCT ABUJA' ? 'FCT Abuja' : caps(key)
  const slug = slugify(name)
  return {
    name, slug, title: key === 'FCT ABUJA' ? name : `${name} State`, zone: zoneOf(slug),
    net: build('states_ok', latest.states, r => num(r.states[key]?.total_net)),
    gross: build('states_ok', latest.states, r => num(r.states[key]?.total_gross)),
    lgas: councils[key].map(c => ({
      ...c, name: COMMON[`${slug}/${c.slug}`] ?? c.name, unsure: lgaKeys.some(k => reports[k].lgas[key]?.some(l => l.slug === c.slug && l.unsure)), money: build('lgas_ok', latest.lgas, r => num(r.lgas[key]?.find(l => l.slug === c.slug)?.total)),
    })).sort((a, b) => a.name.localeCompare(b.name)),
  }
})

export const findState = (slug: string) => states.find(s => s.slug === slug)
export const allLgas = states.flatMap(s => s.lgas.map(l => ({ ...l, state: s })))

// ---- national. Amounts are gross: what was shared before deductions.

type Tier = 'federal' | 'states' | 'councils' | 'derivation'
const TIERS: Tier[] = ['federal', 'states', 'councils', 'derivation']
const tier = (t: Tier) => build('national_ok', latest.national, r => num(r.national.shared[t]))
export const national = {
  federal: tier('federal'), states: tier('states'), councils: tier('councils'), derivation: tier('derivation'),
  all: build('national_ok', latest.national, r => TIERS.reduce((sum, t) => sum + Number(r.national.shared[t]), 0)),
}

/** How ₦100 divides between the four, in whole naira that always add up to 100. */
export const outOf100 = (() => {
  const exact = TIERS.map(t => ({ t, x: (national[t].latest / national.all.latest) * 100 }))
  const floor = exact.map(e => ({ ...e, n: Math.floor(e.x) }))
  let left = 100 - floor.reduce((sum, e) => sum + e.n, 0)
  for (const e of [...floor].sort((a, b) => (b.x - b.n) - (a.x - a.n))) if (left-- > 0) e.n += 1
  return Object.fromEntries(floor.map(e => [e.t, e.n])) as Record<Tier, number>
})()

/** The federal share after deductions, split the way the report splits it (Table II). */
export const federalSplit = (() => {
  const f = reports[latest.national].national.federal_net
  return { parts: (['crf', 'natural_resources', 'fct', 'ecology', 'stabilization'] as const).map(k => ({ key: k, amount: Number(f[k]) })), total: Number(f.total) }
})()

export const reportUrl = (key: string) => reports[key]?.url || null

/** Some months the report lists Abuja's VAT with the states instead of the federal share. */
export const abujaNote = Number(reports[latest.national].national.federal_net.fct) + 1e9 < Number(reports[latest.national].states['FCT ABUJA']?.total_net ?? 0)
  ? 'Abuja (FCT) is in the federal share, except its VAT, which the report lists with the states.' : 'The federal share includes Abuja (FCT).'
