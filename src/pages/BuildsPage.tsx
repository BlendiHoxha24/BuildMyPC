import { useSuspenseQuery } from '@tanstack/react-query'
import { RequireAccess } from '@/components/account/RequireAccess'
import { BuildRow } from '@/components/builds/BuildRow'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { Page } from '@/components/ui/Page'
import { Tag } from '@/components/ui/Tag'
import { useLocale } from '@/hooks/useLocale'
import { isDemoMode } from '@/services/api'
import { buildsQuery } from '@/services/api/queries'

function BuildList() {
  const { builds: text, nav } = useLocale().messages
  const { data: builds } = useSuspenseQuery(buildsQuery)
  return (
    <Page title={text.title} intro={text.intro}>
      {isDemoMode && (
        <p className="mt-6">
          <Tag>{text.localNote}</Tag>
        </p>
      )}
      <ul className="mt-6">
        {builds.map((build) => (
          <BuildRow key={build.id} build={build} builds={builds} />
        ))}
      </ul>
      {builds.length === 0 && (
        <>
          <p className="mb-6 text-lg">{text.empty}</p>
          <ButtonLink to="/build">{nav.startBuild}</ButtonLink>
        </>
      )}
    </Page>
  )
}

export function BuildsPage() {
  return (
    <RequireAccess role="user">
      <BuildList />
    </RequireAccess>
  )
}
