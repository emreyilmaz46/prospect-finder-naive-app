const Database = require("better-sqlite3");
const path = require("path");
const fs = require("fs");

let db = null;

function getDb() {
  if (db) return db;

  const dbPath = path.join(__dirname, "..", "database.sqlite");
  const dbDir = path.dirname(dbPath);
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  db = new Database(dbPath);
  db.pragma("journal_mode = WAL");
  initializeDatabase(db);
  return db;
}

function initializeDatabase(database) {
  database.exec(`
    CREATE TABLE IF NOT EXISTS inputs (
      id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
      product_name TEXT NOT NULL,
      description TEXT NOT NULL,
      objectives TEXT,
      strategies TEXT,
      principles TEXT,
      constraints TEXT,
      regions TEXT,
      created_at DATETIME DEFAULT (datetime('now')),
      updated_at DATETIME DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS runs (
      id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
      input_id TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      total_found INTEGER DEFAULT 0,
      with_email INTEGER DEFAULT 0,
      with_phone INTEGER DEFAULT 0,
      average_score REAL DEFAULT 0,
      created_at DATETIME DEFAULT (datetime('now')),
      completed_at DATETIME,
      FOREIGN KEY (input_id) REFERENCES inputs(id)
    );

    CREATE TABLE IF NOT EXISTS prospects (
      id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
      run_id TEXT NOT NULL,
      name TEXT NOT NULL,
      category TEXT,
      address TEXT,
      city TEXT,
      district TEXT,
      phone TEXT,
      email TEXT,
      website TEXT,
      social_links TEXT,
      match_score REAL,
      summary TEXT,
      raw_data TEXT,
      created_at DATETIME DEFAULT (datetime('now')),
      updated_at DATETIME DEFAULT (datetime('now')),
      FOREIGN KEY (run_id) REFERENCES runs(id)
    );

    CREATE TABLE IF NOT EXISTS cold_emails (
      id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
      prospect_id TEXT NOT NULL,
      run_id TEXT NOT NULL,
      subject TEXT NOT NULL,
      body TEXT NOT NULL,
      status TEXT DEFAULT 'draft',
      created_at DATETIME DEFAULT (datetime('now')),
      sent_at DATETIME,
      FOREIGN KEY (prospect_id) REFERENCES prospects(id),
      FOREIGN KEY (run_id) REFERENCES runs(id)
    );

    CREATE INDEX IF NOT EXISTS idx_runs_input_id ON runs(input_id);
    CREATE INDEX IF NOT EXISTS idx_prospects_run_id ON prospects(run_id);
    CREATE INDEX IF NOT EXISTS idx_cold_emails_prospect_id ON cold_emails(prospect_id);
    CREATE INDEX IF NOT EXISTS idx_cold_emails_run_id ON cold_emails(run_id);
  `);
}

function closeDb() {
  if (db) {
    db.close();
    db = null;
  }
}

module.exports = {
  getDb,
  closeDb,
  initializeDatabase,
};