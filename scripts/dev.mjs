import { existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
if (!existsSync('public/fiches/flux.pdf')) execFileSync('pnpm', ['build'], { stdio: 'inherit' })
