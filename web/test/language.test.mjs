import test from 'node:test'
import assert from 'node:assert/strict'
import { homeLanguage, loadCountries } from '../language.mjs'

const countries = { get(ip) {
  if (['87.126.0.1', '2a01:5a8::1'].includes(ip)) return { country: { iso_code: 'BG' } }
  if (ip === '8.8.8.8') return { country: { iso_code: 'US' } }
  return null
} }

test('a manual selection wins without looking up an address', () => {
  const unused = { get() { throw new Error('Unnecessary lookup') } }
  assert.equal(homeLanguage({ cookie: 'a=1; esignal_lang=en', 'x-real-ip': '87.126.0.1' }, unused), 'en')
  assert.equal(homeLanguage({ cookie: 'esignal_lang=bg; b=2', 'x-real-ip': '8.8.8.8' }, unused), 'bg')
})

test('IPv4, IPv6 and mapped IPv4 choose the first language', () => {
  for (const address of ['87.126.0.1', '::ffff:87.126.0.1', '2a01:5a8::1']) {
    assert.equal(homeLanguage({ 'x-real-ip': address, 'accept-language': 'en' }, countries), 'bg')
  }
  assert.equal(homeLanguage({ 'x-real-ip': '8.8.8.8', 'accept-language': 'bg' }, countries), 'en')
})

test('unknown or missing country uses supported browser languages by preference', () => {
  for (const addr of ['invalid', '127.0.0.1', '::1', undefined]) {
    assert.equal(homeLanguage({ 'x-real-ip': addr, 'accept-language': 'fr, bg;q=0.1, en-US;q=0.8' }, countries), 'en')
  }
  assert.equal(homeLanguage({ 'accept-language': 'bg-BG,en;q=0.2' }, null), 'bg')
  assert.equal(homeLanguage({ 'accept-language': 'en;q=0, bg;q=0.8' }, null), 'bg')
  assert.equal(homeLanguage({ cookie: 'old_esignal_lang=en' }, countries), 'bg')
})

const database = loadCountries()
test('the installed country snapshot can classify real network ranges locally', { skip: !database }, () => {
  for (const ip of ['87.126.0.1', '2a01:5a8::1']) {
    assert.equal(homeLanguage({ 'x-real-ip': ip, 'accept-language': 'en' }, database), 'bg')
  }
  assert.equal(homeLanguage({ 'x-real-ip': '8.8.8.8' }, database), 'en')
})
