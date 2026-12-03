import { useLocale } from '@/hooks/useLocale'

export function HowItWorks() {
  const { steps } = useLocale().messages
  return (
    <section
      id="how-it-works"
      className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24"
    >
      <h2 className="text-3xl font-bold tracking-tight">{steps.heading}</h2>
      <ol className="mt-10 grid gap-10 md:grid-cols-3 md:gap-12">
        {steps.items.map((step, index) => (
          <li key={step.title}>
            <span
              aria-hidden="true"
              className="text-4xl font-bold text-board tabular-nums"
            >
              {index + 1}
            </span>
            <h3 className="mt-3 text-xl font-semibold">{step.title}</h3>
            <p className="mt-2 leading-relaxed text-ink-soft">{step.body}</p>
          </li>
        ))}
      </ol>
      <p className="mt-12 max-w-[70ch] leading-relaxed">{steps.verification}</p>
    </section>
  )
}
