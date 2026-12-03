import { useRef, useState, type SubmitEvent } from 'react'
import { primaryButton } from '@/components/ui/buttonStyles'
import { FieldError, RadioGroup } from '@/components/ui/RadioGroup'
import { useLocale } from '@/hooks/useLocale'
import { useBuilderStore } from '@/state/builderStore'
import {
  CPU_PLATFORMS,
  GPU_BRANDS,
  MAX_TEXT_LENGTH,
  PRIORITIES,
  requirementsSchema,
  USAGES,
  type Requirements,
} from '@/types/requirements'

const inputClass =
  'mt-3 block w-full rounded-md border border-ink-soft/60 bg-white px-4 py-2.5'

export function Questionnaire({ onDone }: { onDone: () => void }) {
  const { questionnaire: text } = useLocale().messages
  const { budget, usage, preferences, setBudget, setUsage, setPreferences } =
    useBuilderStore()
  const [invalid, setInvalid] = useState<ReadonlySet<PropertyKey>>(new Set())
  const form = useRef<HTMLFormElement>(null)

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const answers = Object.fromEntries(new FormData(event.currentTarget))
    const result = requirementsSchema.safeParse(answers)
    if (!result.success) {
      const fields = result.error.issues.flatMap(({ path }) => path.slice(0, 1))
      setInvalid(new Set(fields))
      form.current
        ?.querySelector<HTMLElement>(`[name="${String(fields[0])}"]`)
        ?.focus()
      return
    }
    const { budget, usage, ...preferences } = result.data
    setBudget(budget)
    setUsage(usage)
    setPreferences(preferences)
    onDone()
  }

  const errorFor = (field: keyof Requirements, message: string) =>
    invalid.has(field) ? message : undefined

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
      <title>{`${text.title} | BuildMyPC`}</title>
      <h1 className="text-4xl font-bold tracking-tight">{text.title}</h1>
      <p className="mt-4 text-lg text-ink-soft">{text.intro}</p>
      <form
        ref={form}
        noValidate
        onSubmit={handleSubmit}
        className="mt-10 max-w-2xl space-y-9"
      >
        <div>
          <label htmlFor="budget" className="font-semibold">
            {text.fields.budget}
          </label>
          <input
            id="budget"
            name="budget"
            inputMode="numeric"
            autoComplete="off"
            defaultValue={budget ?? ''}
            aria-invalid={invalid.has('budget')}
            aria-describedby={
              invalid.has('budget') ? 'budget-error' : undefined
            }
            className={`${inputClass} max-w-48 text-2xl font-semibold tabular-nums`}
          />
          {invalid.has('budget') && (
            <FieldError id="budget-error">{text.errors.budget}</FieldError>
          )}
        </div>
        <RadioGroup
          name="usage"
          legend={text.fields.usage}
          options={USAGES}
          labels={text.options.usage}
          defaultValue={usage}
          error={errorFor('usage', text.errors.choice)}
        />
        <RadioGroup
          name="cpuPlatform"
          legend={text.fields.cpuPlatform}
          options={CPU_PLATFORMS}
          labels={text.options.cpuPlatform}
          defaultValue={preferences.cpuPlatform}
        />
        <RadioGroup
          name="gpuBrand"
          legend={text.fields.gpuBrand}
          options={GPU_BRANDS}
          labels={text.options.gpuBrand}
          defaultValue={preferences.gpuBrand}
        />
        <RadioGroup
          name="priority"
          legend={text.fields.priority}
          options={PRIORITIES}
          labels={text.options.priority}
          defaultValue={preferences.priority}
        />
        {(['software', 'notes'] as const).map((field) => (
          <div key={field}>
            <label htmlFor={field} className="font-semibold">
              {text.fields[field]} {text.optional}
            </label>
            <textarea
              id={field}
              name={field}
              rows={2}
              maxLength={MAX_TEXT_LENGTH}
              defaultValue={preferences[field]}
              className={inputClass}
            />
            {invalid.has(field) && (
              <FieldError id={`${field}-error`}>{text.errors.text}</FieldError>
            )}
          </div>
        ))}
        <button type="submit" className={primaryButton}>
          {text.submit}
        </button>
      </form>
    </div>
  )
}
