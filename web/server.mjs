import { createServer } from 'node:http'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { createContact } from './contact.mjs'
import { homeLanguage, loadCountries } from './language.mjs'
import { serveMcp } from './mcp.mjs'
import { cities, pages, renderPage, sitemap } from './pages.mjs'
import { budget, openStatistics } from './statistics.mjs'
import { topics } from './topics.mjs'

const assets = new Map()
const files = {
  'site.css': 'text/css; charset=utf-8', 'site.js': 'text/javascript; charset=utf-8',
  'swallow.webp': 'image/webp',
  'apple-touch-icon.png': 'image/png', 'favicon-32.png': 'image/png',
  'favicon.ico': 'image/x-icon', 'favicon.svg': 'image/svg+xml',
  'manrope-latin-wght-normal.woff2': 'font/woff2', 'manrope-cyrillic-wght-normal.woff2': 'font/woff2',
  'dm-sans-latin-wght-normal.woff2': 'font/woff2',
  'manrope-license.txt': 'text/plain', 'dm-sans-license.txt': 'text/plain',
  'lucide-license.txt': 'text/plain'
}
for (const city of cities) files[city + '.webp'] = 'image/webp'
if (existsSync(new URL('./public/demo.webm', import.meta.url))) files['demo.webm'] = 'video/webm'
for (const [file, type] of Object.entries(files)) {
  assets.set('/' + file, { type, data: readFileSync(new URL('./public/' + file, import.meta.url)) })
}

function send(res, status, content, type = 'application/json; charset=utf-8') {
  const data = Buffer.isBuffer(content) || typeof content === 'string' ? content : JSON.stringify(content)
  res.writeHead(status, { 'Content-Type': type, 'Content-Length': Buffer.byteLength(data) })
  res.end(data)
}

// A player can seek to one section of the short public recording.
export function sendRecording(res, data, range) {
  res.setHeader('Accept-Ranges', 'bytes')
  const type = 'video/webm'
  const match = /^bytes=(\d*)-(\d*)$/.exec(range || '')
  if (!match || (!match[1] && !match[2])) return send(res, 200, data, type)
  const start = match[1] ? Number(match[1]) : Math.max(0, data.length - Number(match[2]))
  const end = match[1] && match[2] ? Math.min(Number(match[2]), data.length - 1) : data.length - 1
  if (start > end) {
    res.setHeader('Content-Range', 'bytes */' + data.length)
    return send(res, 416, '', type)
  }
  res.setHeader('Content-Range', `bytes ${start}-${end}/${data.length}`)
  return send(res, 206, data.subarray(start, end + 1), type)
}

async function parseBody(req, res, limit) {
  if (req.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    return send(res, 415, { error: 'Use JSON.' })
  }
  const chunks = []
  let length = 0
  for await (const chunk of req) {
    length += chunk.length
    if (length > limit) return send(res, 413, { error: 'Request too large.' })
    chunks.push(chunk)
  }
  try {
    const value = JSON.parse(Buffer.concat(chunks).toString())
    if (value && typeof value === 'object' && !Array.isArray(value)) return value
  } catch {
    // Reply without sending the submitted text back or writing it to a log.
  }
  send(res, 400, { error: 'Expected one JSON object.' })
}

async function post(req, res, path, services) {
  const contact = path === '/contact'
  const origin = req.headers.origin
  if ((contact || origin !== undefined) && origin !== services.publicURL) {
    return send(res, 403, { error: 'Origin not allowed.' })
  }
  if (contact && !services.contact) return send(res, 503, { error: 'Support is unavailable.' })
  const body = await parseBody(req, res, contact ? 12_288 : 65_536)
  if (!body) return
  if (contact) {
    const status = await services.contact(body)
    return send(res, status, { accepted: status === 202 })
  }
  await serveMcp(req, res, body, services)
}

