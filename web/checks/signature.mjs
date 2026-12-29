import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { after, test } from 'node:test'
import { chromium } from 'playwright'

const browser = await chromium.launch()
const source = await readFile(new URL('../dist/signature.html', import.meta.url), 'utf8')
after(() => browser.close())

// Run the actual bundle in an isolated frame. The parent stands in for a chat.
async function open(t, { width = 410, language = 'en', photo = false, mode = 'ok', host = 'ChatGPT' } = {}) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' })
  page.setDefaultTimeout(5000)
  if (mode === 'timeout' || mode === 'expire') await page.clock.install()
  const unexpected = []
  page.on('pageerror', () => unexpected.push('script error'))
  page.on('console', () => unexpected.push('console output'))
  await page.route('**/*', route => {
    unexpected.push('network request')
    return route.abort()
  })
  t.after(async () => {
    await page.close()
    assert.deepEqual(unexpected, [])
  })
  await page.setContent('<style>*{margin:0;border:0}</style><iframe width="100%" height="850" sandbox="allow-scripts"></iframe>')
  await page.evaluate(({ source, language, photo, mode, host }) => {
    const frame = document.querySelector('iframe')
    const send = data => frame.contentWindow.postMessage({ jsonrpc: '2.0', ...data }, '*')
    window.events = []
    window.messages = []
    const result = {
      language, title: language === 'bg' ? 'Потребителски права' : 'Consumer rights',
      document_code: 'MQVE-GDBP-FXKA', expires_at: new Date(Date.now() + 720000).toISOString(),
      allow_photo: photo
    }
    window.show = data => send({ method: 'ui/notifications/tool-result',
      params: { structuredContent: { ...result, ...data }, content: [] } })
    window.addEventListener('message', event => {
      if (event.source !== frame.contentWindow) return
      const { id, method, params } = event.data
      window.events.push(method)
      if (method === 'ui/initialize') {
        const hostCapabilities = { message: { text: {} } }
        if (mode === 'extended') hostCapabilities.experimental = { 'openai/message': {} }
        else if (mode !== 'text') hostCapabilities.message.image = {}
        send({ id, result: { protocolVersion: params.protocolVersion, hostCapabilities,
          hostInfo: { name: host, version: '1.0.0' },
          hostContext: { theme: 'light', displayMode: 'inline', locale: language } } })
      }
      if (method === 'ui/notifications/initialized') {
        window.show(mode === 'expired' ? { expires_at: '2021-01-01T10:00:00Z' } : {})
      }
      if (method === 'ui/message') {
        window.messages.push(params)
        if (mode !== 'timeout') send({ id, result: { isError: mode === 'reject' } })
      }
    })
    frame.srcdoc = source
  }, { source, language, photo, mode, host })
  const find = id => page.frameLocator('iframe').locator('#' + id)
  await find(mode === 'text' || mode === 'expired' ? 'status' : 'editor').waitFor()
  const surface = find('surface')
  const draw = async () => {
    const box = await surface.boundingBox()
    await page.mouse.move(box.x + 30, box.y + 80)
    await page.mouse.down()
    await page.mouse.move(box.x + 80, box.y + 30, { steps: 6 })
    await page.mouse.move(box.x + 170, box.y + 90, { steps: 6 })
    await page.mouse.up()
  }
  const erased = () => surface.evaluate(el =>
    el.getContext('2d').getImageData(0, 0, el.width, el.height).data.every(n => n === 0))
  const messages = () => page.evaluate(() => window.messages)
  return { page, find, draw, erased, messages }
}

test('drawing, undo and edits never imply consent to share with the chat', async t => {
  const { page, find, draw, erased, messages } = await open(t, { width: 320, language: 'bg' })
  assert.equal(await find('photo').isVisible(), false)
  assert.ok(await find('editor').evaluate(el => el.ownerDocument.documentElement.scrollWidth <= 320))
  assert.equal(await find('code').innerText(), 'MQVE-GDBP-FXKA')
  assert.match(await find('agree').innerText(), /Кодът съвпада с този в PDF/)
  assert.ok(await find('consent').isDisabled())
  await draw()
  assert.ok(await find('apply').isDisabled())
  await find('consent').check()
  await find('undo').click()
  assert.ok(await erased())
  await draw()
  await find('consent').check()
  await draw()
  assert.ok(!await find('consent').isChecked())
  assert.ok(await find('apply').isDisabled())
  await find('consent').check()
  assert.deepEqual(await messages(), [])
  await find('apply').evaluate(button => { button.click(); button.click() })
  await find('status').filter({ hasText: 'Подписът е в чата' }).waitFor()
  const sent = await messages()
  assert.equal(sent.length, 1)
  assert.equal(sent[0].role, 'user')
  const [text, png] = sent[0].content
  assert.equal(text.text, 'Добави този мой подпис само в PDF MQVE-GDBP-FXKA. Не изпращай сигнала.')
  assert.equal(png.mimeType, 'image/png')
  assert.equal(Buffer.from(png.data, 'base64').toString('hex', 0, 8), '89504e470d0a1a0a')
  assert.ok(await erased())
  const events = await page.evaluate(() => window.events)
  assert.ok(events.every(e => ['ui/initialize', 'ui/notifications/initialized',
    'ui/notifications/size-changed', 'ui/message'].includes(e)))
})

