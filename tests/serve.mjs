// A static file server for site/, for the tests and for trying the page locally:
//   node tests/serve.mjs [port]      (default 8117)
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { join, extname, dirname, posix } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = join(dirname(dirname(fileURLToPath(import.meta.url))), 'site')
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.wasm': 'application/wasm', '.ei': 'text/plain; charset=utf-8',
}

export function serve(port = 0) {
  const server = createServer(async (req, res) => {
    let path = posix.normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname))
    if (path.endsWith('/')) path += 'index.html'
    try {
      const body = await readFile(join(root, path))
      res.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' })
      res.end(body)
    } catch {
      res.writeHead(404).end('not found')
    }
  })
  return new Promise((ok) => server.listen(port, '127.0.0.1', () => ok(server)))
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const server = await serve(Number(process.argv[2] ?? 8117))
  console.log('http://127.0.0.1:' + server.address().port + '/')
}