function route(req, res, services) {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Referrer-Policy', 'no-referrer')
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
  res.setHeader('Content-Security-Policy', "default-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; object-src 'none'")
  res.setHeader('Cache-Control', 'no-store')
  const path = req.url.split('?')[0]
  const { publicURL, statistics, countries } = services
  const writable = path === '/contact' || path === '/mcp'
  if (writable && req.method === 'POST') return post(req, res, path, services)
  if (writable || !['HEAD', 'GET'].includes(req.method)) {
    res.setHeader('Allow', writable ? 'POST' : 'GET, HEAD')
    return send(res, 405, { error: 'Method not allowed.' })
  }

  if (path === '/.well-known/openai-apps-challenge' && services.challenge) {
    res.setHeader('X-Robots-Tag', 'noindex, noarchive')
    return send(res, 200, services.challenge, 'text/plain; charset=utf-8')
  }
  if (path === '/health') return send(res, 200, { ok: true })
  if (assets.has(path)) {
    const { type, data } = assets.get(path)
    res.setHeader('Cache-Control', 'public, max-age=3600')
    if (type === 'video/webm') return sendRecording(res, data, req.headers.range)
    return send(res, 200, data, type)
  }
  if (path === '/robots.txt') {
    return send(res, 200, `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /contact\nDisallow: /mcp\nSitemap: ${publicURL}/sitemap.xml\n`, 'text/plain')
  }
  if (path === '/sitemap.xml') return send(res, 200, sitemap(publicURL), 'application/xml; charset=utf-8')
  if (path === '/api/statistics') return send(res, 200, statistics.read())
  const guide = path.match(/^\/api\/guides\/(bg|en)\/([a-z]+)$/)
  if (guide && Object.hasOwn(topics, guide[2])) {
    const [, language, topic] = guide
    return send(res, 200, { topic, ...topics[topic][language], guide: publicURL + '/' + language + '/guide/' + topic })
  }
  if (['/en', '/bg'].includes(path)) {
    res.writeHead(308, { Location: path + '/' })
    return res.end()
  }
  const localized = path.match(/^\/(bg|en)\/(.*)$/)
  if (path !== '/' && (!localized || !pages.includes(localized[2]))) {
    return send(res, 404, '<!doctype html><html lang="en"><title>eSignal BG</title><p>Page not found. <a href="/">eSignal BG</a></p></html>', 'text/html; charset=utf-8')
  }
  const language = localized?.[1] || homeLanguage(req.headers, countries)
  const page = localized?.[2] || ''
  res.setHeader('Content-Language', language)
  if (path === '/') res.setHeader('Vary', 'Accept-Language, Cookie, X-Real-IP')
  return send(res, 200, renderPage({
    language, page, publicURL, listings: services.listings, contactEnabled: Boolean(services.contact),
    demoAvailable: assets.has('/demo.webm'), statistics: statistics.read()
  }), 'text/html; charset=utf-8')
}

export function createApp({ publicURL, statistics, countries, contact, challenge, listings = {} }) {
  // Use only direct public listings. Until approval, the buttons lead to local setup steps.
  const directories = {
    chatgpt: /^https:\/\/chatgpt\.com\/(?:apps|plugins)\/[\w-]+(?:\/[\w-]+)?\/?$/,
    claude: /^https:\/\/claude\.com\/marketplace\/plugins\/[\w-]+\/?$/
  }
  for (const [platform, pattern] of Object.entries(directories)) {
    if (listings[platform] && !pattern.test(listings[platform])) throw new Error('Invalid ' + platform + ' listing')
  }
  // The directory supplies a public domain proof. Keep it separate from every credential.
  if (challenge && !/^[!-~]{1,2048}$/.test(challenge)) throw new Error('Invalid public domain proof')
  const services = { publicURL, statistics, countries, contact, challenge, listings, allowCount: budget(30, 60_000) }
  return createServer({ requestTimeout: 20000, headersTimeout: 10000 }, async (req, res) => {
    try {
      await route(req, res, services)
    } catch {
      console.error('Request could not be completed.')
      if (!res.headersSent) send(res, 500, { error: 'Service unavailable.' })
      else res.end()
    }
  })
}

if (import.meta.main) {
  const { PORT = '3000', PUBLIC_URL, RAILWAY_VOLUME_MOUNT_PATH: volume, NODE_ENV } = process.env
  const production = NODE_ENV === 'production'
  if (production && (!volume || !PUBLIC_URL)) throw new Error('Production needs a volume and public URL')
  const origin = new URL(PUBLIC_URL || 'http://localhost:' + PORT)
  if (production && origin.protocol !== 'https:') throw new Error('Use an HTTPS address')
  const statistics = openStatistics(volume ? join(volume, 'statistics.sqlite') : ':memory:')
  const app = createApp({
    publicURL: origin.origin, statistics, countries: loadCountries(), contact: createContact(process.env),
    challenge: process.env.OPENAI_APPS_CHALLENGE,
    listings: { chatgpt: process.env.CHATGPT_PLUGIN_URL, claude: process.env.CLAUDE_PLUGIN_URL }
  })
  app.listen(Number(PORT), production ? '0.0.0.0' : 'localhost', () => console.log('eSignal BG is listening'))
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => app.close(() => statistics.close()))
  }
}
