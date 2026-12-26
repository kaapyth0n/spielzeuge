// Counts what happens in ON AIR. One line per event with the day it came in.
// The address of the visitor is neither read nor stored, and there is no way to
// ask this server for anything: the numbers are read over SSH.
import { createServer } from 'node:http'
import { appendFile, mkdir, stat } from 'node:fs/promises'
import { join } from 'node:path'
import { clean } from './shape.mjs'

const { HOST = '127.0.0.1', PORT = '8791', ORIGIN, DATA = './data' } = process.env
const LETTER = 1024
// A joker with a script can fill one month's file, not the disk.
const MONTH = Number(process.env.MONTH ?? 20 * 1024 * 1024)
const MINUTE = Number(process.env.MINUTE ?? 1200)
await mkdir(DATA, { recursive: true })

let left = MINUTE
setInterval(() => (left = MINUTE), 60_000).unref()
let queue = Promise.resolve()
function write(event) {
  const day = new Date().toISOString().slice(0, 10)
  const file = join(DATA, day.slice(0, 7) + '.jsonl')
  // One after the other, so the order of a visit stays as it was.
  queue = queue
    .then(async () => {
      const size = await stat(file).then((s) => s.size, () => 0)
      if (size < MONTH) await appendFile(file, JSON.stringify({ day, ...event }) + '\n')
    })
    .catch((e) => console.error(e.message))
}
const server = createServer((req, res) => {
  const end = (code, text = '') => {
    res.writeHead(code, { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' })
    res.end(text)
  }
  if (req.url === '/on-air/pulse/health') return end(200, 'PULSE\n')
  if (req.url !== '/on-air/pulse') return end(404)
  if (req.method !== 'POST') return end(405)
  if (ORIGIN && req.headers.origin !== ORIGIN) return end(403)
  let text = ''
  req.setEncoding('utf8')
  req.on('error', () => undefined)
  req.on('data', (part) => {
    text += part
    if (text.length > LETTER) {
      end(413)
      req.destroy()
    }
  })
  req.on('end', () => {
    if (res.writableEnded) return
    const event = clean(text)
    if (!event) return end(400)
    if (left-- <= 0) return end(429)
    write(event)
    end(204)
  })
})
server.requestTimeout = 5000
server.listen(Number(PORT), HOST, () => console.log(`pulse on ${HOST}:${server.address().port}`))
for (const signal of ['SIGTERM', 'SIGINT'])
  process.on(signal, () => {
    server.close()
    void queue.then(() => process.exit(0))
  })
