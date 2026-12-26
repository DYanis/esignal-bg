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
  assert.deepEqual(db.prepare("SELECT name FROM sqlite_schema WHERE type='table' ORDER BY name").all()
    .map(row => row.name), ['submissions_by_day', 'totals'])
  assert.deepEqual(db.prepare('PRAGMA table_info(totals)').all().map(row => row.name), ['singleton', 'submitted', 'receipts'])
  assert.equal(db.prepare('SELECT * FROM totals').all().length, 1)
  assert.equal(db.prepare('SELECT * FROM submissions_by_day').all().length, 0)
  db.close()
})

test('upgrading preserves totals and combines submissions by day and authority without event records', t => {
  const directory = mkdtempSync(join(tmpdir(), 'esignal-counts-'))
  t.after(() => rmSync(directory, { recursive: true, force: true }))
  const file = join(directory, 'counts.sqlite')
  const legacy = new DatabaseSync(file)
  legacy.exec(`CREATE TABLE totals (singleton INTEGER PRIMARY KEY, submitted INTEGER, receipts INTEGER) STRICT;
    INSERT INTO totals VALUES (1, 2, 0)`)
  legacy.close()
  const first = openStatistics(file)
  const second = openStatistics(file)
  assert.deepEqual(first.read(), { submitted: 2, receipts: 0 })
  const day = '2025-03-30'
  const group = { authority: 'municipality', submitted_on: day }
  first.count('submitted', true, group)
  second.count('submitted_with_receipt', true, group)
  first.count('submitted', true, { ...group, authority: 'rzi' })
  second.count('submitted', true, { ...group, submitted_on: '2025-03-31' })
  first.count('receipt_for_previous', true)
  first.close()
  second.close()
  const db = new DatabaseSync(file)
  assert.deepEqual(db.prepare('PRAGMA table_info(submissions_by_day)').all().map(row => row.name),
    ['submitted_on', 'authority', 'submitted'])
  const rows = () => db.prepare('SELECT * FROM submissions_by_day ORDER BY submitted_on, authority')
    .all().map(row => ({ ...row }))
  const expected = [
    { ...group, submitted: 2 },
    { ...group, authority: 'rzi', submitted: 1 },
    { ...group, submitted_on: '2025-03-31', submitted: 1 }
  ]
  assert.deepEqual(rows(), expected)
  const reopened = openStatistics(file)
  assert.deepEqual(reopened.read(), { submitted: 6, receipts: 2 })
  db.exec(`CREATE TRIGGER stop_daily BEFORE INSERT ON submissions_by_day
    BEGIN SELECT RAISE(ABORT, 'test write failure'); END`)
  assert.throws(() => reopened.count('submitted_with_receipt', true, group), /test write failure/)
  assert.deepEqual(reopened.read(), { submitted: 6, receipts: 2 })
  assert.deepEqual(rows(), expected)
  db.exec('DROP TRIGGER stop_daily')
  assert.deepEqual(reopened.count('submitted', true, group), { submitted: 7, receipts: 2 })
  assert.equal(rows()[0].submitted, 3)
  reopened.close()
  db.close()
})

test('the request budget has no per-user state and resets on time', () => {
  const allowed = budget(2, 1000)
  assert.equal(allowed(0), true)
  assert.equal(allowed(600), true)
  assert.equal(allowed(999), false)
  assert.equal(allowed(1000), true)
})
