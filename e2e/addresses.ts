/** Set E2E_SITE to test a published demo site instead of a local build. */
export const DEMO = process.env.E2E_SITE ?? 'http://localhost:4301'
export const API = 'http://localhost:4302'
export const ACCOUNTS = 'http://localhost:4303'

export const ADMIN = { email: 'admin@example.com', password: 'secret-123' }
