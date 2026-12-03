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
          {
            path: '/build/summary',
            element: page(
              async () =>
                (await import('@/pages/SummaryPage')).CurrentSummaryPage,
            ),
          },
          {
            path: '/builds',
            element: page(
              async () => (await import('@/pages/BuildsPage')).BuildsPage,
            ),
          },
          {
            path: '/builds/:id',
            element: page(
              async () =>
                (await import('@/pages/SummaryPage')).SavedSummaryPage,
            ),
          },
          {
            path: '/shared/:token',
            element: page(
              async () =>
                (await import('@/pages/SummaryPage')).SharedSummaryPage,
            ),
          },
          {
            path: '/login',
            element: page(
              async () => (await import('@/pages/SignInPage')).SignInPage,
            ),
          },
          {
            path: '/register',
            element: page(
              async () => (await import('@/pages/SignInPage')).RegisterPage,
            ),
          },
          {
            path: '/password',
            element: page(
              async () => (await import('@/pages/PasswordPage')).PasswordPage,
            ),
          },
          {
            path: '/account',
            element: page(
              async () => (await import('@/pages/AccountPage')).AccountPage,
            ),
          },
          {
            path: '/admin',
            element: page(
              async () =>
                (await import('@/components/admin/AdminLayout')).AdminLayout,
            ),
            children: [
              {
                index: true,
                element: page(
                  async () =>
                    (await import('@/pages/admin/OverviewPage')).OverviewPage,
                ),
              },
              {
                path: 'products',
                element: page(
                  async () =>
                    (await import('@/pages/admin/ProductsPage')).ProductsPage,
                ),
              },
              {
                path: 'products/:id',
                element: page(
                  async () =>
                    (await import('@/pages/admin/ProductEditPage'))
                      .ProductEditPage,
                ),
              },
              {
                path: 'stores',
                element: page(
                  async () =>
                    (await import('@/pages/admin/AdminStoresPage'))
                      .AdminStoresPage,
                ),
              },
              {
                path: 'import',
                element: page(
                  async () =>
                    (await import('@/pages/admin/ImportPage')).ImportPage,
                ),
              },
              {
                path: 'activity',
                element: page(
                  async () =>
                    (await import('@/pages/admin/ActivityPage')).ActivityPage,
                ),
              },
            ],
          },
          {
            path: '/privacy',
            element: page(
              async () => (await import('@/pages/LegalPage')).PrivacyPage,
            ),
          },
          {
            path: '/terms',
            element: page(
              async () => (await import('@/pages/LegalPage')).TermsPage,
            ),
          },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
]
