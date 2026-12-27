import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'About the figures' }
export default function About() {
  return <section className="band"><div className="w text"><h1>About the figures</h1>
    <p>Every amount comes from the monthly reports of the Accountant General of the Federation. We add up each report and compare it with its own printed total before showing it.</p>
    <p>The month shown is when the money was shared. It was collected a month earlier. State and local government amounts are after deductions.</p>
    <p>Names of states and councils follow the official reports. Officials are shown only after we check them against a recent source.</p>
    <p>Spending is shown only when a government or a named source has published it. These figures cannot show what one month&apos;s allocation paid for.</p></div></section>
}
