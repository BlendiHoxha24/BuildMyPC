import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

// Database tests run without a window. jsdom has no scrolling; React Router's ScrollRestoration calls it.
if (typeof window !== 'undefined') window.scrollTo = vi.fn()

afterEach(cleanup)
