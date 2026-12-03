import { Link } from 'react-router'
import { secondaryButton, textLink } from '@/components/ui/buttonStyles'
import { useLocale } from '@/hooks/useLocale'

/** The AI provider's conditions, agreed to before the first question. */
export function AssistantConsent({ onAgree }: { onAgree: () => void }) {
  const { assistant, legal } = useLocale().messages
  return (
    <div className="border-t border-edge pt-5">
      <h3 className="font-semibold">{assistant.chat}</h3>
      <p className="mt-2">{assistant.consentData}</p>
      <p className="mt-2">{assistant.consentWho}</p>
      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
        <button type="button" className={secondaryButton} onClick={onAgree}>
          {assistant.agree}
        </button>
        <Link to="/privacy" className={textLink}>
          {legal.privacy.title}
        </Link>
      </div>
    </div>
  )
}
