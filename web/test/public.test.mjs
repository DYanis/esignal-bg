import { test } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { decodeHTML } from 'entities'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js'
import { createApp } from '../server.mjs'
import { openStatistics } from '../statistics.mjs'
import { pages } from '../pages.mjs'

const maxBytes = 16 * 1024 * 1024
const privateMarkers = [
  'CONTACT_TO', 'CONTACT_FROM', 'RESEND_API_KEY', 'PRIVATE KEY', 'api.resend.com',
  'C:\\Users\\', 'file:///', '/Users/', '/home/', 'X-Amz-Signature=', 'sourceMappingURL='
]
const mediaTags = ['c2pa', 'caBX', 'JUMBF', 'Exif', 'iTXt', 'tEXt', 'xmpmeta', 'IPTC', 'ns.adobe.com/xap/']

// Keep customer-facing app names. Block known private settings and local paths.
function checkText(input, depth = 0) {
  const clean = decodeHTML(input).normalize('NFKC').replace(/\p{Default_Ignorable_Code_Point}/gu, '')
  const compact = clean.replace(/[\s\p{Dash_Punctuation}]+/gu, '').toLowerCase()
  for (const marker of privateMarkers) {
    if (compact.includes(marker.toLowerCase().replace(/[\s-]/g, ''))) throw new Error('Review private marker')
  }
  for (const [, info, data] of clean.matchAll(/\bdata:([^,\s"']{0,120}),([^"'\s)]+)/gi)) {
    if (depth >= 2 || data.length > 200_000) throw new Error('Check embedded data size')
    const decoded = /;base64$/i.test(info) ? Buffer.from(data, 'base64').toString() : decodeURIComponent(data)
    checkText(decoded, depth + 1)
  }
}

function inspect(data, media) {
  if (data.length > maxBytes) throw new Error('Inspect large files before release')
  if (media) {
    for (const tag of mediaTags) {
      if (data.includes(tag)) throw new Error('Check media metadata')
    }
    for (const marker of privateMarkers) {
      if (data.includes(marker)) throw new Error('Review private media marker')
    }
  } else {
    checkText(new TextDecoder('utf-8', { fatal: true }).decode(data))
  }
}

test('the public check covers paths, copied files, encoded text and metadata', () => {
  for (const value of [
    'coNTACT_to', 'conTact_\u200bfrom', 'PRIVATE\u2011KEY', 'RESEND&#95;API_KEY',
    'file:///local', 'X-Amz-Signature=', 'data:text/plain,CONTACT%5FTO',
    'data:text/plain;base64,' + Buffer.from('CONTACT_FROM').toString('base64')
  ]) assert.throws(() => checkText(value))
  for (const value of ['image\u0000Exif', 'caBX', 'JUMBF']) {
    assert.throws(() => inspect(Buffer.from(value), true))
  }
  assert.throws(() => inspect(Buffer.alloc(maxBytes + 1), false))
  assert.doesNotThrow(() => checkText('Codex, Claude and ChatGPT. Find an authority.'))
})

test('public files match the served assets and public routes contain only public data', async t => {
  const statistics = openStatistics(':memory:')
  const app = createApp({ publicURL: 'https://example.org', statistics, contact: async () => 202 })
  app.listen(0, '127.0.0.1')
  await once(app, 'listening')
  t.after(() => { app.close(); statistics.close() })
  const origin = 'http://127.0.0.1:' + app.address().port
  const files = readdirSync(new URL('../public/', import.meta.url), { withFileTypes: true })
  for (const file of files) {
    checkText(file.name)
    assert.ok(file.isFile() && !file.isSymbolicLink())
    const size = statSync(new URL('../public/' + file.name, import.meta.url)).size
    assert.ok(size > 0 && size <= maxBytes)
    const result = await fetch(origin + '/' + file.name)
    assert.equal(result.status, 200, file.name)
    const bytes = Buffer.from(await result.arrayBuffer())
    assert.equal(bytes.length, size)
    const type = result.headers.get('content-type')
    const binary = ['image/webp', 'image/png', 'image/x-icon', 'font/woff2', 'video/webm', 'video/mp4'].includes(type)
    inspect(bytes, binary)
  }

  const paths = ['/', '/health', '/api/statistics', '/robots.txt', '/sitemap.xml']
  for (const page of pages) {
    for (const lang of ['en', 'bg']) {
      paths.push('/' + lang + '/' + page)
      if (page.startsWith('guide/')) paths.push('/api/guides/' + lang + '/' + page.slice(6))
    }
  }
  for (const path of paths) {
    const result = await fetch(origin + path + '?note=CONTACT_TO')
    assert.equal(result.status, 200, path)
    checkText(JSON.stringify([...result.headers]))
    inspect(Buffer.from(await result.arrayBuffer()), false)
  }
  const client = new Client({ name: 'public-check', version: '1.0.0' })
  await client.connect(new StreamableHTTPClientTransport(new URL(origin + '/mcp')))
  t.after(() => client.close())
  checkText(JSON.stringify(await client.listTools()))
  const { resources } = await client.listResources()
  for (const { uri } of resources) {
    const { contents } = await client.readResource({ uri })
    for (const { text, _meta } of contents) {
      inspect(Buffer.from(text), false)
      checkText(JSON.stringify(_meta))
    }
  }
})

test('the player can seek without reading past the file', async t => {
  const data = readFileSync(new URL('../public/story-en.webm', import.meta.url))
  const size = data.length
  const last = data.subarray(-2)
  const statistics = openStatistics(':memory:')
  const app = createApp({ publicURL: 'https://example.org', statistics })
  app.listen(0, '127.0.0.1')
  await once(app, 'listening')
  t.after(() => { app.close(); statistics.close() })
  const url = `http://127.0.0.1:${app.address().port}/story-en.webm`
  const empty = Buffer.alloc(0)
  for (const [range, status, expected] of [
    ['bytes=1-3', 206, data.subarray(1, 4)], [`bytes=${size - 2}-`, 206, last],
    ['bytes=-2', 206, last], [`bytes=${size - 2}-${size + 9}`, 206, last],
    [`bytes=${size}-`, 416, empty], ['bytes=-0', 416, empty], ['bytes=7-2', 416, empty],
    ['bytes=0-1,4-6', 200, data]
  ]) {
    const response = await fetch(url, { headers: { range } })
    assert.equal(response.status, status)
    assert.equal(response.headers.get('content-type'), 'video/webm')
    assert.equal(response.headers.get('content-length'), String(expected.length))
    if (status === 416) assert.equal(response.headers.get('content-range'), `bytes */${size}`)
    assert.ok(expected.equals(Buffer.from(await response.arrayBuffer())), range)
  }
  const head = await fetch(url, { method: 'HEAD' })
  assert.equal(head.status, 200)
  assert.equal(head.headers.get('content-length'), String(size))
  assert.equal((await head.arrayBuffer()).byteLength, 0)
})
