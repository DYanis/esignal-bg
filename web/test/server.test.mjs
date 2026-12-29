import { test } from 'node:test'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { decodeHTML } from 'entities'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js'
import { createApp } from '../server.mjs'
import { openStatistics } from '../statistics.mjs'
import { pages, pluginInstalls } from '../pages.mjs'
import { topics } from '../topics.mjs'
import pkg from '../package.json' with { type: 'json' }

const publicURL = 'https://example.org'

async function listen(t, contact = null, challenge, listings) {
  const statistics = openStatistics(':memory:')
  const app = createApp({ publicURL, statistics, countries: null, contact, challenge, listings })
  app.listen(0, '127.0.0.1')
  await once(app, 'listening')
  t.after(() => {
    app.close()
    statistics.close()
  })
  return 'http://127.0.0.1:' + app.address().port
}

test('domain proof is off by default and isolated to the verification path', async t => {
  const path = '/.well-known/openai-apps-challenge'
  assert.equal((await fetch(await listen(t) + path)).status, 404)
  const proof = 'public-test-value'
  const url = await listen(t, null, proof)
  const result = await fetch(url + path)
  assert.equal(result.headers.get('cache-control'), 'no-store')
  assert.match(result.headers.get('content-type'), /^text\/plain/)
  assert.equal(await result.text(), proof)
  assert.ok(!(await (await fetch(url + '/en/')).text()).includes(proof))
  assert.throws(() => createApp({ challenge: 'two\nlines' }))
})

test('home pages show only combined plugin installs in the selected language', async t => {
  const url = await listen(t)
  assert.ok(Number.isSafeInteger(pluginInstalls) && pluginInstalls >= 0)
  for (const [lang, locale, singular, plural] of [
    ['bg', 'bg-BG', 'инсталация', 'инсталации'],
    ['en', 'en-GB', 'install', 'installs']
  ]) {
    const html = await (await fetch(url + '/' + lang + '/')).text()
    const section = html.match(/<section [^>]*id="stats"[^>]*>([\s\S]*?)<\/section>/)[1]
    const visible = decodeHTML(section.replace(/<[^>]+>/g, '')).trim()
    const unit = pluginInstalls === 1 ? singular : plural
    assert.equal(visible, pluginInstalls.toLocaleString(locale) + ' ' + unit)
  }
})

