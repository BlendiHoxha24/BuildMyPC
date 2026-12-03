import { lazy, type ComponentType } from 'react'
import type { RouteObject } from 'react-router'
import { AppLayout } from '@/components/layout/AppLayout'
import { ErrorPage } from '@/pages/ErrorPage'
import { HomePage } from '@/pages/HomePage'
import { NotFoundPage } from '@/pages/NotFoundPage'

/** A page whose code is loaded when it is first visited. */
function page(load: () => Promise<ComponentType>) {
  const Page = lazy(async () => ({ default: await load() }))
  return <Page />
}

export const routes: RouteObject[] = [
  {
    element: <AppLayout />,
    errorElement: <ErrorPage />,
    children: [
      {
        errorElement: <ErrorPage />,
        children: [
          { path: '/', element: <HomePage /> },
          {
            path: '/build',
            element: page(
              async () => (await import('@/pages/BuildPage')).BuildPage,
            ),
          },
          {
            path: '/components',
            element: page(
              async () =>
                (await import('@/pages/ComponentsPage')).ComponentsPage,
            ),
          },
          {
            path: '/components/:id',
            element: page(
              async () => (await import('@/pages/ProductPage')).ProductPage,
            ),
          },
          {
            path: '/compare',
            element: page(
              async () => (await import('@/pages/ComparePage')).ComparePage,
            ),
          },
          {
            path: '/stores',
            element: page(
              async () => (await import('@/pages/StoresPage')).StoresPage,
            ),
          },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
]
