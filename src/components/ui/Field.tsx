import { useId, type ComponentProps, type ReactNode } from 'react'
import { FieldError } from '@/components/ui/RadioGroup'

export const inputClass =
  'mt-1.5 block min-h-11 w-full rounded-md border border-ink-soft/60 bg-white px-3 py-2 aria-invalid:border-incompatible'

interface LabelProps {
  label: string
  hint?: string
  error?: string
}

function useField({ label, hint, error }: LabelProps) {
  const id = useId()
  return {
    control: {
      id,
      className: inputClass,
      'aria-invalid': !!error,
      'aria-describedby': error || hint ? `${id}-note` : undefined,
    },
    wrap: (control: ReactNode) => (
      <div>
        <label htmlFor={id} className="font-medium">
          {label}
        </label>
        {control}
        {error ? (
          <FieldError id={`${id}-note`}>{error}</FieldError>
        ) : (
          hint && (
            <p id={`${id}-note`} className="mt-1.5 text-sm text-ink-soft">
              {hint}
            </p>
          )
        )}
      </div>
    ),
  }
}

export function TextField({
  label,
  hint,
  error,
  ...props
}: LabelProps & ComponentProps<'input'>) {
  const { control, wrap } = useField({ label, hint, error })
  return wrap(<input {...control} {...props} />)
}

export function SelectField({
  label,
  hint,
  error,
  ...props
}: LabelProps & ComponentProps<'select'>) {
  const { control, wrap } = useField({ label, hint, error })
  return wrap(<select {...control} {...props} />)
}
