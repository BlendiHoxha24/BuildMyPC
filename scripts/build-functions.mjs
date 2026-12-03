// Bundles the assistant into one file, because Deno cannot resolve "@/" imports.
import { fileURLToPath } from 'node:url'
import { build } from 'vite'

const root = fileURLToPath(new URL('..', import.meta.url))

await build({
  root,
  configFile: false,
  publicDir: false,
  resolve: { alias: { '@': `${root}src` } },
  ssr: { target: 'webworker', noExternal: true },
  build: {
    ssr: 'src/assistant/main.ts',
    outDir: 'supabase/functions/assistant',
    target: 'esnext',
    rollupOptions: { output: { entryFileNames: 'index.js' } },
  },
})
