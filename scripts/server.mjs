import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { existsSync } from 'node:fs'
import { chromium } from 'playwright'
const types = {
  '.html': 'text/html;charset=UTF-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
}
export async function server() {
  const http = createServer(async (req, res) => {
    const full = path.resolve(
      'dist',
      '.' + (req.url === '/' ? '/index.html' : decodeURIComponent(req.url.split('?')[0])),
    )
    try {
      if (!full.startsWith(path.resolve('dist') + path.sep)) throw Error()
      const data = await readFile(full)
      res.writeHead(200, { 'Content-Type': types[path.extname(full)] || 'application/octet-stream' })
      res.end(data)
    } catch {
      res.writeHead(404)
      res.end('Absent')
    }
  })
  await new Promise((r) => http.listen(0, '127.0.0.1', r))
  const browser = await chromium.launch({
    executablePath:
      process.env.CHROMIUM || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
  })
  return {
    browser,
    origin: 'http://127.0.0.1:' + http.address().port,
    stop: async () => {
      await browser.close()
      http.close()
    },
  }
}
