CREATE TABLE IF NOT EXISTS donations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    client_id TEXT NOT NULL,
	order_id TEXT NOT NULL UNIQUE,
	payment_id TEXT NOT NULL UNIQUE, -- External payment gateway transaction ID
    username TEXT NOT NULL,
    amount REAL NOT NULL,
    message TEXT,
	status TEXT NOT NULL DEFAULT 'waiting',
    created_at INTEGER NOT NULL DEFAULT (unixepoch()) -- Unix timestamp in seconds
);

CREATE TABLE IF NOT EXISTS shared_habits (
    id TEXT PRIMARY KEY,
    owner_token_hash TEXT NOT NULL,
    encrypted_snapshot TEXT NOT NULL,
    revision INTEGER NOT NULL DEFAULT 1,
    created_at INTEGER NOT NULL DEFAULT (unixepoch()),
    updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);