test('search and sharing details match each public page and language', async t => {
  const url = await listen(t)
  const titles = new Set()
  const descriptions = new Set()
  const readData = html => JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1])
  const [site] = readData(await (await fetch(url)).text())['@graph']
  assert.equal(site['@id'], publicURL + '/#website')
  assert.equal(site['@type'], 'WebSite')
  assert.equal(site.name, 'eSignal.bg')
  assert.equal(site.url, publicURL + '/')
  assert.deepEqual(site.inLanguage, ['bg', 'en'])

  for (const language of ['bg', 'en']) {
    const base = '/' + language + '/'
    for (const page of pages) {
      const path = base + page
      const html = await (await fetch(url + path + '?sample=1')).text()
      const title = html.match(/<title>(.+?)<\/title>/)[1]
      const description = html.match(/name="description" content="([^"]+)"/)[1]
      assert.ok(!titles.has(title) && !descriptions.has(description), path)
      titles.add(title)
      descriptions.add(description)
      assert.ok(html.includes(`property="og:title" content="${title}"`))
      assert.ok(html.includes(`property="og:description" content="${description}"`))
      assert.ok(html.includes(`property="og:url" content="${publicURL}${path}"`))
      const locale = language === 'bg' ? 'bg_BG' : 'en_GB'
      assert.ok(html.includes(`property="og:locale" content="${locale}"`))
      const fallback = page ? '/en/' + page : '/'
      assert.ok(html.includes(`hreflang="x-default" href="${publicURL}${fallback}"`))
      const data = readData(html)
      assert.equal(data['@context'], 'https://schema.org')
      const [parent, detail] = data['@graph']
      assert.deepEqual(parent, site)
      assert.equal(detail['@type'], 'WebPage')
      assert.equal(detail['@id'], publicURL + path)
      assert.equal(detail.url, publicURL + path)
      assert.equal(detail.inLanguage, language)
      assert.equal(detail.name + ' | eSignal.bg', decodeHTML(title))
      assert.equal(detail.description, decodeHTML(description))
      assert.deepEqual(detail.isPartOf, { '@id': site['@id'] })
      const guide = page.startsWith('guide/') ? topics[page.slice(6)][language] : null
      const main = decodeHTML(html.match(/<main\b.*?<\/main>/s)[0])
      if (guide) {
        assert.ok(main.includes(detail.description), path)
        if (language === 'en') assert.ok(detail.name.includes('Bulgaria'), path)
      }
      if (guide?.links.length) {
        assert.deepEqual(detail.citation, guide.links.map(({ url, label }) => ({ '@type': 'WebPage', url, name: label })))
        for (const { url, name } of detail.citation) {
          assert.ok(main.includes(`href="${url}" rel="noreferrer">${name} `), path)
        }
      } else {
        assert.equal(detail.citation, undefined)
      }
      if (!page) {
        assert.equal(detail.breadcrumb, undefined)
        continue
      }
      assert.equal(detail.breadcrumb['@type'], 'BreadcrumbList')
      const heading = html.match(/<h1>(.*?)<\/h1>/)[1].replaceAll(/<\/?em>/g, '')
      assert.deepEqual(detail.breadcrumb.itemListElement, [
        { '@type': 'ListItem', position: 1, name: site.name, item: publicURL + base },
        { '@type': 'ListItem', position: 2, name: decodeHTML(heading), item: publicURL + path }
      ])
    }
  }
})

test('guides link related problems to the right offices in the same language', async t => {
  const url = await listen(t)
  for (const lang of ['bg', 'en']) {
    const base = '/' + lang + '/guide/'
    for (const id of Object.keys(topics)) {
      const html = await (await fetch(url + base + id)).text()
      const main = html.match(/<main\b.*?<\/main>/s)[0]
      const links = [...main.matchAll(/<a href="(\/[a-z]+\/guide\/([a-z]+))">([^<]+)/g)]
      const destinations = new Set(links.map(([, , target]) => target))
      assert.ok(destinations.size && destinations.size === links.length, id)
      assert.ok(!destinations.has(id))
      for (const [, href, target, label] of links) {
        assert.equal(href, base + target)
        assert.ok(decodeHTML(label).includes(topics[target][lang].authority))
      }
      if (id === 'consumer') assert.deepEqual(destinations, new Set(['tax', 'food', 'competition']))
      if (id === 'unsure') assert.equal(destinations.size, Object.keys(topics).length - 1)
    }
  }
})

