import { useState } from 'react'
import { checksFor } from '@/compatibility/checks'
import { PartsBoard } from '@/components/board/PartsBoard'
import { useLocale } from '@/hooks/useLocale'
import type { ComponentCategory } from '@/types/component'

/** Shows which checks apply to whichever part is selected. */
export function CompatibilityBoard() {
  const { messages } = useLocale()
  const [selected, setSelected] = useState<ComponentCategory>('motherboard')
  const checks = checksFor(selected)
  const related = new Set(checks.map((check) => check.otherPart))

  return (
    <div>
      <PartsBoard
        active={selected}
        onSelect={setSelected}
        slotClass={(part) =>
          related.has(part)
            ? 'border-contact bg-board-deep text-contact'
            : 'border-trace bg-board-deep text-silkscreen hover:border-silkscreen'
        }
        traceClass={(parts) =>
          parts.includes(selected) ? 'stroke-contact' : 'stroke-trace'
        }
      />

      <p className="mt-4 text-sm text-ink-soft">{messages.board.hint}</p>

      {/* Reserves room for the longest list so the page does not jump. */}
      <div aria-live="polite" className="mt-3 min-h-52">
        <p className="font-semibold">
          {messages.board.mustMatch(messages.parts[selected])}
        </p>
        <ul className="mt-2 text-sm">
          {checks.map(({ id, otherPart }) => (
            <li
              key={`${id}-${otherPart}`}
              className="grid grid-cols-[7.5rem_1fr] gap-3 py-1"
            >
              <span className="font-medium">{messages.parts[otherPart]}</span>
              <span className="text-ink-soft">{messages.checks[id]}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
