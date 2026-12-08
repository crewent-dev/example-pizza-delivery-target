-- Local SQLite / Cloudflare D1 向けスキーマ（API の永続化は未接続。migrate でファイル作成と接続確認に使う）

CREATE TABLE IF NOT EXISTS stores (
  id TEXT PRIMARY KEY,
  name TEXT
);

CREATE TABLE IF NOT EXISTS store_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  open_hour INTEGER NOT NULL,
  close_hour INTEGER NOT NULL,
  minimum_order INTEGER NOT NULL,
  prep_minutes INTEGER NOT NULL,
  delivery_minutes INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS delivery_areas (
  postal_code TEXT PRIMARY KEY
);

CREATE TABLE IF NOT EXISTS menu_items (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  availability TEXT NOT NULL DEFAULT 'available',
  prices_json TEXT,
  price INTEGER
);

CREATE TABLE IF NOT EXISTS toppings (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  price INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL,
  status TEXT NOT NULL,
  fulfillment TEXT NOT NULL,
  payment_method TEXT NOT NULL,
  desired_time TEXT NOT NULL,
  contact_json TEXT,
  snapshot_json TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS order_lines (
  order_id TEXT NOT NULL,
  line_index INTEGER NOT NULL,
  menu_item_id TEXT NOT NULL,
  size TEXT,
  quantity INTEGER NOT NULL,
  topping_ids_json TEXT,
  PRIMARY KEY (order_id, line_index)
);

CREATE TABLE IF NOT EXISTS deliveries (
  order_id TEXT PRIMARY KEY,
  driver_id TEXT,
  assigned_at TEXT,
  delivered_at TEXT
);