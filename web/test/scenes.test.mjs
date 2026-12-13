import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'

const script = readFileSync(new URL('../public/site.js', import.meta.url), 'utf8')

function homePage() {
  let observe, tick
  const loaded = []
  const motion = { matches: false }
  const connection = { saveData: false }
  class Image {
    async decode() { loaded.push(this.src) }
    after() {}
    animate() { return { finished: Promise.resolve() } }
    remove() {}
  }
  class IntersectionObserver {
    constructor(callback) { observe = callback }
    observe(element) { assert.equal(element, city) }
  }
  const city = { dataset: { scenes: 'first second third' }, querySelector: () => new Image(), animate() {} }
  const document = {
    hidden: false, documentElement: { lang: 'bg' }, addEventListener() {},
    querySelector: selector => selector === '[data-scenes]' ? city : null,
    querySelectorAll: () => [], getElementById: () => null
  }
  runInNewContext(script, {
    document, window: { IntersectionObserver, addEventListener() {} }, navigator: { connection },
    IntersectionObserver, Image, matchMedia: () => motion, setInterval: callback => { tick = callback }
  })
  const visibility = (...events) => observe(events.map(isIntersecting => ({ isIntersecting })))
  return { visibility, tick, loaded, document, motion, connection }
}

test('the most recent visibility event controls whether the next scene loads', async () => {
  const { visibility, tick, loaded } = homePage()
  visibility(true)
  await tick()
  assert.deepEqual(loaded, ['second'])
  visibility(true, false)
  await tick()
  assert.deepEqual(loaded, ['second'])
  visibility(false, true)
  await tick()
  assert.deepEqual(loaded, ['second', 'third'])
})

test('paused scenes use no data and resume at the next illustration', async () => {
  const { visibility, tick, loaded, document, motion, connection } = homePage()
  visibility(true)
  for (const [object, key] of [[document, 'hidden'], [motion, 'matches'], [connection, 'saveData']]) {
    object[key] = true
    await tick()
    object[key] = false
  }
  assert.deepEqual(loaded, [])
  await tick()
  await tick()
  await tick()
  assert.deepEqual(loaded, ['second', 'third', 'first'])
})
