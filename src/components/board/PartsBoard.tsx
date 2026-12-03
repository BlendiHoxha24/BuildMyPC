import type { ReactNode } from 'react'
import { BOARD, SLOTS, TRACES } from '@/components/board/boardLayout'
import { PartGlyph } from '@/components/board/PartGlyph'
import { useLocale } from '@/hooks/useLocale'
import { COMPONENT_CATEGORIES, type ComponentCategory } from '@/types/component'

const percent = (value: number, total: number) => `${(value / total) * 100}%`

function slotStyle(part: ComponentCategory) {
  const slot = SLOTS[part]
  return {
    left: percent(slot.x, BOARD.width),
    top: percent(slot.y, BOARD.height),
    width: percent(slot.width, BOARD.width),
    height: percent(slot.height, BOARD.height),
  }
}

interface PartsBoardProps {
  active: ComponentCategory
  onSelect: (part: ComponentCategory) => void
  /** Colours for a slot that is not the active one. */
  slotClass: (part: ComponentCategory) => string
  traceClass: (parts: readonly [ComponentCategory, ComponentCategory]) => string
  /** Extra content inside a slot, such as a status. */
  renderSlot?: (part: ComponentCategory) => ReactNode
}

/** The eight parts on a circuit board. Traces are the checks between them. */
export function PartsBoard({
  active,
  onSelect,
  slotClass,
  traceClass,
  renderSlot,
}: PartsBoardProps) {
  const { messages } = useLocale()
  return (
    <div
      role="group"
      aria-label={messages.board.label}
      className="relative rounded-xl bg-board"
      style={{ aspectRatio: `${BOARD.width} / ${BOARD.height}` }}
    >
      <svg
        viewBox={`0 0 ${BOARD.width} ${BOARD.height}`}
        aria-hidden="true"
        className="absolute inset-0 size-full fill-none"
      >
        {[18, BOARD.width - 18].flatMap((x) =>
          [18, BOARD.height - 18].map((y) => (
            <circle
              key={`${x}-${y}`}
              cx={x}
              cy={y}
              r="7"
              className="fill-white stroke-contact stroke-4"
            />
          )),
        )}
        {TRACES.map(({ parts, path }) => (
          <path
            key={path}
            d={path}
            className={`stroke-[5] transition-colors ${traceClass(parts)}`}
          />
        ))}
      </svg>
      {COMPONENT_CATEGORIES.map((part) => (
        <button
          key={part}
          type="button"
          aria-pressed={part === active}
          onClick={() => onSelect(part)}
          style={slotStyle(part)}
          className={`absolute flex cursor-pointer flex-col items-center justify-center gap-[6%] rounded-sm border-2 text-xs font-semibold transition-colors sm:text-sm ${part === active ? 'border-contact bg-contact text-ink' : slotClass(part)}`}
        >
          <PartGlyph part={part} />
          {messages.parts[part]}
          {renderSlot?.(part)}
        </button>
      ))}
    </div>
  )
}
