import assert from 'node:assert/strict'
import { test } from 'node:test'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { openStatistics, budget } from '../statistics.mjs'

test('only opt-in outcomes change the two persistent totals', t => {
  const directory = mkdtempSync(join(tmpdir(), 'esignal-test-'))
  t.after(() => rmSync(directory, { recursive: true, force: true }))
  const file = join(directory, 'counts.sqlite')
  const stats = openStatistics(file)
  assert.throws(() => stats.count('submitted', false))
  assert.throws(() => stats.count('submitted', 'true'))
  assert.throws(() => stats.count('draft', true))
  assert.equal(stats.count('receipt_for_previous', true), null)
  assert.deepEqual(stats.read(), { submitted: 0, receipts: 0 })
  assert.deepEqual(stats.count('submitted', true), { submitted: 1, receipts: 0 })
  assert.deepEqual(stats.count('receipt_for_previous', true), { submitted: 1, receipts: 1 })
  assert.deepEqual(stats.count('submitted_with_receipt', true), { submitted: 2, receipts: 2 })
  stats.close()

  const reopened = openStatistics(file)
  assert.deepEqual(reopened.read(), { submitted: 2, receipts: 2 })
  reopened.close()
  const db = new DatabaseSync(file, { readOnly: true })
  assert.deepEqual(db.prepare("SELECT name FROM sqlite_schema WHERE type='table'").all().map(row => row.name), ['totals'])
  assert.deepEqual(db.prepare('PRAGMA table_info(totals)').all().map(row => row.name), ['singleton', 'submitted', 'receipts'])
  assert.equal(db.prepare('SELECT * FROM totals').all().length, 1)
  db.close()
})

test('the request budget has no per-user state and resets on time', () => {
  const allowed = budget(2, 1000)
  assert.equal(allowed(0), true)
  assert.equal(allowed(600), true)
  assert.equal(allowed(999), false)
  assert.equal(allowed(1000), true)
})
