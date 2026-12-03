import type { Product } from '@/catalogue/schemas'
import type { Preferences } from '@/types/requirements'

export function matchesPreference(
  product: Product,
  { cpuPlatform, gpuBrand }: Pick<Preferences, 'cpuPlatform' | 'gpuBrand'>,
): boolean {
  if (product.category === 'cpu') return product.specs.chipMaker === cpuPlatform
  if (product.category === 'gpu') return product.specs.chipMaker === gpuBrand
  return false
}
