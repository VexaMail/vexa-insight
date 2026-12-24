import Database from 'better-sqlite3'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { applySqlFile } from '../src/lib/db'
import { MIGRATIONS_TABLE } from '../src/lib/db/migrationsTable'

const TAG = '0001_rebuild'
let dir = ''
let db: Database.Database

const write = (...statements: string[]) => {
  fs.writeFileSync(
    path.join(dir, `${TAG}.sql`),
    statements.join('--> statement-breakpoint\n'),
  )
}
const parents = () => db.prepare('SELECT id FROM parent').all()

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'migration-atomicity-'))
  db = new Database(':memory:')
  db.exec(MIGRATIONS_TABLE)
  try {
    db.exec('ALTER TABLE __app_migrations ADD COLUMN checksum text')
  } catch {
    // The table already has it.
  }
  db.exec(`CREATE TABLE parent (id integer PRIMARY KEY);
    CREATE TABLE child (id integer PRIMARY KEY,
      parent_id integer REFERENCES parent(id) ON DELETE CASCADE);
    INSERT INTO parent VALUES (1); INSERT INTO child VALUES (1, 1);`)
})

afterEach(() => {
  db.close()
  fs.rmSync(dir, { recursive: true, force: true })
})

const REBUILD = [
  '-- Rebuilds the table.\nPRAGMA foreign_keys=OFF;',
  'CREATE TABLE __new_parent (id integer PRIMARY KEY, name text);',
  'INSERT INTO __new_parent (id) SELECT id FROM parent;',
  'DROP TABLE parent;',
]
const RENAME = 'ALTER TABLE __new_parent RENAME TO parent;'

describe('a migration file', () => {
  it('stopped half way leaves the database as it was and can run again', () => {
    write(...REBUILD, 'SELECT * FROM missing_table;', RENAME)
    expect(() => {
      applySqlFile(db, TAG, dir)
    }).toThrow(/missing_table/)
    expect(parents()).toEqual([{ id: 1 }])

    write(...REBUILD, RENAME)
    applySqlFile(db, TAG, dir)
    expect(db.prepare('SELECT * FROM parent').all()).toEqual([
      { id: 1, name: null },
    ])
  })

  it('that switches foreign keys off keeps the rows that point at the table', () => {
    write(...REBUILD, RENAME, 'PRAGMA foreign_keys=ON;')
    applySqlFile(db, TAG, dir)
    expect(db.prepare('SELECT id FROM child').all()).toHaveLength(1)
    expect(db.pragma('foreign_keys', { simple: true })).toBe(1)
  })
})
