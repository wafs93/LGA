export type Photo = { file: string; caption: string; by: string; page: string }
const C = 'https://commons.wikimedia.org/wiki/File:'
// All from Wikimedia Commons, CC BY-SA 4.0. The credit must stay on the page.
export const photos: Record<string, Photo> = {
  gate: { file: 'gate', caption: 'Abuja City Gate, July 2026', by: 'Jummy001', page: C + 'Abuja_City_Gate_02.jpg' },
  market: { file: 'market', caption: 'Idumota Market, Lagos', by: 'Sir Demo', page: C + 'IThe_biggest_market_in_West_Africa,_dumota_Market,_Lagos.jpg' },
  federal: { file: 'assembly', caption: 'National Assembly, Abuja', by: 'Kabusa16', page: C + 'National_Assembly_Building,_Abuja,_Nigeria.jpg' },
  ogun: { file: 'abeokuta', caption: 'Abeokuta, seen from Olumo Rock', by: 'S.aderogba', page: C + 'View-of-the-city-from-olumo-rock.jpg' },
  lagos: { file: 'lagos', caption: 'Lekki-Ikoyi Link Bridge, Lagos', by: 'Ayorinde Ogundele', page: C + 'Lekki-ikoyi_link_bridge.jpg' },
  'fct-abuja': { file: 'abuja', caption: 'Abuja City Gate, July 2026', by: 'Mr Trinity001', page: C + 'Abuja_City_Gate,_afar.jpg' },
}
