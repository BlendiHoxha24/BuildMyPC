import type { ReactNode } from 'react'

/** A highlighted remark, such as that something is sample data. */
export function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="inline-block rounded-sm bg-contact/30 px-2 py-0.5 text-sm font-medium text-ink">
      {children}
    </span>
  )
}
