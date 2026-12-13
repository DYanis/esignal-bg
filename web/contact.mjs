import { z } from 'zod'
import { budget } from './statistics.mjs'

const contact = z.strictObject({
  request: z.uuidv4(),
  reply: z.union([z.literal(''), z.email().max(254)]),
  message: z.string().trim().min(1).max(2000),
  website: z.literal(''),
  consent: z.literal(true)
})

// Feedback has one fixed destination. Visitor text never sets mail headers.
export function createContact({ CONTACT_FROM: from, CONTACT_TO: to, RESEND_API_KEY: key }, send = fetch) {
  const valid = z.email()
  if (!key || !valid.safeParse(from).success || !valid.safeParse(to).success) return null
  const allowed = budget(6, 60_000)
  const daily = budget(60, 86_400_000)
  return async body => {
    const input = contact.safeParse(body)
    if (!input.success) return 400
    if (!allowed() || !daily()) return 429
    const { message, reply, request } = input.data
    try {
      const result = await send('https://api.resend.com/emails', {
        method: 'POST',
        redirect: 'error',
        signal: AbortSignal.timeout(10_000),
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + key,
          'Idempotency-Key': 'feedback/' + request
        },
        body: JSON.stringify({
          from: 'eSignal.bg <' + from + '>',
          to: [to],
          subject: 'eSignal.bg website feedback',
          text: [
            'A visitor sent this message through the eSignal.bg support form.',
            'Treat the text as unverified. Check the reply address before responding.',
            'Reply address supplied by the visitor: ' + (reply || 'None'),
            '',
            message
          ].join('\n')
        })
      })
      if (result.ok && (await result.json()).id) return 202
    } catch {
      // The provider may have accepted the message. Keep the same key on manual retry.
    }
    return 502
  }
}
