// Runs e2e/server.ts through Vite, which resolves its "@/" imports.
import { createServer } from 'vite'

const vite = await createServer({
  server: { middlewareMode: true, hmr: false, ws: false },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true },
})
await vite.ssrLoadModule('/e2e/server.ts')
