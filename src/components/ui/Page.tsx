import type { ReactNode } from 'react'

interface PageProps {
  title: string
  intro?: string
  children: ReactNode
}

/** A standard page: document title, heading and content. */
export function Page({ title, intro, children }: PageProps) {
  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
      <title>{`${title} | BuildMyPC`}</title>
      <h1 className="text-4xl font-bold tracking-tight break-words">{title}</h1>
      {intro && (
        <p className="mt-4 max-w-prose text-lg text-ink-soft">{intro}</p>
      )}
      {children}
    </div>
  )
}
