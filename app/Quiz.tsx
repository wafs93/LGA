'use client'
import { useState } from 'react'

const O = ['Federal Government', 'State government', 'Local government']
const Q: [string, number, string][] = [
  ['Refuse is piling up at the market.', 2, 'Refuse collection and markets are local government work. Ask your chairman.'],
  ['The general hospital has no doctor.', 1, 'General hospitals are run by the state. Ask your governor.'],
  ['My passport is taking months.', 0, 'Passports are issued by the Nigeria Immigration Service, a federal agency.'],
  ['The drain on my street is blocked.', 2, 'Local drains belong to the local government. Some states also run drainage agencies.'],
  ['There are not enough police in town.', 0, 'The Nigeria Police Force is controlled by the Federal Government.'],
]

export default function Quiz() {
  const [i, setI] = useState(0)
  const [pick, setPick] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  if (i === Q.length) return (
    <div id="quiz"><p className="ask">You got {score} out of {Q.length}.</p><p style={{ marginTop: 8 }}>Now find your local government and see what it received.</p>
      <button id="next" onClick={() => { setI(0); setPick(null); setScore(0) }}>Try again</button></div>
  )
  const [ask, right, why] = Q[i]
  return (
    <div id="quiz">
      <small>Question {i + 1} of {Q.length}</small><p className="ask">{ask}</p>
      <div className="opts">{O.map((o, x) => (
        <button key={o} disabled={pick !== null} className={pick === null ? '' : x === right ? 'yes' : x === pick ? 'no' : ''}
          onClick={() => { setPick(x); if (x === right) setScore(score + 1) }}>{o}</button>
      ))}</div>
      <div aria-live="polite">{pick !== null && <><p>{pick === right ? 'Correct.' : 'Not quite.'} {why}</p>
        <button id="next" onClick={() => { setI(i + 1); setPick(null) }}>{i + 1 < Q.length ? 'Next question' : 'See my score'}</button></>}</div>
    </div>
  )
}