test('photo selection rejects non-images and discards a mark on cancel', async t => {
  const { page, find, draw, erased, messages } = await open(t, { photo: true })
  assert.match(await find('agree').innerText(), /The code matches my PDF/)
  await draw()
  const bytes = await find('surface').evaluate(el => el.toDataURL().split(',')[1])
  await find('consent').check()
  await find('photo').click()
  assert.ok(await erased())
  assert.ok(await find('apply').isDisabled())
  const file = { name: 'mark.png', mimeType: 'image/png' }
  await find('file').setInputFiles({ ...file, buffer: Buffer.from('not a picture') })
  await find('error').waitFor()
  await find('file').setInputFiles({ ...file, buffer: Buffer.from(bytes, 'base64') })
  await find('pick').waitFor({ state: 'hidden' })
  await find('consent').check()
  await page.keyboard.press('Escape')
  await find('status').waitFor()
  assert.ok(await erased())
  assert.deepEqual(await messages(), [])
})

for (const mode of ['text', 'expired']) {
  test(mode + ' never collects or shares a mark', async t => {
    const { find, messages } = await open(t, { mode })
    assert.ok(!await find('editor').isVisible())
    assert.deepEqual(await messages(), [])
  })
}

for (const host of ['Claude', 'unknown']) {
  test(host + ' never offers photo input even if requested by a tool', async t => {
    const pad = await open(t, { host, photo: true })
    assert.ok(await pad.find('surface').isVisible())
    assert.ok(await pad.find('photo').isHidden())
    assert.ok(await pad.find('pick').isHidden())
    const fallback = await open(t, { host, photo: true, mode: 'text' })
    assert.match(await fallback.find('status').textContent(), /your device/)
    assert.deepEqual(await fallback.messages(), [])
  })
}

test('a different label cancels an open pad', async t => {
  const { page, find, draw, erased, messages } = await open(t)
  await draw()
  await find('consent').check()
  await page.evaluate(() => window.show({ document_code: 'ABCD-EFGH-JKLM' }))
  await find('status').waitFor()
  assert.ok(await erased())
  assert.deepEqual(await messages(), [])
})

test('a different report type cancels consent even with the same label', async t => {
  const { page, find, draw, erased, messages } = await open(t)
  await draw()
  await find('consent').check()
  await page.evaluate(() => window.show({ title: 'Parking' }))
  await find('status').waitFor()
  assert.ok(await erased())
  assert.deepEqual(await messages(), [])
})

test('expiry clears a drawing even after the sender checks consent', async t => {
  const { page, find, draw, erased, messages } = await open(t, { mode: 'expire' })
  await draw()
  await find('consent').check()
  await page.clock.fastForward(725000)
  await find('status').filter({ hasText: 'expired' }).waitFor()
  assert.ok(await erased())
  assert.deepEqual(await messages(), [])
})

test('a missing acknowledgement never triggers a second message', async t => {
  const { page, find, draw, erased, messages } = await open(t, { mode: 'timeout' })
  await draw()
  await find('consent').check()
  await find('apply').click()
  await page.waitForFunction(() => window.messages.length === 1)
  assert.ok(await erased())
  await page.clock.fastForward(21000)
  await find('status').filter({ hasText: 'uncertain' }).waitFor()
  assert.equal((await messages()).length, 1)
})

test('a host rejection clears the image without retrying', async t => {
  const { find, draw, erased, messages } = await open(t, { mode: 'reject' })
  await draw()
  await find('consent').check()
  await find('apply').click()
  await find('status').filter({ hasText: 'uncertain' }).waitFor()
  assert.ok(await erased())
  assert.equal((await messages()).length, 1)
})

test('extended messaging works with a keyboard and a photo', async t => {
  const { find, draw, messages } = await open(t, { photo: true, mode: 'extended' })
  await draw()
  const bytes = await find('surface').evaluate(el => el.toDataURL().split(',')[1])
  await find('photo').press('Enter')
  await find('file').setInputFiles({ name: 'mark.png', mimeType: 'image/png', buffer: Buffer.from(bytes, 'base64') })
  await find('pick').waitFor({ state: 'hidden' })
  await find('consent').press('Space')
  await find('apply').press('Enter')
  await find('status').filter({ hasText: 'Signature shared' }).waitFor()
  const [message] = await messages()
  assert.equal(message.content[0].text, 'Add my signature only to PDF MQVE-GDBP-FXKA. Do not send the report.')
})
