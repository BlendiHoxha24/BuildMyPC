import type { ComponentCategory } from '@/types/component'

export const BOARD = { width: 640, height: 560 }

interface Slot {
  x: number
  y: number
  width: number
  height: number
}

// Units are the board SVG's viewBox units.
export const SLOTS: Record<ComponentCategory, Slot> = {
  ram: { x: 40, y: 40, width: 160, height: 140 },
  motherboard: { x: 240, y: 40, width: 160, height: 140 },
  storage: { x: 440, y: 40, width: 160, height: 140 },
  cpu: { x: 40, y: 220, width: 160, height: 140 },
  cooler: { x: 240, y: 220, width: 160, height: 140 },
  case: { x: 440, y: 220, width: 160, height: 140 },
  psu: { x: 40, y: 400, width: 160, height: 120 },
  gpu: { x: 240, y: 400, width: 360, height: 120 },
}

interface Trace {
  parts: readonly [ComponentCategory, ComponentCategory]
  path: string
}

/** One trace for each pair of parts that has a compatibility check. */
export const TRACES: Trace[] = [
  { parts: ['ram', 'motherboard'], path: 'M200 90H240' },
  { parts: ['storage', 'motherboard'], path: 'M400 90H440' },
  {
    parts: ['cpu', 'motherboard'],
    path: 'M200 260H208L220 248V162L232 150H240',
  },
  {
    parts: ['motherboard', 'case'],
    path: 'M400 150H408L420 162V248L432 260H440',
  },
  { parts: ['cpu', 'ram'], path: 'M120 180V220' },
  { parts: ['cooler', 'cpu'], path: 'M200 310H240' },
  { parts: ['cooler', 'case'], path: 'M400 310H440' },
  { parts: ['gpu', 'case'], path: 'M540 360V400' },
  { parts: ['psu', 'cpu'], path: 'M100 360V400' },
  { parts: ['psu', 'gpu'], path: 'M200 460H240' },
  { parts: ['psu', 'case'], path: 'M160 400V392L172 380H468L480 368V360' },
]
