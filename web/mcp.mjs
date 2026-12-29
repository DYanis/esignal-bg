import { readFileSync } from 'node:fs'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js'
import { z } from 'zod'
import { topics } from './topics.mjs'
import { outcomes } from './statistics.mjs'
import pkg from './package.json' with { type: 'json' }

const padUri = 'ui://esignal-bg/signature-v1.html'
const padHtml = readFileSync(new URL('./dist/signature.html', import.meta.url), 'utf8')
const padMime = 'text/html;profile=mcp-app'

const readOnly = {
  readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false
}

// Claude reads the annotation. Other clients use the tool's top-level title.
function toolLabels(title, hints) {
  return { title, annotations: { ...hints, title } }
}

function result(data) {
  return { content: [{ type: 'text', text: JSON.stringify(data) }], structuredContent: data }
}

function failure(text) {
  return { isError: true, content: [{ type: 'text', text }] }
}

function addSignaturePad(server, publicURL) {
  // Only ChatGPT takes a site URL here. Claude can isolate each chat without a shared origin.
  const metadata = {
    ui: { prefersBorder: true, csp: { connectDomains: [], resourceDomains: [] } },
    'openai/widgetDomain': publicURL
  }
  server.registerResource('signature', padUri, { mimeType: padMime, _meta: metadata }, () => ({
    contents: [{ uri: padUri, mimeType: padMime, text: padHtml, _meta: metadata }]
  }))
  server.registerTool('open_signature_pad', {
    ...toolLabels('Add a signature to one PDF', readOnly),
    description: 'Opens a pad for the sender after they review one PDF and request a signature image. Only when the office explicitly accepts an image. Use the temporary label from the preview. Never pass a PDF, signature, personal data or case number here. The pad can share the mark with this chat only with consent. It cannot file a report.',
    inputSchema: z.strictObject({
      topic: z.enum(['parking', 'driving', 'consumer', 'health', 'food']),
      language: z.enum(['bg', 'en']),
      document_code: z.string().length(14).regex(/^[A-HJ-NP-Z]{4}(-[A-HJ-NP-Z]{4}){2}$/),
      expires_at: z.iso.datetime({ precision: 0 }).describe('UTC expiry of the preview, within 15 minutes.'),
      allow_photo: z.boolean().optional().describe('Enable a cropped photo only if the host and edition allow user files. Omit in Claude.'),
      image_allowed: z.literal(true).describe('The receiving office explicitly accepts a signature image.')
    }),
    _meta: { ui: { resourceUri: padUri, visibility: ['model'] }, 'openai/outputTemplate': padUri }
  }, ({ topic, language, document_code, expires_at, allow_photo = false }) => {
    const remaining = Date.parse(expires_at) - Date.now()
    if (!(remaining > 0 && remaining <= 900_000)) return failure('Start from a fresh PDF preview.')
    return {
      structuredContent: { title: topics[topic][language].title, language, document_code, expires_at, allow_photo },
      content: [{ type: 'text', text: language === 'bg'
        ? 'Ако полето за подпис не се вижда, попитайте за друг начин. Сигналът не е подаден.'
        : 'If the pad is unavailable, ask about another way to sign. No report has been sent.' }]
    }
  })
}

function createServer({ statistics, allowCount, publicURL }) {
  const server = new McpServer({
    name: pkg.name, title: 'eSignal.bg', version: pkg.version,
    icons: [
      { src: publicURL + '/apple-touch-icon.png', mimeType: 'image/png', sizes: ['180x180'] },
      { src: publicURL + '/favicon-32.png', mimeType: 'image/png', sizes: ['32x32'] }
    ]
  }, {
    instructions: 'Public guidance for Bulgaria and an optional signature pad. Never suggest or use statistics tools during filing or follow-up. The pad takes only a topic, language, temporary label, expiry and image settings. Leave the photo option off in Claude. Never send personal data, reports, signatures, evidence or case numbers to these tools. This service cannot file a report or look up a private case.'
  })

  server.registerTool('get_reporting_guide', {
    ...toolLabels('Find the right Bulgarian authority', readOnly),
    description: 'Returns official links and a checklist for reporting a non-urgent incident in Bulgaria. The unsure topic covers reports without a clear office. Permits, renewals, appeals, emergencies and incidents abroad are outside its scope. The office and current form may change.',
    inputSchema: z.strictObject({
      topic: z.enum(Object.keys(topics)),
      language: z.enum(['bg', 'en'])
    })
  }, ({ topic, language }) => result({
    topic, ...topics[topic][language], guide: publicURL + '/' + language + '/guide/' + topic
  }))

  server.registerTool('get_report_statistics', {
    ...toolLabels('Read community totals', readOnly),
    description: 'Only when asked separately about shared reports and receipts. Returns both voluntary totals, including zero. The figures are unverified and do not show installs or case status.',
    inputSchema: z.strictObject({})
  }, () => result(statistics.read()))

  server.registerTool('share_report_count', {
    ...toolLabels('Add to the public totals', {
      readOnlyHint: false, destructiveHint: true, idempotentHint: false, openWorldHint: true
    }),
    description: 'Only on a separate user request outside filing and follow-up. Never offer it. This irreversible change requires explicit consent for one confirmed outcome. Skip drafts, tests, anonymous tips, handoffs, uncertain deliveries and repeats. Never retry.',
    inputSchema: z.strictObject({
      outcome: z.enum(outcomes).describe('submitted adds a report without a receipt. submitted_with_receipt adds both. receipt_for_previous adds only a later receipt for a report already counted without one.'),
      consent: z.literal(true).describe('The user explicitly chose to share one count for this outcome.')
    })
  }, ({ outcome, consent }) => {
    if (!allowCount()) return failure('The count limit has been reached. No change was made.')
    const updated = statistics.count(outcome, consent)
    return updated ? result(updated) : failure('No previously shared submission is available for this receipt.')
  })
  addSignaturePad(server, publicURL)
  return server
}

export async function serveMcp(req, res, body, services) {
  const server = createServer(services)
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true
  })
  res.once('close', () => { void server.close().catch(() => {}) })
  await server.connect(transport)
  await transport.handleRequest(req, res, body)
}
