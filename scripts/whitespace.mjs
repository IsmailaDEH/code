import { readdirSync, readFileSync } from 'node:fs'
for (const dir of ['src', 'scripts', 'tests']) {
  for (const file of readdirSync(dir, { recursive: true, withFileTypes: true })) {
    if (!file.isFile()) continue
    const path = file.parentPath + '/' + file.name
    if (/[ \t]+$/m.test(readFileSync(path, 'utf8'))) throw Error('Espace en fin de ligne dans ' + path)
  }
}
