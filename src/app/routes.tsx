import type { RouteObject } from 'react-router'
import { AppLayout } from '@/components/layout/AppLayout'
import { BuildPage } from '@/pages/BuildPage'
import { ComponentsPage } from '@/pages/ComponentsPage'
import { ErrorPage } from '@/pages/ErrorPage'
import { HomePage } from '@/pages/HomePage'
import { NotFoundPage } from '@/pages/NotFoundPage'

export const routes: RouteObject[] = [
  {
    element: <AppLayout />,
    errorElement: <ErrorPage />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/build', element: <BuildPage /> },
      { path: '/components', element: <ComponentsPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]
