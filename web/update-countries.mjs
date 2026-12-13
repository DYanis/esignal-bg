import { createHash } from 'node:crypto'
import { writeFile, rename } from 'node:fs/promises'
import { Reader } from 'mmdb-lib'

const release = 'https://github.com/sapics/ip-location-db/releases/download'
const file = 'user-country.mmdb'
const target = new URL(file, import.meta.url)
const temporary = new URL(file + '.tmp', import.meta.url)

async function download(path) {
  const response = await fetch(release + path, { signal: AbortSignal.timeout(60000) })
  if (!response.ok) throw new Error('Country data download failed with HTTP ' + response.status)
  return Buffer.from(await response.arrayBuffer())
}

// This download runs at build time. No visitor address leaves the server.
const checksum = (await download('/checksum/' + file + '.sha256')).toString().trim().split(/\s+/)[0]
const data = await download('/latest/' + file)
if (createHash('sha256').update(data).digest('hex') !== checksum) {
  throw new Error('Country file does not match the published checksum')
}
const reader = new Reader(data)
if (!reader.get('8.8.8.8')) throw new Error('Country file is unreadable')
await writeFile(temporary, data)
await rename(temporary, target)
console.log('Verified the public country table', checksum)
