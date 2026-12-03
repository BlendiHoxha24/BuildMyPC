import { betaZodTool } from '@anthropic-ai/sdk/helpers/beta/zod'
import { z } from 'zod'
import { rankCandidates, targetPrice } from '@/assistant/suggest'
import { search } from '@/catalogue/search'
import type { CatalogueView, Listing } from '@/catalogue/view'
import { worstStatus } from '@/compatibility/engine'
import { en } from '@/i18n/en'
import {
  getCompatibility,
  getRemaining,
  getTotal,
  previewPart,
  type Selection,
} from '@/state/selection'
import type { BuildRequirements } from '@/types/build'
import { COMPONENT_CATEGORIES } from '@/types/component'
import { explain } from '@/utils/explain'

const MAX_RESULTS = 12
const category = z.enum(COMPONENT_CATEGORIES)
const productId = z.string().describe('The id of a product in the catalogue')

export interface ToolContext {
  catalogue: CatalogueView
  selection: Selection
  requirements: BuildRequirements
  rejected: readonly string[]
  /** Called with everything a tool reports, to check the answer against. */
  onResult: (text: string) => void
  onPropose: (productId: string) => void
}

/**
 * What the model can do. It only reads the catalogue and the build; the last
 * tool makes a proposal, which the person has to accept before anything changes.
 */
export function createTools(context: ToolContext) {
  const { catalogue, selection, requirements, rejected } = context
  const report = (data: unknown) => {
    const text = JSON.stringify(data)
    context.onResult(text)
    return text
  }
  const find = (id: string) => catalogue.byId.get(id)
  const unknown = (id: string) =>
    report({ error: `No product in the catalogue has the id "${id}".` })

  /** The rules decide whether a part fits. The model only passes it on. */
  const fit = (listing: Listing) => {
    const results = previewPart(selection, listing.product)
    return {
      status: worstStatus(results) ?? 'nothing to check yet',
      details: results
        .filter(({ status }) => status !== 'compatible')
        .map((result) => explain(result, en)),
    }
  }
  const brief = (listing: Listing) => ({
    id: listing.product.id,
    name: listing.product.name,
    brand: listing.product.brand,
    lowestPriceEur: listing.lowest?.price ?? 'no price',
    fit: fit(listing).status,
  })

  return [
    betaZodTool({
      name: 'get_current_build',
      description:
        'The parts chosen so far, the budget and what is left of it, and all compatibility results.',
      inputSchema: z.object({}),
      run: () =>
        report({
          parts: Object.values(selection).map(({ product, price }) => ({
            category: product.category,
            id: product.id,
            name: product.name,
            priceEur: price ?? 'no price',
          })),
          budgetEur: requirements.budget,
          totalEur: getTotal({ selection }),
          remainingEur: getRemaining({
            budget: requirements.budget,
            selection,
          }),
          compatibility: getCompatibility({ selection }).map((result) => ({
            status: result.status,
            explanation: explain(result, en),
          })),
        }),
    }),
    betaZodTool({
      name: 'suggest_candidates',
      description:
        'Parts of one kind that are not known to be incompatible, ranked by fixed rules, with a sensible price to aim for. Start here.',
      inputSchema: z.object({ category }),
      run: ({ category }) => {
        const { listings } = catalogue
        const input = { listings, selection, requirements, category }
        return report({
          targetPriceEur: Math.round(targetPrice(input)),
          candidates: rankCandidates(input)
            .filter(({ listing }) => !rejected.includes(listing.product.id))
            .slice(0, MAX_RESULTS)
            .map(({ listing }) => brief(listing)),
        })
      },
    }),
    betaZodTool({
      name: 'search_products',
      description: 'Searches the catalogue by brand, model or part number.',
      inputSchema: z.object({
        query: z.string(),
        category: category.optional(),
        maxPriceEur: z.number().optional(),
      }),
      run: ({ query, category, maxPriceEur }) =>
        report(
          search(catalogue.listings, {
            query,
            category,
            brand: '',
            maxPrice: maxPriceEur,
            sort: 'cheapest',
          })
            .slice(0, MAX_RESULTS)
            .map(brief),
        ),
    }),
    betaZodTool({
      name: 'get_product_details',
      description:
        'All known specifications of one product. A specification that is absent is unknown.',
      inputSchema: z.object({ productId }),
      run: ({ productId }) => {
        const listing = find(productId)
        if (!listing) return unknown(productId)
        const { product } = listing
        return report({ ...brief(listing), specs: product.specs })
      },
    }),
    betaZodTool({
      name: 'compare_product_offers',
      description: 'What each store asks for one product.',
      inputSchema: z.object({ productId }),
      run: ({ productId }) =>
        report(
          find(productId)?.offers.map((offer) => ({
            store: catalogue.stores.get(offer.storeId)?.name,
            priceEur: offer.price,
            availability: offer.availability,
            lastChecked: offer.lastCheckedAt.slice(0, 10),
          })) ?? { error: 'Unknown product' },
        ),
    }),
    betaZodTool({
      name: 'check_compatibility',
      description:
        'Whether a product fits the current build, decided by fixed rules.',
      inputSchema: z.object({ productId }),
      run: ({ productId }) => {
        const listing = find(productId)
        return listing ? report(fit(listing)) : unknown(productId)
      },
    }),
    betaZodTool({
      name: 'propose_component',
      description:
        'Shows one product to the person, who accepts or rejects it. It is added to the build, or replaces the part of the same kind, only if they accept. The last proposal counts.',
      inputSchema: z.object({ productId }),
      run: ({ productId }) => {
        const listing = find(productId)
        if (!listing) return unknown(productId)
        const { status, details } = fit(listing)
        if (status === 'incompatible') {
          return report({ error: 'This part is incompatible.', details })
        }
        context.onPropose(productId)
        return report({ proposed: listing.product.name, fit: status, details })
      },
    }),
  ]
}
