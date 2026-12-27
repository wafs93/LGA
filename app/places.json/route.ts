import { NextResponse } from 'next/server'
import { states } from '@/lib/data'
export const dynamic = 'force-static'
export function GET() {
  return NextResponse.json(states.flatMap(s => [
    [s.name, s.slug === 'fct-abuja' ? 'Capital territory' : 'State', `/state/${s.slug}`],
    ...s.lgas.map(l => [l.name, s.name, `/state/${s.slug}/${l.slug}`]),
  ]))
}
