import type { CompatibilityStatus } from '@/compatibility/types'

const ICONS: Record<CompatibilityStatus, { path: string; color: string }> = {
  compatible: { path: 'M5.5 10.5l3 3 6-7', color: 'text-compatible' },
  'needs-verification': {
    path: 'M7.5 8a2.5 2.5 0 1 1 3.7 2.2c-.8.4-1.2.8-1.2 1.6M10 14.4v.2',
    color: 'text-verify',
  },
  incompatible: {
    path: 'M6.5 6.5l7 7M13.5 6.5l-7 7',
    color: 'text-incompatible',
  },
}

/** Decorative: always show or announce the status in words as well. */
export function StatusIcon({ status }: { status: CompatibilityStatus }) {
  const { path, color } = ICONS[status]
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden="true"
      className={`size-5 shrink-0 fill-none stroke-current stroke-2 ${color}`}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="10" cy="10" r="9" className="fill-white" />
      <path d={path} />
    </svg>
  )
}
