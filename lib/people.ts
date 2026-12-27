// Add a name only after checking it against a recent source. Everyone else shows
// "Not yet confirmed". The key is the state slug, or state/council.
export type Person = { role: string; name: string; note?: string; url?: string; source?: string }

export const people: Record<string, Person[]> = {
  federal: [
    { role: 'President', name: 'Bola Ahmed Tinubu' },
    { role: 'Vice President', name: 'Kashim Shettima', note: 'Checked 27 December 2026' },
  ],
  ogun: [
    { role: 'Governor', name: 'Dapo Abiodun' },
    { role: 'Deputy Governor', name: 'Noimot Salako-Oyedele', note: 'Checked 27 December 2026' },
  ],
  'ogun/ado-odo-ota': [
    { role: 'Chairman', name: 'Wasiu Adewale Lawal', note: 'Checked 27 December 2026', source: 'Ogun Today',
      url: 'https://oguntoday.com.ng/ado-odo-ota-chairman-olota-security-chiefs-urge-journalists-to-uphold-professionalism/' },
  ],
}
