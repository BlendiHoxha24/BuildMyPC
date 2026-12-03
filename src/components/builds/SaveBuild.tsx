import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { primaryButton } from '@/components/ui/buttonStyles'
import { TextField } from '@/components/ui/Field'
import { useLocale } from '@/hooks/useLocale'
import { useSession } from '@/hooks/useSession'
import { backend } from '@/services/api'
import { buildsQuery } from '@/services/api/queries'
import { isSameBuild, toDraft, useBuilderStore } from '@/state/builderStore'
import { MAX_BUILD_NAME } from '@/types/build'

/** Names and saves the current build. */
export function SaveBuild() {
  const { builds: text } = useLocale().messages
  const state = useBuilderStore()
  const { canSave } = useSession()
  const queryClient = useQueryClient()
  const { data: builds } = useQuery({ ...buildsQuery, enabled: canSave })
  const save = useMutation({
    mutationFn: backend.saveBuild,
    onSuccess: (id, draft) => {
      state.setName(draft.name)
      state.markSaved(id)
      return queryClient.invalidateQueries(buildsQuery)
    },
  })

  const draft = toDraft(state, text.defaultName)
  if (!draft) return null
  const saved = builds?.find(({ id }) => id === state.buildId)
  const isSaved = !!saved && isSameBuild(draft, saved)

  return (
    <form
      className="flex flex-wrap items-end gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        // A build deleted elsewhere is saved again as a new one.
        save.mutate({ ...draft, id: saved?.id })
      }}
    >
      <div className="w-56">
        <TextField
          label={text.name}
          value={state.name}
          placeholder={text.defaultName}
          maxLength={MAX_BUILD_NAME}
          onChange={(event) => state.setName(event.target.value)}
        />
      </div>
      {canSave ? (
        <button
          type="submit"
          className={primaryButton}
          disabled={isSaved || save.isPending}
        >
          {isSaved ? text.saved : text.save}
        </button>
      ) : (
        <ButtonLink to="/login?next=/build">{text.signInToSave}</ButtonLink>
      )}
      {save.isError && (
        <p role="alert" className="w-full font-medium text-incompatible">
          {text.failed}
        </p>
      )}
    </form>
  )
}
