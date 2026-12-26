import { createServer } from 'node:http'
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { pipeline } from 'node:stream'
import { createContact } from './contact.mjs'
import { homeLanguage, loadCountries } from './language.mjs'
import { serveMcp } from './mcp.mjs'
import { cities, films, pages, renderPage, sitemap } from './pages.mjs'
import { budget, openStatistics } from './statistics.mjs'
import { topics } from './topics.mjs'

const claudePlugin = 'https://claude.ai/plugins/id/daa611d9-8d5b-480a-b1f1-9c91ec28490c%40anthropic-plugin-directory'
const siteOrigin = 'https://esignal.bg'
const wwwOrigin = 'https://www.esignal.bg'
const railwayOrigin = 'https://esignal-bg-production.up.railway.app'
const siteOrigins = new Set([siteOrigin, wwwOrigin, railwayOrigin])
const assets = new Map()
const files = {
  'site.css': 'text/css; charset=utf-8', 'site.js': 'text/javascript; charset=utf-8',
  'swallow.webp': 'image/webp',
  'flight-path.svg': 'image/svg+xml', 'flight-path-mobile.svg': 'image/svg+xml',
  'openai-white.svg': 'image/svg+xml', 'openai-black.svg': 'image/svg+xml', 'claude.svg': 'image/svg+xml',
  'apple-touch-icon.png': 'image/png', 'favicon-32.png': 'image/png',
  'favicon.ico': 'image/x-icon', 'favicon.svg': 'image/svg+xml',
  'manrope-latin-wght-normal.woff2': 'font/woff2', 'manrope-cyrillic-wght-normal.woff2': 'font/woff2',
  'dm-sans-latin-wght-normal.woff2': 'font/woff2',
  'manrope-license.txt': 'text/plain', 'dm-sans-license.txt': 'text/plain',
  'lucide-license.txt': 'text/plain'
}
for (const language of ['bg', 'en']) {
  for (const film of films) {
    files[`${film}-${language}.mp4`] = 'video/mp4'
    files[`${film}-${language}.webm`] = 'video/webm'
  }
  files[`story-${language}.webp`] = 'image/webp'
  files[`story-${language}-start.webp`] = 'image/webp'
  files[`story-${language}-next.webp`] = 'image/webp'
}
for (const city of cities) files[city + '.webp'] = 'image/webp'
if (existsSync(new URL('./public/demo.webm', import.meta.url))) files['demo.webm'] = 'video/webm'
for (const [file, type] of Object.entries(files)) {
  const source = new URL('./public/' + file, import.meta.url)
  // Stream only the requested video bytes. Keep small static assets in memory.
  const asset = type.startsWith('video/')
    ? { type, source, size: statSync(source).size }
    : { type, data: readFileSync(source) }
  assets.set('/' + file, asset)
}

function send(res, status, content, type = 'application/json; charset=utf-8') {
  const data = Buffer.isBuffer(content) || typeof content === 'string' ? content : JSON.stringify(content)
  res.writeHead(status, { 'Content-Type': type, 'Content-Length': Buffer.byteLength(data) })
  res.end(data)
}

function sendRecording(req, res, { source, type, size }) {
  res.setHeader('Accept-Ranges', 'bytes')
  const match = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '')
  let start = 0
  let end = size - 1
  let status = 200
  if (match && (match[1] || match[2])) {
    start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]))
    if (match[1] && match[2]) end = Math.min(Number(match[2]), end)
    if (start > end) {
      res.setHeader('Content-Range', 'bytes */' + size)
      return send(res, 416, '', type)
    }
    res.setHeader('Content-Range', `bytes ${start}-${end}/${size}`)
    status = 206
  }
  res.writeHead(status, { 'Content-Type': type, 'Content-Length': end - start + 1 })
  if (req.method === 'HEAD') return res.end()
  pipeline(createReadStream(source, { start, end }), res, error => {
    if (error && error.code !== 'ERR_STREAM_PREMATURE_CLOSE') console.error('Video stream interrupted.')
  })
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

