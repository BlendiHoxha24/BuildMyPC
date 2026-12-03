// Starts Vitest from the path's true casing. On Windows, VS Code can open a
// terminal at "d:\..." instead of "D:\...", which makes Node load Vitest twice
// and every suite fail with "failed to find the current suite".
import { realpathSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const root = realpathSync.native(process.cwd())
process.chdir(root)
await import(pathToFileURL(join(root, 'node_modules/vitest/vitest.mjs')).href)
