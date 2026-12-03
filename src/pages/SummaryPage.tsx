import { useQuery, useSuspenseQuery } from '@tanstack/react-query'
import { Navigate, useParams } from 'react-router'
import { RequireAccess } from '@/components/account/RequireAccess'
import { SaveBuild } from '@/components/builds/SaveBuild'
import { PartsList } from '@/components/summary/PartsList'
import { ShareBuild } from '@/components/summary/ShareBuild'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { MessagePage } from '@/components/ui/MessagePage'
import { useCatalogue } from '@/hooks/useCatalogue'
import { useLocale } from '@/hooks/useLocale'
import { useSession } from '@/hooks/useSession'
import { buildsQuery, sharedBuildQuery } from '@/services/api/queries'
import { toDraft, useBuilderStore } from '@/state/builderStore'
import { summarize } from '@/state/buildSummary'

function BuildNotFound() {
  const { summary } = useLocale().messages
  return <MessagePage title={summary.notFound} body={summary.notFoundBody} />
}

/** The build being worked on, saved or not. */
export function CurrentSummaryPage() {
  const { builds: text, summary } = useLocale().messages
  const catalogue = useCatalogue()
  const state = useBuilderStore()
  const { canSave } = useSession()
  const { data: builds } = useQuery({ ...buildsQuery, enabled: canSave })
  const draft = toDraft(state, text.defaultName)
  if (!draft) return <Navigate to="/build" replace />
  const saved = builds?.find(({ id }) => id === state.buildId)
  return (
    <PartsList
      summary={summarize(
        { ...draft, budget: draft.requirements.budget },
        catalogue,
      )}
      actions={<ButtonLink to="/build">{summary.backToBuild}</ButtonLink>}
    >
      <div className="space-y-10 print:hidden">
        <SaveBuild />
        {saved ? <ShareBuild build={saved} /> : <p>{summary.shareUnsaved}</p>}
      </div>
    </PartsList>
  )
}

function SavedSummary() {
  const { builds: text } = useLocale().messages
  const { id } = useParams()
  const catalogue = useCatalogue()
  const { data: builds } = useSuspenseQuery(buildsQuery)
  const build = builds.find((other) => other.id === id)
  if (!build) return <BuildNotFound />
  return (
    <PartsList
      summary={summarize(
        { ...build, budget: build.requirements.budget },
        catalogue,
      )}
      actions={<ButtonLink to="/builds">{text.title}</ButtonLink>}
    >
      <ShareBuild build={build} />
    </PartsList>
  )
}

export function SavedSummaryPage() {
  return (
    <RequireAccess role="user">
      <SavedSummary />
    </RequireAccess>
  )
}

export function SharedSummaryPage() {
  const { summary } = useLocale().messages
  const { token = '' } = useParams()
  const catalogue = useCatalogue()
  const { data: build } = useSuspenseQuery(sharedBuildQuery(token))
  if (!build) return <BuildNotFound />
  return (
    <>
      <meta name="robots" content="noindex" />
      <PartsList
        summary={summarize(build, catalogue)}
        intro={summary.sharedBy}
      />
    </>
  )
}
