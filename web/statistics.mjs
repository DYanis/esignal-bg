import { DatabaseSync } from 'node:sqlite'
import { z } from 'zod'

export const outcomes = ['submitted', 'submitted_with_receipt', 'receipt_for_previous']
export const authorities = ['municipality', 'police', 'kzp', 'nap', 'kzk', 'rzi', 'bfsa', 'other']
const sofiaDay = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Sofia' })
const dailyGroup = z.strictObject({
  authority: z.enum(authorities),
  submitted_on: z.iso.date().refine(day => day <= sofiaDay.format(new Date()))
})

// Only the two overall totals are public. Older clients contribute to those alone.
export function openStatistics(filename) {
  const db = new DatabaseSync(filename)
  db.exec(`
    CREATE TABLE IF NOT EXISTS totals (
      singleton INTEGER PRIMARY KEY CHECK (singleton = 1),
      submitted INTEGER NOT NULL CHECK (submitted >= 0),
      receipts INTEGER NOT NULL CHECK (receipts BETWEEN 0 AND submitted)
    ) STRICT;
    INSERT OR IGNORE INTO totals VALUES (1, 0, 0);
    CREATE TABLE IF NOT EXISTS submissions_by_day (
      submitted_on TEXT NOT NULL,
      authority TEXT NOT NULL,
      submitted INTEGER NOT NULL CHECK (submitted > 0),
      PRIMARY KEY (submitted_on, authority)
    ) STRICT, WITHOUT ROWID;
  `)
  const select = db.prepare('SELECT submitted, receipts FROM totals WHERE singleton = 1')
  const increment = db.prepare(`
    UPDATE totals SET submitted = submitted + ?, receipts = receipts + ?
    WHERE singleton = 1 AND receipts + ? <= submitted + ?
    RETURNING submitted, receipts
  `)
  const recordDay = db.prepare(`
    INSERT INTO submissions_by_day (submitted_on, authority, submitted) VALUES (?, ?, 1)
    ON CONFLICT (submitted_on, authority) DO UPDATE SET submitted = submitted + 1
  `)
  return {
    read: () => ({ ...select.get() }),
    count(outcome, consent, group) {
      if (!outcomes.includes(outcome) || consent !== true) throw new Error('Invalid contribution')
      const reports = Number(outcome !== 'receipt_for_previous')
      const receipts = Number(outcome !== 'submitted')
      if (group === undefined) {
        const row = increment.get(reports, receipts, receipts, reports)
        return row ? { ...row } : null
      }
      if (!reports || !dailyGroup.safeParse(group).success) throw new Error('Invalid group')
      db.exec('BEGIN IMMEDIATE')
      try {
        const row = increment.get(reports, receipts, receipts, reports)
        recordDay.run(group.submitted_on, group.authority)
        db.exec('COMMIT')
        return { ...row }
      } catch (error) {
        db.exec('ROLLBACK')
        throw error
      }
    },
    close: () => db.close()
  }
}

// A fixed service budget limits traffic without keeping identifiers or IP addresses.
export function budget(maximum, duration) {
  let reset = 0
  let used = 0
  return (now = Date.now()) => {
    if (now >= reset) {
      reset = now + duration
      used = 0
    }
    if (used >= maximum) return false
    used += 1
    return true
  }
}
