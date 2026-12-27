// Add a name only after checking it against a recent source. Everyone else shows
// "Not yet confirmed". The key is the state slug, or state/council.
export type Person = { role: string; name: string; checked: string; url?: string; source?: string }

export const people: Record<string, Person[]> = {
  federal: [
    { role: 'President', name: 'Bola Ahmed Tinubu', checked: '27 December 2026', source: 'State House', url: 'https://statehouse.gov.ng' },
    { role: 'Vice President', name: 'Kashim Shettima', checked: '27 December 2026', source: 'State House', url: 'https://statehouse.gov.ng' },
  ],
  ogun: [
    { role: 'Governor', name: 'Dapo Abiodun', checked: '27 December 2026', source: 'Radio Nigeria', url: 'https://radionigeriaibadan.gov.ng/tag/dapo-abiodun' },
    { role: 'Deputy Governor', name: 'Noimot Salako-Oyedele', checked: '27 December 2026', source: 'State House', url: 'https://statehouse.gov.ng/?p=61571' },
  ],
  'ogun/ado-odo-ota': [
    { role: 'Chairman', name: 'Wasiu Adewale Lawal', checked: '27 December 2026', source: 'Ogun Today',
      url: 'https://oguntoday.com.ng/ado-odo-ota-chairman-olota-security-chiefs-urge-journalists-to-uphold-professionalism/' },
  ],
}
