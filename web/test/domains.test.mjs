import { test } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { request } from 'node:http'
import { text } from 'node:stream/consumers'
import { createApp } from '../server.mjs'
import { openStatistics } from '../statistics.mjs'
import { pages } from '../pages.mjs'

const site = 'https://esignal.bg'
const www = 'https://www.esignal.bg'
const railway = 'https://esignal-bg-production.up.railway.app'

async function listen(t, publicURL = railway, contact, siteChallenge) {
  const statistics = openStatistics(':memory:')
  const app = createApp({ publicURL, statistics, contact, challenge: 'test-proof', siteChallenge })
  app.listen(0, '127.0.0.1')
  await once(app, 'listening')
  t.after(() => { app.close(); statistics.close() })

  // Send the public Host header to the local server without resolving any public name.
  return async (domain, path, headers = {}, body, method = body ? 'POST' : 'GET') => {
    const req = request({
      host: '127.0.0.1', port: app.address().port, method, path,
      headers: { host: new URL(domain).host, 'content-type': 'application/json', ...headers }
    })
    req.end(body && JSON.stringify(body))
    const [res] = await once(req, 'response')
    return { status: res.statusCode, headers: res.headers, body: await text(res) }
  }
}

test('each MCP host serves only its own OpenAI domain proof', async t => {
  const path = '/.well-known/openai-apps-challenge'
  const read = await listen(t, railway, null, 'site-proof')
  const proof = await read(site, path, { 'x-forwarded-host': new URL(railway).host })
  assert.equal(proof.status, 200)
  assert.equal(proof.body, 'site-proof')
  assert.match(proof.headers['content-type'], /^text\/plain/)
  assert.equal(proof.headers['cache-control'], 'no-store')
  assert.equal(proof.headers['x-robots-tag'], 'noindex, noarchive')
  assert.equal((await read(site, path, { host: 'ESIGNAL.BG:443' })).body, 'site-proof')
  const old = await read(railway, path, { 'x-forwarded-host': 'esignal.bg' })
  assert.equal(old.status, 200)
  assert.equal(old.body, 'test-proof')
  for (const host of ['www.esignal.bg', 'esignal.bg.invalid', 'esignal.bg:444']) {
    assert.equal((await read(site, path, { host, 'x-forwarded-host': 'esignal.bg' })).status, 404)
  }
  const missing = await listen(t, site)
  assert.equal((await missing(site, path)).status, 404)
  assert.equal((await missing(railway, path)).body, 'test-proof')
  assert.throws(() => createApp({ siteChallenge: 'two\nlines' }), /Invalid public domain proof/)
})

test('every page uses its own language on esignal.bg and keeps the existing plugin links live', async t => {
  const read = await listen(t)
  const paths = ['bg', 'en'].flatMap(lang => pages.map(page => '/' + lang + '/' + page))
  const map = await read(railway, '/sitemap.xml')
  const locations = [...map.body.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1])
  assert.deepEqual(locations.sort(), paths.map(path => site + path).sort())
  assert.ok((await read(site, '/robots.txt')).body.includes('Sitemap: ' + site + '/sitemap.xml'))
  for (const path of paths) {
    const publisher = path.startsWith('/bg/') ? 'Издател за ChatGPT е Mentorsko Ltd.' : 'ChatGPT publisher · Mentorsko Ltd.'
    for (const origin of [site, railway]) {
      const { status, body } = await read(origin, path, { cookie: 'esignal_lang=bg' })
      assert.equal(status, 200, origin + path)
      const credit = body.match(/<footer>[\s\S]*?<p>([\s\S]*?)<\/p>/)?.[1]
      assert.ok(credit?.includes('DYanis') && credit.includes(publisher), origin + path)
      assert.ok(body.includes('rel="canonical" href="' + site + path + '"'))
      for (const lang of ['bg', 'en']) {
        assert.ok(body.includes('hreflang="' + lang + '" href="' + site + '/' + lang + path.slice(3) + '"'))
      }
      assert.ok(body.includes('property="og:url" content="' + site + path + '"'))
      const data = JSON.parse(body.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1])
      assert.equal(data['@graph'][1].url, site + path)
      assert.ok(!body.includes(railway), path)
      if (path.endsWith('/install')) assert.ok(body.includes(site + '/mcp'))
    }
    const redirect = await read(www, path + '?ref=guide')
    assert.equal(redirect.status, 308)
    assert.equal(redirect.headers.location, site + path + '?ref=guide')
  }
  assert.equal((await read(railway, '/.well-known/openai-apps-challenge')).body, 'test-proof')
  assert.equal((await read(railway, '/favicon-32.png')).status, 200)
  const guide = await read(railway, '/api/guides/en/consumer')
  assert.equal(JSON.parse(guide.body).guide, site + '/en/guide/consumer')
})

test('www redirects only known pages and never trusts a supplied destination', async t => {
  const read = await listen(t, site)
  assert.equal((await read(www, '/')).headers.location, site + '/')
  const short = await read(www, '/bg?next=//other.invalid', {}, undefined, 'HEAD')
  assert.equal(short.headers.location, site + '/bg/?next=//other.invalid')
  assert.equal((await read(www, '/en/missing')).status, 404)
  assert.equal((await read(www, '//other.invalid')).status, 404)
  assert.equal((await read(www, '/health')).status, 200)
  assert.equal((await read(www, '/en/', {}, {})).status, 405)
  const result = await read(site, '/bg/', { 'x-forwarded-host': 'www.esignal.bg' })
  assert.equal(result.status, 200)
})

test('feedback is limited to the matching HTTPS site and other deployments stay isolated', async t => {
  let calls = 0
  const contact = async () => { calls++; return 202 }
  const read = await listen(t, railway, contact)
  for (const origin of [site, www, railway]) {
    assert.equal((await read(origin, '/contact', { origin }, {})).status, 202)
  }
  for (const origin of [null, 'null', 'http://esignal.bg', site + ':444', site + '.invalid', www, railway]) {
    const headers = origin ? { origin } : {}
    assert.equal((await read(site, '/contact', headers, {})).status, 403)
    if (origin) assert.equal((await read(site, '/mcp', headers, {})).status, 403)
  }
  const wrongHost = await read('https://other.invalid', '/contact', { origin: site, 'x-forwarded-host': 'esignal.bg' }, {})
  assert.equal(wrongHost.status, 403)
  const other = await listen(t, 'https://example.org', contact)
  assert.equal((await other(site, '/contact', { origin: site }, {})).status, 403)
  assert.equal((await other(www, '/bg/')).status, 200)
  assert.equal(calls, 3)
})

test('MCP works with older clients and always points to the icons on esignal.bg', async t => {
  const read = await listen(t)
  const init = {
    jsonrpc: '2.0', id: 1, method: 'initialize',
    params: { protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: 'test', version: '1' } }
  }
  for (const origin of [undefined, railway, site, www]) {
    const headers = { accept: 'application/json, text/event-stream' }
    if (origin) headers.origin = origin
    const response = await read(origin || railway, '/mcp', headers, init)
    assert.equal(response.status, 200)
    const { icons } = JSON.parse(response.body).result.serverInfo
    assert.deepEqual(icons.map(icon => icon.src), [site + '/apple-touch-icon.png', site + '/favicon-32.png'])
  }
})
