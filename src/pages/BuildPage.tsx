import { useState } from 'react'
import { Builder } from '@/components/builder/Builder'
import { Questionnaire } from '@/components/builder/Questionnaire'
import { useBuilderStore } from '@/state/builderStore'

export function BuildPage() {
  const hasAnswers = useBuilderStore((state) => state.budget !== null)
  const reset = useBuilderStore((state) => state.reset)
  const [isEditing, setIsEditing] = useState(false)

  return hasAnswers && !isEditing ? (
    <Builder onEdit={() => setIsEditing(true)} onRestart={reset} />
  ) : (
    <Questionnaire onDone={() => setIsEditing(false)} />
  )
}
