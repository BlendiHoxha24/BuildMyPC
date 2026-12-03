import { useMutation } from '@tanstack/react-query'
import { primaryButton } from '@/components/ui/buttonStyles'
import { useLocale } from '@/hooks/useLocale'
import type { BuildSummary } from '@/state/buildSummary'
import { download } from '@/utils/download'

const fileName = (name: string) =>
  `${name.replace(/[^\p{L}\p{N} _-]/gu, '').trim() || 'BuildMyPC'}.pdf`

export function DownloadPdf({ summary }: { summary: BuildSummary }) {
  const locale = useLocale()
  const text = locale.messages.summary
  const create = useMutation({
    mutationFn: async () => {
      // The PDF library is large, so it loads only when someone needs it.
      const { createPdf } = await import('@/components/summary/pdf')
      download(await createPdf(summary, locale), fileName(summary.name))
    },
  })
  return (
    <>
      <button
        type="button"
        className={primaryButton}
        disabled={create.isPending}
        onClick={() => create.mutate()}
      >
        {create.isPending ? text.preparing : text.pdf}
      </button>
      {create.isError && (
        <p role="alert" className="w-full font-medium text-incompatible">
          {text.pdfFailed}
        </p>
      )}
    </>
  )
}
