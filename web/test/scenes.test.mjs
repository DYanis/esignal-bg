import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'

const script = readFileSync(new URL('../public/site.js', import.meta.url), 'utf8')

function cityPage() {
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
  const { visibility, tick, loaded } = cityPage()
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
  const { visibility, tick, loaded, document, motion, connection } = cityPage()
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

function player(sessionStorage) {
  let observe
  let plays = 0
  let label
  let loadingCover = false
  const motion = new EventTarget()
  const connection = new EventTarget()
  const button = Object.assign(new EventTarget(), {
    hidden: true, isConnected: true,
    append(node) { assert.equal(node, image) },
    replaceWith(node) { assert.equal(node, image); this.isConnected = false },
    setAttribute(name, value) { if (name === 'aria-label') label = value }
  })
  const image = Object.assign(new EventTarget(), {
    src: '/story-bg-start.webp?v=2', hidden: false, complete: true, naturalWidth: 1080,
    getAttribute(name) { return this[name] },
    before() { video.isConnected = true }
  })
  const mp4 = Object.assign(new EventTarget(), { src: '/story-bg.mp4?v=2' })
  const lastSource = Object.assign(new EventTarget(), { src: '/story-bg.webm?v=2' })
  const loaded = []
  const video = Object.assign(new EventTarget(), {
    paused: true, ended: false, currentTime: 0, poster: image.src, querySelectorAll: () => [mp4, lastSource],
    load() {
      assert.ok(this.isConnected)
      this.ended = false
      this.currentTime = Number(mp4.src.split('#t=')[1] ?? 0)
      loaded.push([mp4.src, lastSource.src, this.poster])
    },
    isConnected: false,
    remove() { this.isConnected = false },
    async play() {
      assert.ok(this.isConnected)
      plays++
      this.paused = false
      this.dispatchEvent(new Event('play'))
      if (!this.waiting) this.dispatchEvent(new Event('playing'))
    },
    pause() {
      this.paused = true
      this.dispatchEvent(new Event('pause'))
    }
  })
  const elements = {
    button,
    '.still': { querySelector: () => image, replaceWith(node) { assert.equal(node, button) } },
    template: { content: { querySelector: () => video } }
  }
  const story = {
    dataset: { revision: '?v=2', chatStart: '6.3', films: '/story-bg /story-candy-bg /story-restaurant-bg' },
    toggleAttribute(name, value) {
      assert.equal(name, 'data-loading-cover')
      loadingCover = value
    },
    querySelector: selector => elements[selector]
  }
  const document = Object.assign(new EventTarget(), {
    documentElement: { lang: 'bg' }, readyState: 'complete',
    querySelector: selector => selector === '.story' ? story : null,
    querySelectorAll: () => [], getElementById: () => null
  })
  class IntersectionObserver {
    constructor(callback) { observe = callback }
    observe(element) { assert.equal(element, story) }
    disconnect() { observe = () => {} }
  }
  const window = Object.assign(new EventTarget(), { IntersectionObserver })
  runInNewContext(script, {
    document, window, sessionStorage, navigator: { connection },
    IntersectionObserver, matchMedia: () => motion
  })
  return {
    motion, connection, document, video, button, lastSource, image, loaded,
    showingSkeleton: () => loadingCover,
    finishPage() {
      document.readyState = 'complete'
      window.dispatchEvent(new Event('load'))
    },
    restore: () => window.dispatchEvent(Object.assign(new Event('pageshow'), { persisted: true })),
    end() {
      video.ended = true
      video.pause()
      video.dispatchEvent(new Event('ended'))
    },
    visible: isIntersecting => observe([{ isIntersecting }]),
    click: () => button.dispatchEvent(new Event('click')),
    status: () => ({ posterVisible: !image.hidden, plays, paused: video.paused, label })
  }
}

test('errors in the inactive template leave the poster and controls available', () => {
  for (const manual of [false, true]) {
    const p = player()
    p.motion.matches = manual
    p.lastSource.dispatchEvent(new Event('error'))
    p.video.dispatchEvent(new Event('error'))
    assert.equal(p.button.hidden, false)
    assert.deepEqual(p.loaded, [])
    assert.ok(p.status().posterVisible)
    p.visible(true)
    if (manual) {
      assert.equal(p.status().plays, 0)
      p.click()
    }
    assert.equal(p.status().plays, 1)
    assert.deepEqual(p.loaded, [['/story-bg.mp4?v=2', '/story-bg.webm?v=2', '/story-bg-start.webp?v=2']])
    assert.equal(p.status().label, 'Пауза')
  }
})

test('reduced motion and data saving keep the video out of the page until a click', () => {
  for (const mode of ['motion', 'connection']) {
    const p = player()
    if (mode === 'motion') p.motion.matches = true
    else p.connection.saveData = true
    p.visible(true)
    assert.ok(p.status().posterVisible)
    assert.equal(p.status().plays, 0)
    assert.deepEqual(p.loaded, [])
    p.click()
    assert.deepEqual(p.status(), { posterVisible: false, plays: 1, paused: false, label: 'Пауза' })
    assert.equal(p.image.src, '/story-bg-start.webp?v=2')
  }
})

test('a click before the first visibility update still plays the video', () => {
  for (const mode of ['motion', 'connection']) {
    const p = player()
    p.motion.matches = mode === 'motion'
    p.connection.saveData = mode === 'connection'
    p.image.complete = false
    p.video.waiting = true
    p.click()
    p.visible(true)
    assert.ok(!p.video.paused)
    p.connection.dispatchEvent(new Event('change'))
    assert.ok(p.showingSkeleton())
    assert.ok(!p.video.paused)
    p.video.dispatchEvent(new Event('playing'))
    assert.ok(!p.showingSkeleton())
    assert.equal(p.status().plays, 1)
    p.visible(false)
    p.visible(true)
    assert.ok(p.video.paused)
  }
})

test('network speed changes leave manual playback alone, but turning on data saving pauses it', () => {
  for (const mode of ['motion', 'connection', 'normal']) {
    const p = player()
    p.motion.matches = mode === 'motion'
    p.connection.saveData = mode === 'connection'
    p.visible(true)
    if (mode !== 'normal') p.click()
    p.connection.dispatchEvent(new Event('change'))
    assert.equal(p.status().paused, false, mode)
    assert.equal(p.status().plays, 1)

    if (mode === 'normal') {
      p.connection.saveData = true
      p.connection.dispatchEvent(new Event('change'))
      assert.ok(p.status().paused)
      p.connection.saveData = false
      p.connection.dispatchEvent(new Event('change'))
      assert.equal(p.status().plays, 2)
    }
  }
})

test('the movie pauses out of view, respects a manual pause and falls back to the still on failure', () => {
  const p = player()
  p.visible(true)
  p.visible(false)
  assert.ok(p.video.paused)
  p.visible(true)
  assert.equal(p.status().plays, 2)
  p.click()
  p.visible(false)
  p.visible(true)
  assert.ok(p.video.paused)
  assert.equal(p.status().label, 'Пусни видеото')
  p.click()
  p.document.hidden = true
  p.document.dispatchEvent(new Event('visibilitychange'))
  assert.ok(p.video.paused)
  p.lastSource.dispatchEvent(new Event('error'))
  p.document.hidden = false
  p.document.dispatchEvent(new Event('visibilitychange'))
  assert.ok(p.status().posterVisible)
  assert.ok(!p.button.isConnected)
  assert.equal(p.status().plays, 3)
})

test('the cover stays up until each movie plays, including a slow change of source', () => {
  const p = player()
  p.video.waiting = true
  p.visible(true)
  assert.ok(p.status().posterVisible)
  p.video.dispatchEvent(new Event('playing'))
  assert.ok(!p.status().posterVisible)

  p.end()
  assert.equal(p.image.src, '/story-bg-next.webp?v=2')
  assert.ok(p.status().posterVisible)
  p.click()
  assert.ok(p.status().posterVisible)
  p.click()
  p.video.dispatchEvent(new Event('playing'))
  assert.ok(!p.status().posterVisible)
  p.video.dispatchEvent(new Event('error'))
  p.video.dispatchEvent(new Event('playing'))
  assert.ok(p.status().posterVisible)
  assert.equal(p.image.src, '/story-bg.webp?v=2')
})

test('preparing the next cover waits for both the page and the first video', () => {
  for (const first of ['page', 'video']) {
    const p = player()
    p.document.readyState = 'interactive'
    if (first === 'page') p.finishPage()
    else p.visible(true)
    assert.equal(p.image.src, '/story-bg-start.webp?v=2')
    if (first === 'page') p.visible(true)
    else p.finishPage()
    assert.equal(p.image.src, '/story-bg-next.webp?v=2')
  }
})

test('a partial chat cover stays behind the skeleton until the image or video is ready', () => {
  for (const first of ['image', 'video']) {
    const p = player()
    p.visible(true)
    assert.equal(p.image.src, '/story-bg-next.webp?v=2')
    p.image.complete = false
    p.video.waiting = true
    p.end()
    assert.ok(p.showingSkeleton())
    if (first === 'video') {
      p.video.dispatchEvent(new Event('playing'))
      assert.ok(!p.showingSkeleton())
    }
    p.image.complete = true
    p.image.dispatchEvent(new Event('load'))
    assert.ok(!p.showingSkeleton())
    assert.equal(p.status().posterVisible, first === 'image')
    if (first === 'image') p.video.dispatchEvent(new Event('playing'))
    assert.ok(!p.status().posterVisible)
  }
})

test('a broken cover cannot hold up the next chat', () => {
  const p = player()
  p.visible(true)
  p.image.naturalWidth = 0
  p.image.dispatchEvent(new Event('error'))
  assert.ok(!p.showingSkeleton())
  p.video.waiting = true
  p.end()
  assert.ok(p.showingSkeleton())
  p.video.dispatchEvent(new Event('playing'))
  assert.ok(!p.showingSkeleton())
  assert.ok(!p.status().posterVisible)
})

test('only the first film on the page plays setup, including across full loops', () => {
  const p = player()
  p.visible(true)
  p.visible(false)
  p.visible(true)
  assert.equal(p.loaded.length, 1)
  p.end()
  p.end()
  p.end()
  assert.deepEqual(p.loaded, [
    ['/story-bg.mp4?v=2', '/story-bg.webm?v=2', '/story-bg-start.webp?v=2'],
    ['/story-candy-bg.mp4?v=2#t=6.3', '/story-candy-bg.webm?v=2#t=6.3', '/story-bg-next.webp?v=2'],
    ['/story-restaurant-bg.mp4?v=2#t=6.3', '/story-restaurant-bg.webm?v=2#t=6.3', '/story-bg-next.webp?v=2'],
    ['/story-bg.mp4?v=2#t=6.3', '/story-bg.webm?v=2#t=6.3', '/story-bg-next.webp?v=2']
  ])
  assert.equal(p.status().label, 'Пауза')
})

function tab(saved = null) {
  return {
    getItem(key) {
      assert.equal(key, 'esignal.nextStory')
      return saved
    },
    setItem(key, value) {
      assert.equal(key, 'esignal.nextStory')
      saved = value
    }
  }
}

test('each visit starts with setup, then shows the next story saved in the tab', () => {
  const storage = tab()
  for (const [file, next] of [
    ['/story-bg.mp4?v=2', '1'],
    ['/story-candy-bg.mp4?v=2', '2'],
    ['/story-restaurant-bg.mp4?v=2', '0'],
    ['/story-bg.mp4?v=2', '1']
  ]) {
    const p = player(storage)
    p.visible(true)
    assert.deepEqual(p.loaded[0], [file, file.replace('.mp4', '.webm'), '/story-bg-start.webp?v=2'])
    assert.equal(p.video.currentTime, 0)
    assert.ok(!p.status().posterVisible)
    p.click()
    p.click()
    assert.equal(p.loaded.length, 1)
    assert.equal(storage.getItem('esignal.nextStory'), next)
  }
  const other = player(tab())
  other.visible(true)
  assert.equal(other.loaded[0][0], '/story-bg.mp4?v=2')
})

test('the setup screen stays covered when playback starts before the seek finishes', () => {
  const storage = tab('0')
  const p = player(storage)
  p.visible(true)
  p.video.waiting = true
  p.end()
  p.video.currentTime = 0
  p.video.dispatchEvent(new Event('playing'))
  assert.ok(p.status().posterVisible)
  p.video.currentTime = 0.1
  p.video.dispatchEvent(new Event('timeupdate'))
  assert.ok(p.status().posterVisible)
  assert.equal(storage.getItem('esignal.nextStory'), '1')
  p.video.currentTime = 6.3
  p.video.dispatchEvent(new Event('timeupdate'))
  assert.ok(!p.status().posterVisible)
  assert.equal(storage.getItem('esignal.nextStory'), '2')
})

test('going back after an automatic transition shows setup before the next saved chat', () => {
  const p = player(tab())
  p.visible(true)
  p.end()
  assert.equal(p.image.src, '/story-bg-next.webp?v=2')
  p.motion.matches = true
  p.restore()
  assert.ok(p.status().posterVisible)
  assert.equal(p.image.src, '/story-bg-start.webp?v=2')
  p.click()
  assert.deepEqual(p.loaded.at(-1), ['/story-restaurant-bg.mp4?v=2', '/story-restaurant-bg.webm?v=2', '/story-bg-start.webp?v=2'])
})

test('going back during a slow transition keeps the pending chat and shows setup without storage', () => {
  const blocked = () => { throw new Error('Storage disabled') }
  const p = player({ getItem: blocked, setItem: blocked })
  p.visible(true)
  p.video.waiting = true
  p.end()
  p.click()
  p.restore()
  assert.ok(p.status().paused)
  assert.equal(p.image.src, '/story-bg-start.webp?v=2')
  p.video.waiting = false
  p.click()
  assert.deepEqual(p.loaded.at(-1), ['/story-candy-bg.mp4?v=2', '/story-candy-bg.webm?v=2', '/story-bg-start.webp?v=2'])
  assert.equal(p.video.currentTime, 0)
})

test('only actual playback advances the tab, including on a return through history', () => {
  const storage = tab()
  const p = player(storage)
  p.motion.matches = true
  p.visible(true)
  p.video.waiting = true
  p.click()
  assert.equal(storage.getItem('esignal.nextStory'), null)
  p.video.dispatchEvent(new Event('playing'))
  p.restore()
  assert.equal(p.loaded.length, 1)
  p.video.waiting = false
  p.click()
  assert.equal(p.loaded[1][0], '/story-candy-bg.mp4?v=2')
  assert.equal(storage.getItem('esignal.nextStory'), '2')
  p.lastSource.dispatchEvent(new Event('error'))
  p.restore()
  assert.ok(!p.video.isConnected)
})

test('a restored page picks up playback from a later visit even if its own film never started', () => {
  for (const waiting of [false, true]) {
    const storage = tab()
    const older = player(storage)
    older.motion.matches = true
    older.visible(true)
    if (waiting) {
      older.video.waiting = true
      older.click()
    }
    older.restore()
    assert.equal(older.loaded.length, waiting ? 1 : 0)
    assert.equal(storage.getItem('esignal.nextStory'), null)

    const later = player(storage)
    later.visible(true)
    assert.equal(storage.getItem('esignal.nextStory'), '1')
    older.restore()
    assert.equal(older.loaded.length, waiting ? 1 : 0)
    assert.equal(storage.getItem('esignal.nextStory'), '1')
    older.video.waiting = false
    older.click()
    assert.equal(older.loaded.at(-1)[0], '/story-candy-bg.mp4?v=2')
    assert.equal(storage.getItem('esignal.nextStory'), '2')
  }
})

test('unavailable storage and invalid values never choose an unknown file', () => {
  const blocked = () => { throw new Error('Storage disabled') }
  for (const storage of [tab('3'), tab('0.5'), tab(''), tab('other'), { getItem: blocked, setItem: blocked }]) {
    const p = player(storage)
    p.visible(true)
    assert.equal(p.loaded[0][0], '/story-bg.mp4?v=2')
    p.end()
    assert.equal(p.loaded[1][0], '/story-candy-bg.mp4?v=2#t=6.3')
  }
})

test('the player waits for a click before loading another chat under motion or data limits', () => {
  for (const mode of ['motion', 'connection']) {
    const p = player()
    if (mode === 'motion') p.motion.matches = true
    else p.connection.saveData = true
    p.visible(true)
    p.click()
    p.end()
    assert.equal(p.loaded.length, 1)
    assert.equal(p.status().label, 'Пусни видеото')
    p.click()
    assert.equal(p.loaded[1][0], '/story-candy-bg.mp4?v=2#t=6.3')
    assert.equal(p.status().label, 'Пауза')
  }
})

test('a suspended player falls back only if its clock advanced without any metadata', () => {
  const p = player()
  p.visible(true)
  Object.assign(p.video, { HAVE_NOTHING: 0, readyState: 0, currentTime: 0 })
  p.video.dispatchEvent(new Event('suspend'))
  assert.ok(p.video.isConnected)

  p.video.currentTime = 4
  p.video.readyState = 4
  p.video.dispatchEvent(new Event('suspend'))
  assert.ok(p.video.isConnected)

  p.video.readyState = 0
  p.video.dispatchEvent(new Event('suspend'))
  assert.ok(p.status().posterVisible)
  assert.ok(!p.button.isConnected)
  assert.ok(p.video.paused)
})
