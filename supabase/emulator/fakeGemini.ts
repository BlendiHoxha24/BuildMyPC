// Stands in for the Gemini API in tests. It replies with scripted messages, so
// the SDK, the tools and the checks around them all run for real.
type Part =
  | { text: string }
  | { functionCall: { name: string; args: object }; thoughtSignature: string }

export interface GeminiRequest {
  contents: {
    role: string
    parts: { functionResponse?: object; thoughtSignature?: string }[]
  }[]
}

export const say = (text: string): Part => ({ text })
export const use = (name: string, args: object): Part => ({
  functionCall: { name, args },
  thoughtSignature: 'c2lnbmF0dXJl',
})

/** Decides the reply from how many tool results have been sent so far. */
export type Script = (request: GeminiRequest, turn: number) => Part

export function fakeGemini(
  script: Script,
  finishReason = 'STOP',
  status = 200,
) {
  const requests: GeminiRequest[] = []
  const fetchGemini = async (input: RequestInfo | URL, init?: RequestInit) => {
    const request = (await new Request(input, init).json()) as GeminiRequest
    requests.push(request)
    if (status !== 200) {
      return Response.json({ error: { code: status } }, { status })
    }
    // The real API refuses tool calls that come back without their signature.
    const calls = request.contents.flatMap(({ parts }) =>
      parts.filter((part) => 'functionCall' in part),
    )
    if (calls.some((part) => !part.thoughtSignature)) {
      return Response.json({ error: { code: 400 } }, { status: 400 })
    }
    const part = script(request, calls.length)
    return Response.json({
      candidates: [{ content: { role: 'model', parts: [part] }, finishReason }],
    })
  }
  return { requests, fetch: fetchGemini }
}

/** What the tools reported in the most recent turn. */
export const lastResult = ({ contents }: GeminiRequest) =>
  JSON.stringify(contents.at(-1)?.parts)
