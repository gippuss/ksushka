import {createServer} from 'node:http'
import {randomBytes} from 'node:crypto'
import {readFileSync} from 'node:fs'

const session = 'ksushka=' + randomBytes(32).toString('hex')
const files = new Map([
  ['/', ['text/html', 'public/index.html']],
  ['/style.css', ['text/css', 'public/style.css']],
  ['/app.js', ['text/javascript', 'public/app.js']],
  ['/bunny.svg', ['image/svg+xml', 'public/bunny.svg']],
  ['/marck.woff2', ['font/woff2', 'public/marck.woff2']],
  ['/marck-license.txt', ['text/plain', 'public/marck-license.txt']],
  ['/letter', ['text/html', 'letter.html']],
  ['/photo.jpg', ['image/jpeg', 'test.JPG']],
  ...Array.from({length:17}, (_, i) => {
    const path = 'photos/' + (i + 1) + '.jpg'
    return ['/' + path, ['image/jpeg', path]]
  })
].map(([url, [type, path]]) => [url, [type, readFileSync(path)]]))

let attempts = []
createServer(async (req, res) => {
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('X-Robots-Tag', 'noindex, nofollow')
  const fail = code => res.writeHead(code).end()
  if (req.method === 'POST' && req.url === '/login') {
    const now = Date.now()
    attempts = attempts.filter(time => now - time < 60000)
    if (attempts.length >= 15) return fail(429)
    attempts.push(now)
    let password = ''
    try {
      for await (const chunk of req) {
        password += chunk
        if (password.length > 64) return fail(413)
      }
    } catch {
      return fail(400)
    }
    if (password !== '25.05.26') return fail(401)
    res.setHeader('Set-Cookie', session + '; HttpOnly; SameSite=Strict; Path=/; Max-Age=3600')
    return res.writeHead(204).end()
  }
  if (req.method !== 'GET' || !files.has(req.url)) return fail(404)
  if ((['/letter','/photo.jpg'].includes(req.url) || req.url.startsWith('/photos/')) && !req.headers.cookie?.split('; ').includes(session)) {
    return res.writeHead(302, {Location: '/'}).end()
  }
  const [type, data] = files.get(req.url)
  res.writeHead(200, {'Content-Type': type}).end(data)
}).listen(8080)
