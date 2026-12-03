import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, within } from '@testing-library/react'
import { Suspense } from 'react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, expect, test, vi } from 'vitest'
import { BuildPage } from '@/pages/BuildPage'
import { useBuilderStore } from '@/state/builderStore'

const user = userEvent.setup()
const click = (role: string, name: string | RegExp) =>
  user.click(screen.getByRole(role, { name }))
const figure = (label: string) =>
  screen.getByText(label, { selector: 'dt' }).nextElementSibling

async function answerQuestionnaire(budget = '500') {
  await user.type(screen.getByLabelText('Budget in euros'), budget)
  await click('radio', 'Gaming')
  await click('button', 'Choose parts')
  await screen.findByRole('heading', { name: 'Your build' })
}

beforeEach(() => {
  useBuilderStore.getState().reset()
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <Suspense>
          <BuildPage />
        </Suspense>
      </MemoryRouter>
    </QueryClientProvider>,
  )
})

test('invalid answers are explained and keep the questionnaire open', async () => {
  await click('button', 'Choose parts')
  expect(screen.getByText(/^Enter a whole number/)).toBeVisible()
  expect(screen.getByText('Choose one option.')).toBeVisible()
  expect(screen.getByLabelText('Budget in euros')).toHaveFocus()
  expect(useBuilderStore.getState().budget).toBeNull()
})

test('answers are shown and can be edited without losing parts', async () => {
  await answerQuestionnaire()
  expect(screen.getByRole('heading', { name: 'Your build' })).toHaveFocus()
  expect(screen.getByText('Gaming')).toBeVisible()
  await click('button', 'Choose: Sample 6-core AM5 processor')

  await click('button', 'Edit answers')
  expect(screen.getByRole('radio', { name: 'Gaming' })).toBeChecked()
  await user.clear(screen.getByLabelText('Budget in euros'))
  await user.type(screen.getByLabelText('Budget in euros'), '900')
  await click('button', 'Choose parts')
  expect(figure('Budget')).toHaveTextContent('€900.00')
  expect(figure('Total')).toHaveTextContent('€190.00')
})

test('choosing, replacing and removing a part updates the budget', async () => {
  await answerQuestionnaire('300')
  await click('button', 'Choose: Sample 6-core AM5 processor')
  expect(figure('Total')).toHaveTextContent('€190.00')
  expect(figure('Remaining')).toHaveTextContent('€110.00')
  await click('button', 'Replace: Sample 8-core AM5 processor')
  expect(figure('Over budget')).toHaveTextContent('€60.00')
  await click('button', 'Remove: Sample 8-core AM5 processor')
  expect(figure('Remaining')).toHaveTextContent('€300.00')
})

test('incompatible and unverified parts are explained', async () => {
  await answerQuestionnaire()
  await click('button', 'Choose: Sample 6-core AM5 processor')
  await click('button', 'Next: motherboard')
  expect(screen.getByRole('heading', { name: 'Motherboard' })).toHaveFocus()

  const report = within(screen.getByRole('region', { name: 'Compatibility' }))
  await click('button', 'Choose: Sample LGA1700 Micro-ATX motherboard')
  expect(
    report.getByText(/needs socket AM5, but the motherboard has LGA1700/),
  ).toBeVisible()
  expect(
    screen.getByRole('button', { name: /^Motherboard.*chosen.*Incompatible/ }),
  ).toBeVisible()

  await click('button', 'Replace: Sample AM5 Micro-ATX motherboard')
  expect(report.queryByText(/needs socket/)).not.toBeInTheDocument()
  expect(report.getByText(/support list is not available/)).toBeVisible()
})

test('a part without a price is called out', async () => {
  await answerQuestionnaire()
  await click('button', /^Case/)
  await click('button', 'Choose: Sample glass-panel case')
  expect(screen.getByText('1 part has no price')).toBeVisible()
})

test('starting over asks first', async () => {
  await answerQuestionnaire()
  const confirm = vi.spyOn(window, 'confirm').mockReturnValueOnce(false)
  await click('button', 'Start over')
  expect(screen.getByRole('heading', { name: 'Your build' })).toBeVisible()
  confirm.mockReturnValueOnce(true)
  await click('button', 'Start over')
  expect(screen.getByRole('heading', { name: 'Start a build' })).toBeVisible()
})

test('suggestions lead to a complete build, one part at a time', async () => {
  await answerQuestionnaire('1200')
  await click('button', /^Accept/)
  expect(
    screen.getByRole('heading', { name: 'Suggested motherboard' }),
  ).toBeVisible()
  const first = screen.getByRole('button', { name: /^Accept/ }).textContent
  await click('button', 'Show another')
  expect(screen.getByRole('button', { name: /^Accept/ })).not.toHaveTextContent(
    first,
  )

  await click('button', /^Processor/)
  expect(
    screen.getByRole('heading', { name: 'Processor: already chosen' }),
  ).toBeVisible()
  await click('button', 'Continue with: motherboard')
  for (let part = 1; part < 8; part += 1) await click('button', /^Accept/)
  expect(screen.getByText(/^Every part is chosen/)).toBeVisible()
  const { selection } = useBuilderStore.getState()
  expect(Object.keys(selection)).toHaveLength(8)
})
