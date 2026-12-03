import { Hero } from '@/components/home/Hero'
import { HowItWorks } from '@/components/home/HowItWorks'
import { PriceComparison } from '@/components/home/PriceComparison'
import { useLocale } from '@/hooks/useLocale'

export function HomePage() {
  const { messages } = useLocale()
  return (
    <>
      <title>{messages.home.title}</title>
      <Hero />
      <HowItWorks />
      <PriceComparison />
    </>
  )
}
