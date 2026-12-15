import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js'
import { z } from 'zod'
import { topics } from './topics.mjs'
import { outcomes } from './statistics.mjs'
import pkg from './package.json' with { type: 'json' }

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

function createServer({ statistics, allowCount, publicURL, mcpOrigin }) {
  const server = new McpServer({
    name: pkg.name, title: 'eSignal.bg', version: pkg.version,
    icons: [
      { src: mcpOrigin + '/apple-touch-icon.png', mimeType: 'image/png', sizes: ['180x180'] },
      { src: mcpOrigin + '/favicon-32.png', mimeType: 'image/png', sizes: ['32x32'] }
    ]
  }, {
    instructions: 'Public guidance for reporting problems in Bulgaria and optional community counts. Inputs are limited to topic and language codes or a count outcome with explicit consent. No personal data, reports, evidence or case numbers are accepted. This service cannot file a report or look up a private case.'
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
    description: 'Returns both public totals for reports and receipts, including zero. Counts are voluntary and unverified. No individual case information is available.',
    inputSchema: z.strictObject({})
  }, () => result(statistics.read()))

  server.registerTool('share_report_count', {
    ...toolLabels('Add to the public totals', {
      readOnlyHint: false, destructiveHint: true, idempotentHint: false, openWorldHint: true
    }),
    description: 'Adds one irreversible contribution to voluntary public totals with separate user consent for a confirmed outcome. Drafts, tests, anonymous tips, uncertain deliveries and repeats are ineligible. A retry can double count.',
    inputSchema: z.strictObject({
      outcome: z.enum(outcomes).describe('submitted adds a report without a receipt. submitted_with_receipt adds both. receipt_for_previous adds only a later receipt for a report already counted without one.'),
      consent: z.literal(true).describe('The user explicitly chose to share one count for this outcome.')
    })
  }, ({ outcome, consent }) => {
    if (!allowCount()) return failure('The count limit has been reached. No change was made.')
    const updated = statistics.count(outcome, consent)
    return updated ? result(updated) : failure('No previously shared submission is available for this receipt.')
  })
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
