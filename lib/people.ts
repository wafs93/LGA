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
  'abia': [
    { role: 'Governor', name: 'Alex Otti', checked: '27 December 2026', source: 'Current Affairs Nigeria', url: 'https://currentaffairs.ng/state/' },
  ],
  'adamawa': [
    { role: 'Governor', name: 'Ahmadu Umaru Fintiri', checked: '27 December 2026', source: 'Current Affairs Nigeria', url: 'https://currentaffairs.ng/state/' },
  ],
  'akwa-ibom': [
    { role: 'Governor', name: 'Umo Eno', checked: '27 December 2026', source: 'Current Affairs Nigeria', url: 'https://currentaffairs.ng/state/' },
  ],
  'anambra': [
    { role: 'Governor', name: 'Charles Soludo', checked: '27 December 2026', source: 'Current Affairs Nigeria', url: 'https://currentaffairs.ng/state/' },
  ],
  'bauchi': [
    { role: 'Governor', name: 'Bala Mohammed', checked: '27 December 2026', source: 'Current Affairs Nigeria', url: 'https://currentaffairs.ng/state/' },
  ],
  'bayelsa': [
    { role: 'Governor', name: 'Douye Diri', checked: '27 December 2026', source: 'Current Affairs Nigeria', url: 'https://currentaffairs.ng/state/' },
    { role: 'Deputy Governor', name: 'Peter Akpe', checked: '27 December 2026', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Deputy_governor_of_Bayelsa_State' },
  ],
  'benue': [
    { role: 'Governor', name: 'Hyacinth Alia', checked: '27 December 2026', source: 'Current Affairs Nigeria', url: 'https://currentaffairs.ng/state/' },
  ],
  'borno': [
    { role: 'Governor', name: 'Babagana Zulum', checked: '27 December 2026', source: 'Current Affairs Nigeria', url: 'https://currentaffairs.ng/state/' },
  ],
  'cross-river': [
    { role: 'Governor', name: 'Bassey Otu', checked: '27 December 2026', source: 'Current Affairs Nigeria', url: 'https://currentaffairs.ng/state/' },
  ],
  'delta': [
    { role: 'Governor', name: 'Sheriff Oborevwori', checked: '27 December 2026', source: 'Current Affairs Nigeria', url: 'https://currentaffairs.ng/state/' },
  ],
  'ebonyi': [
    { role: 'Governor', name: 'Francis Nwifuru', checked: '27 December 2026', source: 'Current Affairs Nigeria', url: 'https://currentaffairs.ng/state/' },
  ],
  'edo': [
    { role: 'Governor', name: 'Monday Okpebholo', checked: '27 December 2026', source: 'Current Affairs Nigeria', url: 'https://currentaffairs.ng/state/' },
  ],
  'ekiti': [
    { role: 'Governor', name: 'Biodun Oyebanji', checked: '27 December 2026', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Biodun_Oyebanji' },
    { role: 'Deputy Governor', name: 'Monisade Afuye', checked: '27 December 2026', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Monisade_Afuye' },
  ],
  'enugu': [
    { role: 'Governor', name: 'Peter Mbah', checked: '27 December 2026', source: 'Current Affairs Nigeria', url: 'https://currentaffairs.ng/state/' },
  ],
  'gombe': [
    { role: 'Governor', name: 'Muhammad Inuwa Yahaya', checked: '27 December 2026', source: 'Current Affairs Nigeria', url: 'https://currentaffairs.ng/state/' },
  ],
  'imo': [
    { role: 'Governor', name: 'Hope Uzodimma', checked: '27 December 2026', source: 'Current Affairs Nigeria', url: 'https://currentaffairs.ng/state/' },
  ],
  'jigawa': [
    { role: 'Governor', name: 'Umar Namadi', checked: '27 December 2026', source: 'Current Affairs Nigeria', url: 'https://currentaffairs.ng/state/' },
  ],
  'kaduna': [
    { role: 'Governor', name: 'Uba Sani', checked: '27 December 2026', source: 'Current Affairs Nigeria', url: 'https://currentaffairs.ng/state/' },
  ],
  'kano': [
    { role: 'Governor', name: 'Abba Kabir Yusuf', checked: '27 December 2026', source: 'Current Affairs Nigeria', url: 'https://currentaffairs.ng/state/' },
    { role: 'Deputy Governor', name: 'Murtala Sule Garo', checked: '27 December 2026', source: 'Leadership', url: 'https://leadership.ng/murtala-garo-sworn-in-as-new-kano-deputy-governor/' },
  ],
  'katsina': [
    { role: 'Governor', name: 'Dikko Umaru Radda', checked: '27 December 2026', source: 'Current Affairs Nigeria', url: 'https://currentaffairs.ng/state/' },
  ],
  'kebbi': [
    { role: 'Governor', name: 'Nasir Idris', checked: '27 December 2026', source: 'Current Affairs Nigeria', url: 'https://currentaffairs.ng/state/' },
  ],
  'kogi': [
    { role: 'Governor', name: 'Ahmed Usman Ododo', checked: '27 December 2026', source: 'Current Affairs Nigeria', url: 'https://currentaffairs.ng/state/' },
  ],
  'kwara': [
    { role: 'Governor', name: 'AbdulRahman AbdulRazaq', checked: '27 December 2026', source: 'Current Affairs Nigeria', url: 'https://currentaffairs.ng/state/' },
  ],
  'lagos': [
    { role: 'Governor', name: 'Babajide Sanwo-Olu', checked: '27 December 2026', source: 'Current Affairs Nigeria', url: 'https://currentaffairs.ng/state/' },
  ],
  'nasarawa': [
    { role: 'Governor', name: 'Abdullahi Sule', checked: '27 December 2026', source: 'Current Affairs Nigeria', url: 'https://currentaffairs.ng/state/' },
    { role: 'Deputy Governor', name: 'Emmanuel Akabe', checked: '27 December 2026', source: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Emmanuel_Akabe' },
  ],
  'niger': [
    { role: 'Governor', name: 'Mohammed Umar Bago', checked: '27 December 2026', source: 'Current Affairs Nigeria', url: 'https://currentaffairs.ng/state/' },
  ],
  'ondo': [
    { role: 'Governor', name: 'Lucky Aiyedatiwa', checked: '27 December 2026', source: 'Current Affairs Nigeria', url: 'https://currentaffairs.ng/state/' },
  ],
  'osun': [
    { role: 'Governor', name: 'Ademola Adeleke', checked: '27 December 2026', source: 'Channels Television', url: 'https://www.channelstv.com/2026/11/27/adeleke-sworn-in-for-second-term-as-osun-governor-photos/' },
    { role: 'Deputy Governor', name: 'Kola Adewusi', checked: '27 December 2026', source: 'Channels Television', url: 'https://www.channelstv.com/2026/11/27/adeleke-sworn-in-for-second-term-as-osun-governor-photos/' },
  ],
  'oyo': [
    { role: 'Governor', name: 'Seyi Makinde', checked: '27 December 2026', source: 'Current Affairs Nigeria', url: 'https://currentaffairs.ng/state/' },
  ],
  'plateau': [
    { role: 'Governor', name: 'Caleb Mutfwang', checked: '27 December 2026', source: 'Current Affairs Nigeria', url: 'https://currentaffairs.ng/state/' },
  ],
  'rivers': [
    { role: 'Governor', name: 'Siminalayi Fubara', checked: '27 December 2026', source: 'The Guardian', url: 'https://guardian.ng/news/fubara-threatens-to-withdraw-traditional-rulers-recognition-over-abuse-of-power/' },
  ],
  'sokoto': [
    { role: 'Governor', name: 'Ahmad Aliyu', checked: '27 December 2026', source: 'Current Affairs Nigeria', url: 'https://currentaffairs.ng/state/' },
  ],
  'taraba': [
    { role: 'Governor', name: 'Agbu Kefas', checked: '27 December 2026', source: 'Current Affairs Nigeria', url: 'https://currentaffairs.ng/state/' },
  ],
  'yobe': [
    { role: 'Governor', name: 'Mai Mala Buni', checked: '27 December 2026', source: 'Current Affairs Nigeria', url: 'https://currentaffairs.ng/state/' },
  ],
  'zamfara': [
    { role: 'Governor', name: 'Dauda Lawal', checked: '27 December 2026', source: 'Current Affairs Nigeria', url: 'https://currentaffairs.ng/state/' },
  ],
  'ogun/ado-odo-ota': [
    { role: 'Chairman', name: 'Wasiu Adewale Lawal', checked: '27 December 2026', source: 'Ogun Today',
      url: 'https://oguntoday.com.ng/ado-odo-ota-chairman-olota-security-chiefs-urge-journalists-to-uphold-professionalism/' },
  ],
}