function httpsOrigin(req) {
  return 'https://' + req.headers.host?.toLowerCase().replace(/:443$/, '')
}

function domainProof(req, { publicURL, challenge, siteChallenge }) {
  if (publicURL !== siteOrigin) return challenge
  // Both MCP addresses stay live during the move. Each has a separate proof.
  const origin = httpsOrigin(req)
  if (origin === siteOrigin) return siteChallenge
  if (origin === railwayOrigin) return challenge
}

async function post(req, res, path, services) {
  const contact = path === '/contact'
  const origin = req.headers.origin
  const allowed = services.publicURL === siteOrigin
    ? siteOrigins.has(origin) && origin === httpsOrigin(req)
    : origin === services.publicURL
  if ((contact || origin !== undefined) && (!origin || !allowed)) {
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

  if (path === '/.well-known/openai-apps-challenge') {
    const proof = domainProof(req, services)
    if (proof) {
      res.setHeader('X-Robots-Tag', 'noindex, noarchive')
      return send(res, 200, proof, 'text/plain; charset=utf-8')
    }
  }
  if (path === '/health') return send(res, 200, { ok: true })
  if (assets.has(path)) {
    const asset = assets.get(path)
    res.setHeader('Cache-Control', 'public, max-age=3600')
    if (asset.source) return sendRecording(req, res, asset)
    return send(res, 200, asset.data, asset.type)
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
  const needsSlash = path === '/en' || path === '/bg'
  const localized = path.match(/^\/(bg|en)\/(.*)$/)
  if (!needsSlash && path !== '/' && (!localized || !pages.includes(localized[2]))) {
    const language = localized?.[1] || 'en'
    const message = language === 'bg' ? 'Страницата не е намерена.' : 'Page not found.'
    res.setHeader('Content-Language', language)
    return send(res, 404, `<!doctype html><html lang="${language}"><title>eSignal.bg</title><p>${message} <a href="/${language}/">eSignal.bg</a></p></html>`, 'text/html; charset=utf-8')
  }
  const fromWWW = publicURL === siteOrigin && httpsOrigin(req) === wwwOrigin
  if (needsSlash || fromWWW) {
    const target = (fromWWW ? siteOrigin : '') + path + (needsSlash ? '/' : '')
    res.writeHead(308, { Location: target + req.url.slice(path.length) })
    return res.end()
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

export function createApp({ publicURL, statistics, countries, contact, challenge, siteChallenge, listings = {} }) {
  const { chatgpt, claude = claudePlugin } = listings
  if (chatgpt && !/^https:\/\/chatgpt\.com\/(?:apps|plugins)\/[\w-]+(?:\/[\w-]+)?\/?$/.test(chatgpt)) {
    throw new Error('Invalid chatgpt listing')
  }
  if (claude && claude !== claudePlugin && !/^https:\/\/claude\.com\/marketplace\/plugins\/[\w-]+\/?$/.test(claude)) {
    throw new Error('Invalid claude listing')
  }
  // The directory supplies a public domain proof. Keep it separate from every credential.
  for (const proof of [challenge, siteChallenge]) {
    if (proof && !/^[!-~]{1,2048}$/.test(proof)) throw new Error('Invalid public domain proof')
  }
  // Older plugins still connect to the Railway host. Advertise the same public links on all three hosts.
  const services = {
    publicURL: siteOrigins.has(publicURL) ? siteOrigin : publicURL,
    statistics, countries, contact, challenge, siteChallenge,
    listings: { chatgpt, claude }, allowCount: budget(30, 60_000)
  }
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
    siteChallenge: process.env.OPENAI_ESIGNAL_CHALLENGE,
    listings: { chatgpt: process.env.CHATGPT_PLUGIN_URL, claude: process.env.CLAUDE_PLUGIN_URL }
  })
  app.listen(Number(PORT), production ? '0.0.0.0' : 'localhost', () => console.log('eSignal.bg is listening'))
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => app.close(() => statistics.close()))
  }
}
