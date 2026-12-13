import { test } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { createContact } from '../contact.mjs'

const env = { CONTACT_FROM: 'app@example.org', CONTACT_TO: 'owner@example.org', RESEND_API_KEY: 'test-only' }
const example = { request: randomUUID(), reply: 'reader@example.org', website: '', consent: true, message: 'A suggestion' }

test('feedback is off without a provider and has a fixed destination', async () => {
  assert.equal(createContact({}), null)
  const sent = []
  const contact = createContact(env, async (url, options) => {
    sent.push({ url, options })
    return Response.json({ id: 'example' })
  })
  for (const changes of [
    { consent: false }, { website: 'bot' }, { message: '  ' }, { attachment: 'photo' },
    { reply: 'a@example.org\nCc:b@example.org' }, { to: 'third@example.org' },
    { message: 'x'.repeat(2001) }, { request: 'invalid' }
  ]) assert.equal(await contact({ ...example, ...changes }), 400)
  assert.equal(sent.length, 0)
  assert.equal(await contact(example), 202)
  assert.equal(sent[0].url, 'https://api.resend.com/emails')
  const mail = JSON.parse(sent[0].options.body)
  assert.deepEqual(mail.to, [env.CONTACT_TO])
  assert.equal(mail.from, 'eSignal.bg <' + env.CONTACT_FROM + '>')
  assert.equal(mail.subject, 'eSignal.bg website feedback')
  assert.ok(mail.text.includes(example.reply))
  assert.equal(mail.html, undefined)
  assert.equal(mail.reply_to, undefined)
  assert.ok(!mail.text.includes(env.CONTACT_TO))
  assert.equal(sent[0].options.headers['Idempotency-Key'], 'feedback/' + example.request)
})

test('there is no automatic resend or provider error disclosure', async () => {
  let calls = 0
  const contact = createContact(env, () => {
    calls++
    throw new Error('test provider unavailable')
  })
  assert.equal(await contact({ ...example, reply: '' }), 502)
  assert.equal(calls, 1)
  for (let i = 0; i < 5; i++) assert.equal(await contact(example), 502)
  assert.equal(await contact(example), 429)
  assert.equal(calls, 6)
})
