import { useMutation } from '@tanstack/react-query'
import { useState, type SubmitEvent } from 'react'
import { Link } from 'react-router'
import {
  MAX_HISTORY,
  MAX_QUESTION_LENGTH,
  type AssistantRequest,
} from '@/assistant/protocol'
import { AssistantConsent } from '@/components/builder/AssistantConsent'
import { secondaryButton, textLink } from '@/components/ui/buttonStyles'
import { TextField } from '@/components/ui/Field'
import { useLocale } from '@/hooks/useLocale'
import { useSession } from '@/hooks/useSession'
import { isDemoMode } from '@/services/api'
import { askAssistant } from '@/services/ai/assistant'
import { useBuilderStore } from '@/state/builderStore'
import { itemsOf } from '@/state/selection'
import type { ChatMessage } from '@/types/build'

const CONSENT_KEY = 'buildmypc.assistant-consent'

interface AssistantChatProps extends Pick<
  AssistantRequest,
  'category' | 'requirements' | 'rejected'
> {
  onPropose: (productId: string) => void
}

/** The conversation is kept with the build. */
export function AssistantChat({
  category,
  requirements,
  rejected,
  onPropose,
}: AssistantChatProps) {
  const { language, messages: words } = useLocale()
  const text = words.assistant
  const { user } = useSession()
  const messages = useBuilderStore((state) => state.messages)
  const setMessages = useBuilderStore((state) => state.setMessages)
  const [question, setQuestion] = useState('')
  // Kept per person, because a browser can be shared.
  const [agreedBy, setAgreedBy] = useState(() =>
    localStorage.getItem(CONSENT_KEY),
  )

  const ask = useMutation({
    mutationFn: (conversation: ChatMessage[]) =>
      askAssistant({
        requirements,
        category,
        rejected: rejected.slice(-50),
        items: itemsOf(useBuilderStore.getState().selection).map(
          ({ productId }) => productId,
        ),
        messages: conversation.slice(-MAX_HISTORY),
        locale: language,
        hasAgreed: true,
      }),
    onSuccess: (reply, conversation) => {
      if ('error' in reply) return
      const answer = reply.text || text.proposed
      setMessages([...conversation, { role: 'assistant', text: answer }])
      if (reply.productId) onPropose(reply.productId)
    },
  })

  // Without a database there is no server to keep the provider's key.
  if (isDemoMode) return null
  if (!user) {
    return (
      <Link to="/login?next=/build" className={textLink}>
        {text.signIn}
      </Link>
    )
  }

  if (agreedBy !== user.id) {
    return (
      <AssistantConsent
        onAgree={() => {
          localStorage.setItem(CONSENT_KEY, user.id)
          setAgreedBy(user.id)
        }}
      />
    )
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = question.trim()
    if (!trimmed || ask.isPending) return
    const conversation = [...messages, { role: 'user' as const, text: trimmed }]
    setMessages(conversation)
    setQuestion('')
    ask.mutate(conversation)
  }

  const error = ask.isError
    ? 'failed'
    : ask.data && 'error' in ask.data
      ? ask.data.error
      : undefined

  return (
    <div className="border-t border-edge pt-5">
      <h3 className="font-semibold">{text.chat}</h3>
      <ul
        aria-live="polite"
        className="mt-2 max-h-96 space-y-3 overflow-y-auto"
      >
        {messages.map((message, index) => (
          <li key={index} className="break-words whitespace-pre-wrap">
            <span className="block text-sm text-ink-soft">
              {message.role === 'user' ? text.you : text.assistant}
            </span>
            {message.text}
          </li>
        ))}
        {ask.isPending && <li className="text-ink-soft">{text.thinking}</li>}
      </ul>
      {error && (
        <div role="alert" className="mt-3">
          <p className="font-medium text-incompatible">{text.errors[error]}</p>
          <button
            type="button"
            className={textLink}
            onClick={() => ask.mutate(ask.variables ?? messages)}
          >
            {text.retry}
          </button>
        </div>
      )}
      <form
        onSubmit={handleSubmit}
        className="mt-3 flex flex-wrap items-end gap-3"
      >
        <div className="min-w-48 flex-1">
          <TextField
            label={text.question}
            placeholder={text.placeholder}
            value={question}
            maxLength={MAX_QUESTION_LENGTH}
            onChange={(event) => setQuestion(event.target.value)}
          />
        </div>
        <button
          type="submit"
          className={secondaryButton}
          disabled={ask.isPending}
        >
          {text.send}
        </button>
      </form>
      {messages.length > 0 && !ask.isPending && (
        <button
          type="button"
          className={textLink}
          onClick={() => {
            setMessages([])
            ask.reset()
          }}
        >
          {text.clear}
        </button>
      )}
    </div>
  )
}