test('the sitemap, local links, both languages and the selected topic agree', async t => {
  const url = await listen(t)
  const map = await (await fetch(url + '/sitemap.xml')).text()
  const resources = new Set()
  for (const page of pages) {
    for (const language of ['en', 'bg']) {
      const path = '/' + language + '/' + page
      const response = await fetch(url + path, { headers: { cookie: 'esignal_lang=bg' } })
      const html = await response.text()
      assert.equal(response.status, 200, path)
      assert.equal(response.headers.get('content-language'), language)
      assert.ok(html.includes('lang="' + language + '"'))
      assert.ok(html.includes(' | eSignal.bg</title>'))
      assert.ok(html.includes('property="og:site_name" content="eSignal.bg"'))
      const brand = html.match(/<a class="brand".*?<\/a>/s)?.[0]
      assert.ok(brand?.includes('aria-label="eSignal.bg"'))
      assert.match(brand, /<svg class="brand-bird"[^>]*aria-hidden="true"[^>]*focusable="false"/)
      assert.match(brand, /<\/svg>eSignal<span>\.bg<\/span>/)
      assert.ok(brand.includes('class="far-wing"') && brand.includes('class="near-wing"'))
      const folds = [...html.matchAll(/id="(bird-[^"]+)"/g)].map(match => match[1])
      assert.equal(new Set(folds).size, folds.length)
      for (const [, ref] of brand.matchAll(/#(bird-[\w-]+)/g)) assert.ok(folds.includes(ref), ref)
      assert.ok(html.includes('rel="canonical" href="' + publicURL + path + '"'))
      assert.ok(map.includes('<loc>' + publicURL + path + '</loc>'))
      for (const locale of ['bg', 'en']) {
        assert.ok(html.includes('hreflang="' + locale + '" href="' + publicURL + '/' + locale + '/' + page + '"'))
        const name = locale === 'bg' ? 'Български' : 'English'
        const link = html.match(new RegExp(`<a [^>]*data-language="${locale}"[^>]*>.*?</a>`, 's'))?.[0]
        assert.ok(link?.includes(`href="/${locale}/${page}"`))
        const code = locale === 'bg' ? 'БГ' : 'EN'
        assert.ok(link.includes(`aria-label="${code} (${name})"`))
        assert.ok(link.includes(`<span>${code}</span>`))
        assert.ok(link.includes(`title="${name}"`))
        assert.equal(link.includes('aria-current="true"'), locale === language)
        assert.match(link, /<svg [^>]*aria-hidden="true"/)
      }
      for (const match of html.matchAll(/(?:href|src)="(\/[^"#]*)/g)) resources.add(match[1])
      assert.equal((html.match(/<h1>/g) ?? []).length, 1)
      if (!page) {
        const cards = [...html.matchAll(/<a class="topic ([a-z]+)"[^>]*>(.*?)<\/a>/gs)]
        assert.deepEqual(cards.map(match => match[1]), Object.keys(topics))
        for (const [, id, card] of cards) {
          assert.match(card, /class="badge"><svg [^>]+aria-hidden="true"/)
          assert.ok(card.includes('fill="url(#ink-' + id + ')"'))
          assert.ok(card.includes('id="ink-' + id + '"'))
        }
      }
      if (page === 'support') assert.ok(!html.includes('id="feedback"'))
    }
  }
  for (const path of resources) {
    const response = await fetch(url + path, { method: 'HEAD' })
    assert.equal(response.status, 200, path)
    assert.equal(await response.text(), '')
  }
  const home = await fetch(url, { headers: { cookie: 'esignal_lang=en' } })
  assert.equal(home.headers.get('content-language'), 'en')
  assert.equal(home.headers.get('cache-control'), 'no-store')
  assert.equal(home.headers.get('set-cookie'), null)
  for (const lang of ['bg', 'en']) {
    const missing = await fetch(url + '/' + lang + '/guide/missing')
    assert.equal(missing.status, 404)
    assert.equal(missing.headers.get('content-language'), lang)
    assert.ok((await missing.text()).includes(`href="/${lang}/"`))
  }
  for (const path of ['/bg/guide/constructor', '/server.mjs', '/user-country.mmdb', '/api/guides/en/constructor']) {
    assert.equal((await fetch(url + path)).status, 404, path)
  }
})

test('the home stylesheet links to both local flight paths as SVG images', async t => {
  const url = await listen(t)
  const html = await (await fetch(url + '/bg/')).text()
  const stylesheet = html.match(/<link rel="stylesheet" href="(\/site\.css[^"]*)"/)[1]
  const css = await (await fetch(url + stylesheet)).text()
  for (const path of ['/flight-path.svg', '/flight-path-mobile.svg']) {
    assert.ok(css.includes(path), path)
    const image = await fetch(url + path)
    assert.equal(image.status, 200, path)
    assert.equal(image.headers.get('content-type'), 'image/svg+xml')
    assert.match(await image.text(), /^<svg\b/)
  }
})

test('the home videos share a local playlist with two seekable formats and a text alternative', async t => {
  const url = await listen(t)
  for (const language of ['bg', 'en']) {
    const home = await (await fetch(`${url}/${language}/`)).text()
    assert.match(home, /<svg class="skeleton" aria-hidden="true"[^>]*>/)
    const video = home.match(/<video (.*?)<\/video>/s)[1]
    assert.doesNotMatch(home, /data-scenes=/)
    assert.doesNotMatch(video, /autoplay|loop/)
    for (const attribute of ['muted', 'playsinline', 'preload="none"', 'aria-describedby="story-text"']) {
      assert.ok(video.includes(attribute), attribute)
    }
    const film = '/story-' + language
    const revision = home.match(/data-revision="(\?v=\d+)"/)[1]
    assert.ok(home.includes(`<a class="still" href="${film}.mp4${revision}"`))
    assert.ok(home.includes(`<img src="${film}-start.webp${revision}"`))
    assert.ok(video.includes(`poster="${film}-start.webp${revision}"`))
    const caption = home.match(/<figcaption [^>]+id="story-text">([^<]+)<\/figcaption>/)[1]
    assert.ok(caption.includes('ChatGPT'))
    assert.ok(caption.includes('@eSignal.bg'))
    assert.ok(caption.includes(language === 'bg' ? 'плъгинът се инсталира в ChatGPT' : 'the plugin installs in ChatGPT'))
    assert.ok(caption.includes(language === 'bg' ? 'показва готовия сигнал в чата' : 'shows the report in the chat'))
    assert.ok(caption.includes(language === 'bg' ? 'изпраща сигнала и при желание следи за отговор' : 'the assistant sends it and checks for replies on request'))
    assert.ok(caption.includes(language === 'bg' ? 'непоискан ремонт в сервиз' : 'an unauthorised car repair'))
    assert.ok(caption.includes(language === 'bg' ? 'отказан документ за ремонт на жилище' : 'a contractor refusing proof of payment'))
    assert.ok(caption.includes(language === 'bg' ? 'кола, спряла на пешеходната пътека пред The Mall' : 'a car stopped on a crosswalk outside The Mall'))
    assert.match(home, /data-chat-start="6\.3"/)
    assert.doesNotMatch(home, /class="playback"/)
    assert.match(home, /<button class="film" type="button" hidden aria-label="[^"]+" aria-describedby="story-text"><\/button>/)
    const films = home.match(/data-films="([^"]+)"/)[1].split(' ')
    const names = ['story', 'story-candy', 'story-garage', 'story-berries', 'story-restaurant', 'story-lounge', 'story-renovation']
    assert.deepEqual(films, names.map(name => `/${name}-${language}`))
    for (const frame of ['start', 'next']) {
      const still = await fetch(`${url}${film}-${frame}.webp${revision}`, { method: 'HEAD' })
      assert.equal(still.status, 200)
      assert.equal(still.headers.get('content-type'), 'image/webp')
    }
    for (const item of films) {
      for (const type of ['mp4', 'webm']) {
        const file = `${item}.${type}${revision}`
        assert.equal(video.includes(`src="${file}" type="video/${type}"`), item === film)
        const part = await fetch(url + file, { headers: { range: 'bytes=0-15' } })
        assert.equal(part.status, 206)
        assert.equal(part.headers.get('content-type'), 'video/' + type)
        assert.match(part.headers.get('content-range'), /^bytes 0-15\/\d+$/)
        assert.equal((await part.arrayBuffer()).byteLength, 16)
      }
    }
  }
})

test('setup and guides show one scene and the same swallow over 27 distinct local illustrations', async t => {
  const url = await listen(t)
  let sources
  for (const page of ['install', ...Object.keys(topics).map(id => 'guide/' + id)]) {
    let order
    for (const language of ['bg', 'en']) {
      const html = await (await fetch(`${url}/${language}/${page}`)).text()
      const art = html.match(/<div class="city" aria-hidden="true" data-scenes="([^"]+)">(.+?)<\/div>/s)
      const paths = art[1].split(' ')
      assert.match(art[2], /<svg class="skeleton" aria-hidden="true"[^>]*>/)
      assert.equal(paths.length, 27)
      assert.equal(new Set(paths).size, paths.length)
      assert.equal((art[2].match(/class="scene"/g) ?? []).length, 1)
      assert.ok(art[2].includes('class="scene" src="' + paths[0] + '"'))
      assert.match(art[2], /class="swallow" src="\/swallow.webp"/)
      assert.doesNotMatch(art[2], /<button|<a |<select|<[^>]+>[^<]*\p{Letter}[^<]*</u)
      order ??= paths
      sources ??= new Set(paths)
      assert.deepEqual(paths, order)
      assert.deepEqual(new Set(paths), sources)
    }
  }
  const images = new Set()
  for (const path of sources) {
    assert.match(path, /^\/[a-z-]+\.webp(?:\?v=\d+)?$/)
    const response = await fetch(url + path)
    assert.equal(response.status, 200, path)
    assert.equal(response.headers.get('content-type'), 'image/webp')
    const bytes = Buffer.from(await response.arrayBuffer())
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP')
    images.add(createHash('sha256').update(bytes).digest('hex'))
  }
  assert.equal(images.size, 27)
})

test('Claude links to the published plugin while ChatGPT setup stays local', async t => {
  const plugin = 'https://claude.ai/plugins/id/daa611d9-8d5b-480a-b1f1-9c91ec28490c%40anthropic-plugin-directory'
  const url = await listen(t)
  for (const lang of ['bg', 'en']) {
    const home = await (await fetch(`${url}/${lang}/`)).text()
    assert.ok(home.includes(`href="${plugin}"`))
    assert.ok(home.includes(`href="/${lang}/install#chatgpt"`))
    const steps = await (await fetch(`${url}/${lang}/install`)).text()
    const claude = steps.match(/<section id="claude">(.+?)<\/section>/s)[1]
    assert.ok(claude.includes(`href="${plugin}"`))
    assert.ok(claude.includes('<b>Add</b>'))
    assert.doesNotMatch(claude, /\.zip/)
    assert.ok(claude.includes('href="https://claude.ai/directory/esignal-bg"'))
    assert.ok(claude.includes(lang === 'bg' ? 'За справки и подпис в PDF добавете отделно'
      : 'For guides and PDF signing, add the separate'))
  }

  for (const claude of [
    plugin.replace('claude.ai', 'claude.ai.example.org'),
    plugin.replace('daa611d9', 'baa611d9'),
    plugin + '?via=directory',
    'https://claude.ai/directory/esignal-bg'
  ]) {
    assert.throws(() => createApp({ listings: { claude } }), /Invalid claude listing/)
  }
})

test('listing settings can switch each app between setup and the directory', async t => {
  const local = await listen(t, null, null, { claude: '' })
  const chatgpt = 'https://chatgpt.com/plugins/example/app_123'
  const claude = 'https://claude.com/marketplace/plugins/example'
  const partial = await listen(t, null, null, { chatgpt, claude: '' })
  const live = await listen(t, null, null, { chatgpt, claude })
  for (const lang of ['bg', 'en']) {
    const home = await (await fetch(`${local}/${lang}/`)).text()
    const steps = await (await fetch(`${local}/${lang}/install`)).text()
    for (const id of ['chatgpt', 'claude', 'codex']) {
      assert.ok(home.includes(`href="/${lang}/install#${id}"`))
    }
    for (const id of ['chatgpt', 'claude', 'codex', 'claude-code', 'mcp']) {
      assert.ok(steps.includes(`href="#${id}"`))
      assert.ok(steps.includes(`<section id="${id}">`))
    }
    assert.match(home, /href="[^"]+#chatgpt">\s*<img [^>]*src="\/openai-white.svg"/)
    assert.match(home, /href="[^"]+#claude">\s*<img [^>]*src="\/claude.svg"/)
    assert.ok(steps.includes('href="https://claude.ai/directory/esignal-bg"'))
    const chatgptPanel = html => html.match(/<section id="chatgpt">(.+?)<\/section>/s)[1]
    const chatSteps = chatgptPanel(steps)
    const claudeSteps = steps.match(/<section id="claude">(.+?)<\/section>/s)[1]
    assert.ok(!claudeSteps.includes('href="https://claude.ai/directory/esignal-bg"'))
    const release = 'https://github.com/DYanis/esignal-bg/releases/download/v' + pkg.version
    assert.ok(chatSteps.includes(release + '/esignal-bg-openai-' + pkg.version + '.zip"'))
    assert.ok(claudeSteps.includes(release + '/esignal-bg-claude-' + pkg.version + '.zip"'))
    const one = await (await fetch(`${partial}/${lang}/`)).text()
    assert.ok(one.includes(`href="${chatgpt}"`))
    assert.ok(one.includes(`href="/${lang}/install#claude"`))
    const fullDownload = lang === 'bg' ? 'пълната версия от GitHub' : 'full plugin from GitHub'
    assert.ok(claudeSteps.includes(fullDownload))
    assert.ok(!chatSteps.includes(fullDownload))
    assert.ok(chatSteps.includes('@eSignal.bg'))
    assert.ok(!claudeSteps.includes('@eSignal.bg'))
    for (const page of ['', 'install']) {
      const both = await (await fetch(`${live}/${lang}/${page}`)).text()
      assert.ok(both.includes(`href="${chatgpt}"`))
      assert.ok(both.includes(`href="${claude}"`))
      assert.doesNotMatch(both, /ZIP|\.zip/)
      assert.ok(!both.includes(fullDownload))
      if (page === 'install') assert.ok(chatgptPanel(both).includes('@eSignal.bg'))
    }
  }
  assert.throws(() => createApp({ listings: { claude: chatgpt } }), /Invalid claude listing/)
  assert.throws(() => createApp({ listings: { chatgpt: 'https://chatgpt.com.example.org/plugins/example' } }))
})

test('emergency advice stays visible in the guides and public tools', async t => {
  const url = await listen(t)
  for (const language of ['bg', 'en']) {
    for (const id of ['parking', 'driving', 'health', 'food', 'unsure']) {
      const guide = await (await fetch(`${url}/api/guides/${language}/${id}`)).json()
      const html = await (await fetch(`${url}/${language}/guide/${id}`)).text()
      assert.match(guide.note, /\b112\b/, id)
      assert.ok(html.includes(guide.note), id)
    }
  }
})

test('each step has a distinct decorative icon that stays the same in both languages', async t => {
  const url = await listen(t)
  for (const [id, topic] of Object.entries(topics)) {
    const icons = {}
    for (const language of ['bg', 'en']) {
      const html = await (await fetch(`${url}/${language}/guide/${id}`)).text()
      assert.ok(!html.includes(topic[language].prompt))
      assert.doesNotMatch(html, /class="copybox"/)
      for (const link of topic[language].links) {
        assert.equal(html.split(`href="${link.url}"`).length, 2, link.url)
      }
      if (id === 'consumer') {
        assert.match(html, /class="button primary" href="https:\/\/kzp.bg\/bg\/signals"/)
        assert.match(html, /class="follow">.*?href="https:\/\/kzp.bg\/bg\/kakvo-se-sluchva-sled-podavane-na-zhalba-signal"/s)
      }
      const list = html.match(/<ul class="checklist">(.+?)<\/ul>/s)[1]
      icons[language] = Array.from(list.matchAll(/<li>(<svg[^>]*aria-hidden="true".+?<\/svg>)/gs), m => m[1])
      assert.equal(icons[language].length, topic[language].requirements.length, id)
      assert.equal(new Set(icons[language]).size, icons[language].length, id)
    }
    assert.deepEqual(icons.bg, icons.en, id)
  }
})

test('contact is same-origin only, requires JSON and cannot act as an arbitrary mail relay', async t => {
  let calls = 0
  const url = await listen(t, async () => { calls++; return 202 })
  const post = (path, body = '{}', origin = publicURL, type = 'application/json') =>
    fetch(url + path, { method: 'POST', headers: { origin, 'content-type': type }, body })
  assert.ok((await (await fetch(url + '/bg/support')).text()).includes('id="feedback"'))
  assert.equal((await post('/contact', '{}', 'https://other.invalid')).status, 403)
  assert.equal((await post('/contact', '{}', publicURL, 'text/plain')).status, 415)
  assert.equal((await post('/contact', 'x'.repeat(13000))).status, 413)
  assert.equal((await post('/contact', '[1]')).status, 400)
  assert.equal((await post('/contact', 'invalid')).status, 400)
  assert.equal((await post('/mcp', '{}', 'null')).status, 403)
  assert.equal((await post('/en/')).status, 405)
  assert.equal((await fetch(url + '/mcp')).status, 405)
  assert.equal(calls, 0)
  assert.equal((await post('/contact')).status, 202)
  assert.equal(calls, 1)
})

test('MCP clients get the public swallow icons at their actual sizes', async t => {
  const url = await listen(t)
  const client = new Client({ name: 'icon-check', version: '1.0.0' })
  await client.connect(new StreamableHTTPClientTransport(new URL(url + '/mcp')))
  t.after(() => client.close())
  const { icons } = client.getServerVersion()
  assert.deepEqual(icons, [
    { src: publicURL + '/apple-touch-icon.png', mimeType: 'image/png', sizes: ['180x180'] },
    { src: publicURL + '/favicon-32.png', mimeType: 'image/png', sizes: ['32x32'] }
  ])
  for (const icon of icons) {
    const response = await fetch(url + new URL(icon.src).pathname)
    assert.equal(response.status, 200)
    assert.equal(response.headers.get('content-type'), icon.mimeType)
    const png = Buffer.from(await response.arrayBuffer())
    assert.equal(png.toString('hex', 0, 8), '89504e470d0a1a0a')
    assert.deepEqual(icon.sizes, [`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`])
  }
})

test('the signature pad accepts only public choices and a short-lived random PDF label', async t => {
  const url = await listen(t)
  const client = new Client({ name: 'signature-check', version: '1.0.0' })
  await client.connect(new StreamableHTTPClientTransport(new URL(url + '/mcp')))
  t.after(() => client.close())
  const { tools } = await client.listTools()
  const tool = tools.find(t => t.name === 'open_signature_pad')
  assert.equal(tool.annotations.readOnlyHint, true)
  const uri = tool._meta.ui.resourceUri
  assert.equal(tool._meta['openai/outputTemplate'], uri)
  const { contents: [resource] } = await client.readResource({ uri })
  assert.equal(resource.mimeType, 'text/html;profile=mcp-app')
  assert.deepEqual(resource._meta.ui.csp, { connectDomains: [], resourceDomains: [] })
  // Claude rejects an HTTPS site URL as its sandbox domain.
  const { resources } = await client.listResources()
  for (const item of [resources.find(r => r.uri === uri), resource]) {
    assert.equal(item._meta.ui.domain, undefined)
    assert.equal(item._meta['openai/widgetDomain'], publicURL)
  }
  assert.match(resource.text, /<canvas /)
  assert.match(resource.text, /connect-src 'none'/)
  assert.doesNotMatch(resource.text, /@font-face|<img\b/i)
  const input = {
    topic: 'parking', language: 'bg', document_code: 'ABCD-EFGH-JKLM',
    expires_at: new Date(Date.now() + 600_000).toISOString().replace(/\.\d{3}Z$/, 'Z'),
    image_allowed: true
  }
  const call = args => client.callTool({ name: tool.name, arguments: args })
  for (const language of ['bg', 'en']) {
    const data = await call({ ...input, language })
    assert.deepEqual(data.structuredContent, {
      title: topics.parking[language].title, language,
      document_code: input.document_code, expires_at: input.expires_at, allow_photo: false
    })
    assert.ok(!resource.text.includes(input.document_code))
  }
  assert.equal((await call({ ...input, allow_photo: true })).structuredContent.allow_photo, true)
  for (const change of [
    { topic: 'tax' }, { topic: 'competition' }, { topic: 'unsure' }, { image_allowed: false },
    { document_code: 'real case 1' }, { document_code: 'AAAA-BBBB-CCCC\n' },
    { expires_at: '2021-01-01T10:00:00Z' }, { expires_at: '2100-01-01T10:00:00Z' },
    { image: 'private-test-input' }, { file: 'private-test-input' }, { case_id: 'private-test-input' }
  ]) {
    const response = await call({ ...input, ...change })
    assert.equal(response.isError, true)
    assert.ok(!JSON.stringify(response).includes('private-test-input'))
  }
  assert.deepEqual((await client.callTool({ name: 'get_report_statistics', arguments: {} }))
    .structuredContent, { submitted: 0, receipts: 0 })
})

test('an MCP client can read all guides and share only an explicit count', async t => {
  const url = await listen(t)
  const client = new Client({ name: 'local-check', version: '1.0.0' })
  await client.connect(new StreamableHTTPClientTransport(new URL(url + '/mcp')))
  t.after(() => client.close())
  const server = client.getServerVersion()
  assert.equal(server.name, 'esignal-bg')
  assert.equal(server.title, 'eSignal.bg')
  assert.equal(server.version, pkg.version)
  const { tools } = await client.listTools()
  assert.deepEqual(tools.map(tool => tool.name),
    ['get_reporting_guide', 'get_report_statistics', 'share_report_count', 'open_signature_pad'])
  assert.deepEqual(tools.map(tool => tool.annotations.readOnlyHint), [true, true, false, true])
  for (const { title, annotations } of tools) {
    assert.ok(title?.trim())
    assert.equal(annotations.title, title)
  }
  const call = (name, args) => client.callTool({ name, arguments: args })
  for (const topic of Object.keys(topics)) {
    for (const language of ['bg', 'en']) {
      const data = await call('get_reporting_guide', { topic, language })
      const page = await (await fetch(url + '/api/guides/' + language + '/' + topic)).json()
      assert.deepEqual(data.structuredContent, page)
      assert.equal(data.structuredContent.prompt, topics[topic][language].prompt)
    }
  }
  const count = args => call('share_report_count', args)
  const read = async () => (await call('get_report_statistics', {})).structuredContent
  for (const args of [
    { outcome: 'submitted' }, { outcome: 'submitted', consent: false },
    { consent: true, outcome: 'draft' }, { consent: true, outcome: 'submitted', name: 'Example' },
    { consent: true, outcome: 'receipt_for_previous' }
  ]) assert.equal((await count(args)).isError, true)
  assert.deepEqual(await read(), { submitted: 0, receipts: 0 })
  const before = await (await fetch(url + '/en/')).text()
  const confirmed = await count({ consent: true, outcome: 'submitted_with_receipt' })
  assert.deepEqual(confirmed.structuredContent, { submitted: 1, receipts: 1 })
  assert.deepEqual(await read(), await (await fetch(url + '/api/statistics')).json())
  assert.equal(await (await fetch(url + '/en/')).text(), before)
  assert.equal((await call('get_reporting_guide', { topic: 'tax', language: 'en', text: 'Example' })).isError, true)
})
