import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js'
import { z } from 'zod'
import { topics } from './topics.mjs'
import { outcomes } from './statistics.mjs'

const readOnly = {
  readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false
}

function result(data) {
  return { content: [{ type: 'text', text: JSON.stringify(data) }], structuredContent: data }
}

function failure(text) {
  return { isError: true, content: [{ type: 'text', text }] }
}

function createServer({ statistics, allowCount, publicURL }) {
  const server = new McpServer({ name: 'esignal-bg', version: '1.0.0' }, {
    instructions: 'Use only topic codes and languages to get Bulgarian filing guidance. Never send names, evidence, addresses, contact details, reports or case numbers to this service. It cannot file a report or check a private case.'
  })

  server.registerTool('get_reporting_guide', {
    title: 'Find the right Bulgarian authority',
    description: 'Only for reports of incidents in Bulgaria. Skip permits, renewals, appeals, emergencies and issues in other countries. Get official links and a checklist. Use unsure only for an unclear Bulgarian report. Recheck the office and current form before filing. No personal data.',
    inputSchema: z.strictObject({
      topic: z.enum(Object.keys(topics)),
      language: z.enum(['bg', 'en'])
    }),
    annotations: readOnly
  }, ({ topic, language }) => result({
    topic, ...topics[topic][language], guide: publicURL + '/' + language + '/guide/' + topic
  }))

  server.registerTool('get_report_statistics', {
    title: 'Read community totals',
    description: 'Read the voluntary public totals for submissions and receipts. Always explain that the totals are voluntary and unverified, even when zero. This cannot look up a case.',
    inputSchema: z.strictObject({}),
    annotations: readOnly
  }, () => result(statistics.read()))

  server.registerTool('share_report_count', {
    title: 'Add to the public totals',
    description: 'Add one voluntary count only after the user separately chooses to share this outcome. Never use for a draft, test, unknown delivery, anonymous tip or a repeat. Use submitted_with_receipt for both at once. Use receipt_for_previous only for a later receipt of an already counted submission. Do not retry after an unclear result. Cannot be undone.',
    inputSchema: z.strictObject({
      outcome: z.enum(outcomes),
      consent: z.literal(true).describe('The user explicitly chose to share one count for this outcome.')
    }),
    annotations: {
      readOnlyHint: false, destructiveHint: true, idempotentHint: false, openWorldHint: true
    }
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
