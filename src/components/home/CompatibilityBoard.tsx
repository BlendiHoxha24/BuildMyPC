import { useState } from 'react'
import { checksFor } from '@/compatibility/checks'
import { BOARD, SLOTS, TRACES } from '@/components/home/boardLayout'
import { PartGlyph } from '@/components/home/PartGlyph'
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

function slotColors(isSelected: boolean, isRelated: boolean) {
  if (isSelected) return 'border-contact bg-contact text-ink'
  if (isRelated) return 'border-contact bg-board-deep text-contact'
  return 'border-trace bg-board-deep text-silkscreen hover:border-silkscreen'
}

/** A board whose traces are the compatibility checks between parts. */
export function CompatibilityBoard() {
  const { messages } = useLocale()
  const [selected, setSelected] = useState<ComponentCategory>('motherboard')
  const checks = checksFor(selected)
  const related = new Set(checks.map((check) => check.otherPart))

  return (
    <div>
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
              className={`stroke-[5] transition-colors ${parts.includes(selected) ? 'stroke-contact' : 'stroke-trace'}`}
            />
          ))}
        </svg>
        {COMPONENT_CATEGORIES.map((part) => (
          <button
            key={part}
            type="button"
            aria-pressed={part === selected}
            onClick={() => setSelected(part)}
            style={slotStyle(part)}
            className={`absolute flex cursor-pointer flex-col items-center justify-center gap-[6%] rounded-sm border-2 text-xs font-semibold transition-colors sm:text-sm ${slotColors(part === selected, related.has(part))}`}
          >
            <PartGlyph part={part} />
            {messages.parts[part]}
          </button>
        ))}
      </div>

      <p className="mt-4 text-sm text-ink-soft">{messages.board.hint}</p>

      {/* Reserves room for the longest list so the page does not jump. */}
      <div aria-live="polite" className="mt-3 min-h-44">
        <p className="font-semibold">
          {messages.board.mustMatch(messages.parts[selected])}
        </p>
        <ul className="mt-2 text-sm">
          {checks.map(({ id, otherPart }) => (
            <li key={id} className="grid grid-cols-[7.5rem_1fr] gap-3 py-1">
              <span className="font-medium">{messages.parts[otherPart]}</span>
              <span className="text-ink-soft">{messages.checks[id]}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
