interface RadioGroupProps<T extends string> {
  name: string
  legend: string
  options: readonly T[]
  labels: Record<T, string>
  defaultValue?: T | null
  error?: string
}

export function RadioGroup<T extends string>({
  name,
  legend,
  options,
  labels,
  defaultValue,
  error,
}: RadioGroupProps<T>) {
  const errorId = `${name}-error`
  return (
    <fieldset aria-describedby={error ? errorId : undefined}>
      <legend className="font-semibold">{legend}</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option}
            className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-md border border-ink-soft/60 px-4 has-checked:border-board has-checked:bg-board has-checked:text-white"
          >
            <input
              type="radio"
              name={name}
              value={option}
              defaultChecked={option === defaultValue}
              className="size-4 accent-contact"
            />
            {labels[option]}
          </label>
        ))}
      </div>
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </fieldset>
  )
}

export function FieldError({ id, children }: { id: string; children: string }) {
  return (
    <p id={id} className="mt-2 text-sm font-medium text-incompatible">
      {children}
    </p>
  )
}
