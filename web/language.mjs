import { readFileSync } from 'node:fs'
import { isIP } from 'node:net'
import { Reader } from 'mmdb-lib'

export function loadCountries() {
  try {
    return new Reader(readFileSync(new URL('./user-country.mmdb', import.meta.url)))
  } catch (error) {
    if (error.code !== 'ENOENT' || process.env.NODE_ENV === 'production') throw error
    return null
  }
}

function browserLanguage(value = '') {
  let language = 'bg'
  let highest = 0
  for (const range of value.split(',')) {
    const [tag, weight = 'q=1'] = range.trim().toLowerCase().split(/\s*;\s*/)
    const base = tag.split('-')[0]
    const score = /^q=(?:0(?:\.\d{0,3})?|1(?:\.0{0,3})?)$/.test(weight) ? Number(weight.slice(2)) : 0
    if (['bg', 'en'].includes(base) && score > highest) {
      highest = score
      language = base
    }
  }
  return language
}

// Only the unlocalized home page uses detection. Explicit language links always win.
export function homeLanguage(headers, countries) {
  const preference = headers.cookie?.split(';').map(entry => entry.trim())
    .find(value => value === 'esignal_lang=bg' || value === 'esignal_lang=en')
  if (preference) return preference.slice(-2)

  // Railway supplies this header. It is a display hint, never a permission check.
  let address = headers['x-real-ip']
  if (typeof address === 'string') {
    address = address.replace(/^::ffff:(?=\d+\.)/i, '')
    if (isIP(address) && !address.includes('%')) {
      const country = countries?.get(address)?.country?.iso_code
      if (country === 'BG') return 'bg'
      if (country && country !== 'ZZ') return 'en'
    }
  }
  return browserLanguage(headers['accept-language'])
}
