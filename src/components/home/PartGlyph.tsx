import type { ComponentCategory } from '@/types/component'

// Line drawings on a 48 x 32 grid.
const PATHS: Record<ComponentCategory, string> = {
  cpu: 'M14 6h20v20H14zM19 11h10v10H19zM18 2v4M24 2v4M30 2v4M18 26v4M24 26v4M30 26v4M10 10h4M10 16h4M10 22h4M34 10h4M34 16h4M34 22h4',
  motherboard: 'M11 2h26v28H11zM15 6h9v9h-9zM28 6v12M32 6v12M15 21h17M15 25h17',
  ram: 'M4 8h40v14H4zM8 12h5v6H8zM17 12h5v6h-5zM26 12h5v6h-5zM35 12h5v6h-5zM8 22v3M14 22v3M20 22v3M28 22v3M34 22v3M40 22v3',
  gpu: 'M4 6h40v18H4zM10 15a5 5 0 1 0 10 0a5 5 0 1 0-10 0M28 15a5 5 0 1 0 10 0a5 5 0 1 0-10 0M10 24v4h16v-4M4 3v26',
  storage:
    'M5 10h38v12H5zM10 13h8v6h-8zM22 13h12v6H22zM43 14h-3v4h3M8 22v3M5 13h2',
  psu: 'M8 4h32v24H8zM13 16a8 8 0 1 0 16 0a8 8 0 1 0-16 0M18 16h6M21 13v6M33 10h3M33 15h3M33 20h3',
  case: 'M14 2h20v26H14zM18 6h12M18 10h12M24 19a3 3 0 1 0 .01 0M17 28v2M31 28v2',
  cooler:
    'M11 3h26v26H11zM14 16a10 10 0 1 0 20 0a10 10 0 1 0-20 0M24 13V6M27 16h7M24 19v7M21 16h-7M21 16a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
}

export function PartGlyph({ part }: { part: ComponentCategory }) {
  return (
    <svg
      viewBox="0 0 48 32"
      aria-hidden="true"
      className="h-2/5 fill-none stroke-current stroke-[1.5]"
    >
      <path d={PATHS[part]} />
    </svg>
  )
}
