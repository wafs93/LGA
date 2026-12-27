// Nigeria's six geopolitical zones. The key is the state's page address.
const ZONES: Record<string, string[]> = {
  'North Central': ['benue', 'fct-abuja', 'kogi', 'kwara', 'nasarawa', 'niger', 'plateau'],
  'North East': ['adamawa', 'bauchi', 'borno', 'gombe', 'taraba', 'yobe'],
  'North West': ['jigawa', 'kaduna', 'kano', 'katsina', 'kebbi', 'sokoto', 'zamfara'],
  'South East': ['abia', 'anambra', 'ebonyi', 'enugu', 'imo'],
  'South South': ['akwa-ibom', 'bayelsa', 'cross-river', 'delta', 'edo', 'rivers'],
  'South West': ['ekiti', 'lagos', 'ogun', 'ondo', 'osun', 'oyo'],
}
export const zoneNames = Object.keys(ZONES)
export const zoneOf = (slug: string) => zoneNames.find(z => ZONES[z].includes(slug)) || ''
