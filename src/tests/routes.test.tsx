import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { expect, test } from 'vitest'
import { routes } from '@/app/routes'

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
}

test.each([
  ['/', /fit together/],
  ['/build', 'Start a build'],
  ['/components', 'Components'],
  ['/nope', 'Page not found'],
])('%s renders its heading', (path, name) => {
  renderAt(path)
  expect(screen.getByRole('heading', { level: 1, name })).toBeVisible()
})

test('header navigates to the build page', async () => {
  renderAt('/')
  const nav = screen.getByRole('navigation', { name: 'Main' })
  await userEvent.click(
    within(nav).getByRole('link', { name: 'Start a build' }),
  )
  expect(
    screen.getByRole('heading', { level: 1, name: 'Start a build' }),
  ).toBeVisible()
})

test('selecting a part on the board lists its checks', async () => {
  renderAt('/')
  await userEvent.click(screen.getByRole('button', { name: 'Memory' }))
  expect(screen.getByRole('button', { name: 'Memory' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  expect(screen.getByText('Same DDR generation')).toBeVisible()
  expect(screen.queryByText('Same socket')).not.toBeInTheDocument()
})

test('sample prices are labelled as invented', () => {
  renderAt('/')
  expect(screen.getByText(/^Sample data/)).toBeVisible()
})
