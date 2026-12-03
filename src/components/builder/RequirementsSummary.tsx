import { useLocale } from '@/hooks/useLocale'
import { useBuilderStore } from '@/state/builderStore'

export function RequirementsSummary() {
  const { fields, options } = useLocale().messages.questionnaire
  const usage = useBuilderStore((state) => state.usage)
  const { cpuPlatform, gpuBrand, priority, software, notes } = useBuilderStore(
    (state) => state.preferences,
  )
  const answers = [
    [fields.usage, usage && options.usage[usage]],
    [fields.cpuPlatform, options.cpuPlatform[cpuPlatform]],
    [fields.gpuBrand, options.gpuBrand[gpuBrand]],
    [fields.priority, options.priority[priority]],
    [fields.software, software],
    [fields.notes, notes],
  ] as const

  return (
    <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-4">
      {answers.map(
        ([label, answer]) =>
          answer && (
            <div key={label} className="max-w-prose">
              <dt className="text-sm text-ink-soft">{label}</dt>
              <dd className="font-medium break-words">{answer}</dd>
            </div>
          ),
      )}
    </dl>
  )
}
