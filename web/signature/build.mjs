import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { build } from 'esbuild'

const file = path => new URL(path, import.meta.url)
const text = path => readFile(file(path), 'utf8')

// The sandbox needs no access to the site, a CDN or any user file URL.
const { outputFiles } = await build({
  entryPoints: ['signature/pad.js'], bundle: true, minify: true,
  // The SDK can log the entire message, including the signature.
  drop: ['console'],
  write: false, platform: 'browser', target: 'es2022', legalComments: 'inline'
})
const notices = await Promise.all([
  '../public/lucide-license.txt',
  '../node_modules/@modelcontextprotocol/ext-apps/LICENSE',
  '../node_modules/@modelcontextprotocol/sdk/LICENSE', '../node_modules/zod/LICENSE'
].map(text))
const styles = await text('pad.css')
const html = (await text('pad.html'))
  .replace('{styles}', () => styles)
  .replace('{notices}', () => notices.join('\n').replaceAll('<', '&lt;'))
  .replace('{script}', () => outputFiles[0].text)
await mkdir(file('../dist/'), { recursive: true })
await writeFile(file('../dist/signature.html'), html)
