// Serves dist/ the way GitHub Pages does: under /pulkitpy/, gzipped, with 404.html.
import { readFile, stat } from "node:fs/promises"
import { createServer } from "node:http"
import { extname, join, normalize } from "node:path"
import { gzipSync } from "node:zlib"
const root = new URL("../dist/", import.meta.url).pathname
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2", ".xml": "application/xml", ".txt": "text/plain", ".mp4": "video/mp4", ".webm": "video/webm" }
export const serve = (port) => new Promise((ready) => {
  const server = createServer(async (request, response) => {
    const path = decodeURIComponent(new URL(request.url, "http://x").pathname)
    const send = async (file, code = 200) => {
      let body = await readFile(file); const type = types[extname(file)] ?? "application/octet-stream", zip = /text|xml|svg/.test(type)
      if (zip) body = gzipSync(body)
      // Browsers ask for videos in pieces, and Safari won't play them otherwise.
      const part = type.startsWith("video/") && /^bytes=(\d+)-(\d*)$/.exec(request.headers.range ?? "")
      if (part && +part[1] < body.length) {
        const from = +part[1], to = Math.min(part[2] ? +part[2] : Infinity, body.length - 1)
        return response.writeHead(206, { "content-type": type, "accept-ranges": "bytes", "content-range": `bytes ${from}-${to}/${body.length}` }).end(body.subarray(from, to + 1))
      }
      response.writeHead(code, { "content-type": type, "cache-control": "max-age=600", ...(zip && { "content-encoding": "gzip" }) }).end(body)
    }
    try {
      if (!path.startsWith("/pulkitpy")) throw 0
      const file = join(root, normalize(path.slice(9) || "/"))
      if ((await stat(file)).isDirectory()) { if (!path.endsWith("/")) return response.writeHead(301, { location: path + "/" }).end(); await send(join(file, "index.html")) } else await send(file)
    } catch { await send(join(root, "404.html"), 404).catch(() => response.writeHead(503, { "content-type": "text/plain", "retry-after": "2" }).end("The site is being rebuilt. Refresh in a few seconds.")) }
  }).listen(port, "127.0.0.1", () => ready(server))
})
if (process.argv[1] === new URL(import.meta.url).pathname) { const port = Number(process.argv[2] ?? 4321); await serve(port); console.log(`http://localhost:${port}/pulkitpy/`) }
