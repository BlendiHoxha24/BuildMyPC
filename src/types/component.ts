export const COMPONENT_CATEGORIES = [
  'cpu',
  'motherboard',
  'ram',
  'gpu',
  'storage',
  'psu',
  'case',
  'cooler',
] as const

export type ComponentCategory = (typeof COMPONENT_CATEGORIES)[number]
