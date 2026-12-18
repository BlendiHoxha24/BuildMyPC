import type { AssistantError } from '@/assistant/protocol'

const errors: Record<AssistantError, string> = {
  signedOut: 'Sign in to ask the assistant.',
  limit:
    'The assistant is busy or you have reached the hourly limit. Try again later.',
  notConfigured:
    'The AI assistant is not set up yet. The suggestions above still work.',
  refused: 'The assistant cannot help with that. Ask about PC parts.',
  failed: 'No answer arrived. The suggestions above still work.',
}

export const assistant = {
  heading: (part: string) => `Suggested ${part.toLowerCase()}`,
  byRules: 'Chosen by fixed rules from your budget, answers and compatibility.',
  byAi: 'Chosen by the AI assistant. Fixed rules checked that it fits.',
  withinTarget: (price: string) =>
    `It is within the ${price} we suggest spending on this part.`,
  aboveTarget: (price: string) =>
    `It costs more than the ${price} we suggest spending on this part.`,
  noPrice:
    'Price unavailable: no store in the catalogue has a verified price for it.',
  preferred: 'It is the brand you prefer.',
  accept: 'Accept',
  another: 'Show another',
  none: 'There are no more compatible parts of this kind.',
  startAgain: 'Start again from the first',
  optional:
    'Your processor has graphics built in, so for this use you can do without a separate card.',
  chosen: (part: string) => `${part}: already chosen`,
  continue: (part: string) => `Continue with: ${part.toLowerCase()}`,
  complete: 'Every part is chosen. Check the parts list before you buy.',

  chat: 'Ask the AI assistant',
  signIn: 'Sign in to ask the AI assistant',
  question: 'Your question',
  placeholder: 'For example: is there a quieter one?',
  send: 'Send',
  thinking: 'Looking for an answer',
  retry: 'Try again',
  you: 'You',
  assistant: 'Assistant',
  proposed: 'It suggested a part, shown above.',
  clear: 'Clear conversation',
  consentData:
    'The assistant is Google Gemini. Your questions, answers and chosen parts are sent to Google, which may use them to improve its products. People may read them, so leave out anything personal.',
  consentWho:
    'You must be 18 or older, and not be in the European Economic Area, Switzerland or the United Kingdom.',
  agree: 'This applies to me, continue',
  errors,
}
