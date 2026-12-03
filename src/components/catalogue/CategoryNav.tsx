import { Link } from 'react-router'
import { useLocale } from '@/hooks/useLocale'
import { COMPONENT_CATEGORIES, type ComponentCategory } from '@/types/component'

export function CategoryNav({ current }: { current?: ComponentCategory }) {
  const { catalogue, parts } = useLocale().messages
  const links = [
    { id: undefined, label: catalogue.all, to: '/components' },
    ...COMPONENT_CATEGORIES.map((id) => ({
      id,
      label: parts[id],
      to: `/components?category=${id}`,
    })),
  ]
  return (
    <nav
      aria-label={catalogue.categories}
      className="mt-8 flex flex-wrap gap-2"
    >
      {links.map(({ id, label, to }) => (
        <Link
          key={label}
          to={to}
          aria-current={id === current ? 'page' : undefined}
          className="flex min-h-11 items-center rounded-md border border-edge px-4 font-medium hover:border-board aria-[current=page]:border-board aria-[current=page]:bg-board aria-[current=page]:text-white"
        >
          {label}
        </Link>
      ))}
    </nav>
  )
}
