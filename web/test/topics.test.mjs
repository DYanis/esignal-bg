import test from 'node:test'
import assert from 'node:assert/strict'
import { topics } from '../topics.mjs'

const hosts = {
  parking: [
    'call.sofia.bg', 'www.plovdiv.bg', 'signal.varna.bg',
    'www.burgas.bg', 'signali.obshtinaruse.bg', 'signals.starazagora.bg'
  ],
  driving: ['www.mvr.bg', 'mvr.bg'],
  consumer: ['kzp.bg'],
  tax: ['nra.bg'],
  competition: ['www.cpc.bg'],
  health: ['www.mh.government.bg', 'srzi.bg', 'mh.government.bg'],
  food: ['babh.web.egov.bg'],
  unsure: []
}

test('the eight guide keys follow the card order and have both translations', () => {
  assert.deepEqual(Object.keys(topics), Object.keys(hosts))
  for (const [key, topic] of Object.entries(topics)) {
    assert.deepEqual(Object.keys(topic).sort(), ['bg', 'en'], key)
    const { bg, en } = topic
    assert.equal(bg.requirements.length, en.requirements.length, key)
    assert.deepEqual(bg.links.map(link => link.url), en.links.map(link => link.url), key)
    for (const [index, link] of bg.links.entries()) {
      assert.notEqual(link.label, en.links[index].label, key)
    }
    for (const field of ['title', 'authority', 'heading', 'summary', 'requirements', 'note', 'prompt']) {
      assert.notDeepEqual(bg[field], en[field], key + '.' + field)
    }
  }
})

test('every guide has short card text, a checklist and a prompt that stops before sending', () => {
  const stop = { bg: 'Не изпращай нищо.', en: 'Do not send anything.' }
  for (const [key, topic] of Object.entries(topics)) {
    for (const [language, guide] of Object.entries(topic)) {
      const id = key + '.' + language
      assert.deepEqual(Object.keys(guide).sort(), [
        'authority', 'heading', 'links', 'note', 'prompt', 'requirements', 'summary', 'title'
      ], id)
      const { title, authority, heading, summary, requirements, note, links, prompt } = guide
      assert.ok(Array.isArray(requirements) && requirements.length >= 3 && requirements.length <= 5, id)
      assert.ok(Array.isArray(links), id)
      for (const link of links) {
        assert.deepEqual(Object.keys(link).sort(), ['label', 'url'], id)
        assert.equal(typeof link.url, 'string', id)
      }
      const labels = links.map(link => link.label)
      for (const text of [title, authority, heading, summary, ...requirements, note, ...labels, prompt]) {
        assert.equal(typeof text, 'string', id)
        assert.ok(text && text.trim() === text, id)
      }
      assert.ok(title.length <= 20 && authority.length <= 16, id)
      assert.ok(prompt.endsWith(stop[language]), id)
    }
  }
})

test('links go directly to the official sites for each topic without tracking or credentials', () => {
  for (const [key, { bg }] of Object.entries(topics)) {
    const destinations = new Set()
    const sites = new Set()
    for (const link of bg.links) {
      const url = new URL(link.url)
      assert.equal(url.origin, 'https://' + url.hostname, key)
      assert.equal(url.href, url.origin + url.pathname, key)
      if (!['signal.varna.bg', 'signali.obshtinaruse.bg'].includes(url.hostname)) {
        assert.notEqual(url.pathname, '/', key)
      }
      sites.add(url.hostname)
      destinations.add(url.href)
    }
    assert.deepEqual(sites, new Set(hosts[key]), key)
    assert.equal(destinations.size, bg.links.length, key)
  }
})

test('traffic reports have separate routes for the national directory, Sofia city and Sofia Province', () => {
  const sections = topics.driving.bg.links.map(link => new URL(link.url).pathname.split('/')[1])
  assert.deepEqual(sections, ['opp', 'sdvr', 'sofia'])
})
