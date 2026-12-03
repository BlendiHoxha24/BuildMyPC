import { useMutation, useQueryClient } from '@tanstack/react-query'
import { secondaryButton } from '@/components/ui/buttonStyles'
import { TextField } from '@/components/ui/Field'
import { useLocale } from '@/hooks/useLocale'
import { backend, isDemoMode } from '@/services/api'
import { buildsQuery } from '@/services/api/queries'
import type { SavedBuild } from '@/types/build'

export function ShareBuild({ build }: { build: SavedBuild }) {
  const { builds, summary: text } = useLocale().messages
  const queryClient = useQueryClient()
  const share = useMutation({
    mutationFn: (isShared: boolean) =>
      backend.setBuildSharing(build.id, isShared),
    onSuccess: () => queryClient.invalidateQueries(buildsQuery),
  })
  const copy = useMutation({
    mutationFn: (link: string) => navigator.clipboard.writeText(link),
  })
  const link =
    build.shareToken &&
    new URL(`/shared/${build.shareToken}`, window.location.origin).href

  return (
    <section aria-labelledby="share" className="print:hidden">
      <h2 id="share" className="text-2xl font-bold tracking-tight">
        {text.share}
      </h2>
      <p className="mt-2 mb-4 text-ink-soft">
        {text.shareNote} {isDemoMode && text.shareLocal}
      </p>
      {link && (
        <div className="mb-4">
          <TextField
            label={text.link}
            readOnly
            value={link}
            onFocus={(event) => event.target.select()}
          />
        </div>
      )}
      <div className="flex flex-wrap items-center gap-3">
        {link && (
          <button
            type="button"
            className={secondaryButton}
            onClick={() => copy.mutate(link)}
          >
            {copy.isSuccess ? text.copied : text.copy}
          </button>
        )}
        <button
          type="button"
          className={secondaryButton}
          disabled={share.isPending}
          onClick={() => {
            copy.reset()
            share.mutate(!link)
          }}
        >
          {link ? text.shareOff : text.shareOn}
        </button>
      </div>
      {(share.isError || copy.isError) && (
        <p role="alert" className="mt-3 font-medium text-incompatible">
          {builds.failed}
        </p>
      )}
    </section>
  )
}
