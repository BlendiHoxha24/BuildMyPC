import { CompatibilityBoard } from '@/components/home/CompatibilityBoard'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { useLocale } from '@/hooks/useLocale'

export function Hero() {
  const { home, nav } = useLocale().messages
  return (
    <section className="bg-aluminium">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 pt-12 pb-10 sm:px-8 lg:grid-cols-[1fr_1.05fr] lg:gap-16 lg:pt-16">
        <div className="lg:pt-10">
          <h1 className="text-4xl leading-[1.05] font-bold tracking-tight sm:text-5xl xl:text-6xl">
            {home.heading}
          </h1>
          <p className="mt-6 mb-8 max-w-[46ch] text-lg leading-relaxed text-ink-soft">
            {home.intro}
          </p>
          <ButtonLink to="/build">{nav.startBuild}</ButtonLink>
        </div>
        <CompatibilityBoard />
      </div>
    </section>
  )
}
