import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { primaryButton, textLink } from '@/components/ui/buttonStyles'
import { TextField } from '@/components/ui/Field'
import { Tag } from '@/components/ui/Tag'
import { useCatalogue } from '@/hooks/useCatalogue'
import { useLocale } from '@/hooks/useLocale'
import { backend } from '@/services/api'
import { buildsQuery } from '@/services/api/queries'
import { isSameBuild, toDraft, useBuilderStore } from '@/state/builderStore'
import { getTotal, selectItems } from '@/state/selection'
import { MAX_BUILD_NAME, type SavedBuild } from '@/types/build'
import { formatDate } from '@/utils/formatDate'
import { formatPrice } from '@/utils/formatPrice'

interface BuildRowProps {
  build: SavedBuild
  builds: SavedBuild[]
}

export function BuildRow({ build, builds }: BuildRowProps) {
  const { locale, messages } = useLocale()
  const text = messages.builds
  const catalogue = useCatalogue()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [isRenaming, setIsRenaming] = useState(false)
  const selected = selectItems(build.items, catalogue)
  const unpriced = Object.values(selected.selection).filter(
    ({ price }) => price === undefined,
  ).length
  const act = useMutation({
    mutationFn: (action: () => Promise<unknown>) => action(),
    onSuccess: () => queryClient.invalidateQueries(buildsQuery),
  })

  function open() {
    const state = useBuilderStore.getState()
    const draft = toDraft(state, text.defaultName)
    const saved = builds.find(({ id }) => id === state.buildId)
    const hasChanges =
      !!draft?.items.length && !(saved && isSameBuild(draft, saved))
    if (hasChanges && !window.confirm(text.replaceDraft)) return
    state.open(build, catalogue)
    void navigate('/build')
  }

  return (
    <li className="border-b border-edge py-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold break-words">
            {build.name} {build.shareToken && <Tag>{text.shared}</Tag>}
          </h2>
          <p className="text-ink-soft">
            {text.parts(build.items.length)},{' '}
            {formatPrice(getTotal(selected), locale)}
            {unpriced > 0 && (
              <span className="block text-sm font-medium text-verify">
                {messages.builder.unpriced(unpriced)}
              </span>
            )}
            <span className="block text-sm">
              {text.updated(formatDate(build.updatedAt, locale))}
            </span>
          </p>
        </div>
        <button type="button" className={primaryButton} onClick={open}>
          {text.open}
          <span className="sr-only">: {build.name}</span>
        </button>
      </div>
      {isRenaming ? (
        <form
          className="mt-3 flex flex-wrap items-end gap-x-5 gap-y-2"
          onSubmit={(event) => {
            event.preventDefault()
            const data = new FormData(event.currentTarget)
            const name = (data.get('name') as string).trim()
            if (name) act.mutate(() => backend.renameBuild(build.id, name))
            setIsRenaming(false)
          }}
        >
          <div className="w-64">
            <TextField
              autoFocus
              label={text.newName}
              name="name"
              maxLength={MAX_BUILD_NAME}
              defaultValue={build.name}
            />
          </div>
          <button type="submit" className={textLink}>
            {text.saveName}
          </button>
          <button
            type="button"
            className={textLink}
            onClick={() => setIsRenaming(false)}
          >
            {text.cancel}
          </button>
        </form>
      ) : (
        <div className="mt-1 flex flex-wrap gap-x-6">
          <Link to={`/builds/${build.id}`} className={textLink}>
            {text.summary}
          </Link>
          <button
            type="button"
            className={textLink}
            onClick={() => setIsRenaming(true)}
          >
            {text.rename}
          </button>
          <button
            type="button"
            className={textLink}
            onClick={() => {
              const { requirements, items, messages } = build
              const name = text.copyOf(build.name)
              act.mutate(() =>
                backend.saveBuild({ name, requirements, items, messages }),
              )
            }}
          >
            {text.duplicate}
          </button>
          <button
            type="button"
            className={textLink}
            onClick={() => {
              if (window.confirm(text.confirmDelete(build.name))) {
                act.mutate(() => backend.deleteBuild(build.id))
              }
            }}
          >
            {text.delete}
          </button>
        </div>
      )}
      {act.isError && (
        <p role="alert" className="font-medium text-incompatible">
          {text.failed}
        </p>
      )}
    </li>
  )
}
