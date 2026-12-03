import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { expect, test } from 'vitest'
import { routes } from '@/app/routes'

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
}

test.each([
  ['/', /fit together/],
  ['/build', 'Start a build'],
  ['/components', 'Components'],
  ['/components/demo-cpu', 'Sample 6-core AM5 processor'],
  ['/components/missing', 'This part is not in the catalogue'],
  ['/compare?ids=demo-cpu,demo-cpu-8core', 'Compare parts'],
  ['/stores', 'Stores'],
  ['/nope', 'Page not found'],
])('%s renders its heading', async (path, name) => {
  renderAt(path)
  expect(await screen.findByRole('heading', { level: 1, name })).toBeVisible()
})

test('header navigates to the build page', async () => {
  renderAt('/')
  const nav = screen.getByRole('navigation', { name: 'Main' })
  await userEvent.click(
    within(nav).getByRole('link', { name: 'Start a build' }),
  )
  expect(
    await screen.findByRole('heading', { level: 1, name: 'Start a build' }),
  ).toBeVisible()
})

test('selecting a part on the board lists its checks', async () => {
  renderAt('/')
  await userEvent.click(screen.getByRole('button', { name: 'Memory' }))
  expect(screen.getByRole('button', { name: 'Memory' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  expect(screen.getByText('DDR generation')).toBeVisible()
  expect(screen.queryByText('Socket')).not.toBeInTheDocument()
})

test('sample prices are labelled as invented', async () => {
  renderAt('/')
  expect(await screen.findByText(/^Sample data/)).toBeVisible()
})
