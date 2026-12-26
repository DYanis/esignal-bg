import { DatabaseSync } from 'node:sqlite'

export const outcomes = ['submitted', 'submitted_with_receipt', 'receipt_for_previous']

// A single row holds public totals. There is no event or visitor table.
export function openStatistics(filename) {
  const db = new DatabaseSync(filename)
  db.exec(`
    CREATE TABLE IF NOT EXISTS totals (
      singleton INTEGER PRIMARY KEY CHECK (singleton = 1),
      submitted INTEGER NOT NULL CHECK (submitted >= 0),
      receipts INTEGER NOT NULL CHECK (receipts BETWEEN 0 AND submitted)
    ) STRICT;
    INSERT OR IGNORE INTO totals VALUES (1, 0, 0);
  `)
  const select = db.prepare('SELECT submitted, receipts FROM totals WHERE singleton = 1')
  const increment = db.prepare(`
    UPDATE totals SET submitted = submitted + ?, receipts = receipts + ?
    WHERE singleton = 1 AND receipts + ? <= submitted + ?
    RETURNING submitted, receipts
  `)
  return {
    read: () => ({ ...select.get() }),
    count(outcome, consent) {
      if (!outcomes.includes(outcome) || consent !== true) throw new Error('Invalid contribution')
      const reports = Number(outcome !== 'receipt_for_previous')
      const receipts = Number(outcome !== 'submitted')
      const row = increment.get(reports, receipts, receipts, reports)
      return row ? { ...row } : null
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
