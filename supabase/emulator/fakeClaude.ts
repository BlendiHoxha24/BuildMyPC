// Stands in for the Claude API in tests. It replies with scripted messages, so
// the SDK, the tools and the checks around them all run for real.
type Block =
  | { type: 'text'; text: string }
  | { type: 'tool_use'; id: string; name: string; input: object }

export interface ClaudeRequest {
  model: string
  system: unknown
  messages: {
    role: string
    content: string | { type: string; content?: string }[]
  }[]
  tools: { name: string }[]
}

export const say = (text: string): Block => ({ type: 'text', text })
export const use = (name: string, input: object): Block => ({
  type: 'tool_use',
  id: `toolu_${crypto.randomUUID()}`,
  name,
  input,
})

/** Decides the reply from how many tool results have been sent so far. */
export type Script = (request: ClaudeRequest, turn: number) => Block

export function fakeClaude(script: Script, stopReason?: string) {
  const requests: ClaudeRequest[] = []
  const fetchClaude = async (input: RequestInfo | URL, init?: RequestInit) => {
    const request = (await new Request(input, init).json()) as ClaudeRequest
    requests.push(request)
    const turn = request.messages.filter(
      ({ content }) =>
        Array.isArray(content) && content.some((b) => b.type === 'tool_result'),
    ).length
    const block = script(request, turn)
    return Response.json({
      id: `msg_${crypto.randomUUID()}`,
      type: 'message',
      role: 'assistant',
      model: request.model,
      content: [block],
      stop_reason:
        stopReason ?? (block.type === 'tool_use' ? 'tool_use' : 'end_turn'),
      stop_sequence: null,
      usage: { input_tokens: 1, output_tokens: 1 },
    })
  }
  return { requests, fetch: fetchClaude }
}

/** What the tools reported in the most recent turn. */
export const lastResult = ({ messages }: ClaudeRequest) =>
  JSON.stringify(messages.at(-1)?.content)
