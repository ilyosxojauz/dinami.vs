CREATE TABLE portfolio (
  id TEXT PRIMARY KEY,
  url TEXT NOT NULL UNIQUE CHECK (url LIKE 'https://www.instagram.com/reel/%'),
  sort_order INTEGER NOT NULL UNIQUE CHECK (sort_order >= 0)
) STRICT;

CREATE TABLE pricing_packages (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('video', 'instagram')),
  quantity INTEGER CHECK (quantity > 0),
  amount_minor INTEGER NOT NULL CHECK (amount_minor >= 0),
  currency TEXT NOT NULL CHECK (currency = 'USD'),
  sort_order INTEGER NOT NULL UNIQUE CHECK (sort_order >= 0),
  CHECK ((kind = 'video' AND quantity IS NOT NULL) OR (kind = 'instagram' AND quantity IS NULL))
) STRICT;

CREATE TABLE services (
  id TEXT PRIMARY KEY,
  sort_order INTEGER NOT NULL UNIQUE CHECK (sort_order >= 0)
) STRICT;

CREATE TABLE service_translations (
  service_id TEXT NOT NULL REFERENCES services(id) ON DELETE CASCADE,
  locale TEXT NOT NULL CHECK (locale IN ('uz', 'ru', 'en')),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  PRIMARY KEY (service_id, locale)
) STRICT;

CREATE TABLE page_content (
  page TEXT NOT NULL,
  locale TEXT NOT NULL CHECK (locale IN ('uz', 'ru', 'en')),
  title TEXT NOT NULL,
  introduction TEXT NOT NULL,
  PRIMARY KEY (page, locale)
) STRICT;

CREATE TABLE team_roles (
  id TEXT PRIMARY KEY,
  member_count INTEGER NOT NULL CHECK (member_count >= 0)
) STRICT;

CREATE TABLE statistics (
  id TEXT PRIMARY KEY,
  value INTEGER NOT NULL CHECK (value >= 0),
  minimum INTEGER NOT NULL DEFAULT 0 CHECK (minimum IN (0, 1))
) STRICT;

CREATE TABLE faq_items (
  id TEXT PRIMARY KEY,
  sort_order INTEGER NOT NULL UNIQUE CHECK (sort_order >= 0)
) STRICT;

CREATE TABLE faq_translations (
  faq_id TEXT NOT NULL REFERENCES faq_items(id) ON DELETE CASCADE,
  locale TEXT NOT NULL CHECK (locale IN ('uz', 'ru', 'en')),
  question TEXT NOT NULL,
  answer TEXT,
  PRIMARY KEY (faq_id, locale)
) STRICT;

CREATE TABLE contact_methods (
  id TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  url TEXT NOT NULL CHECK (url LIKE 'https://%')
) STRICT;

CREATE TABLE site_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  brand_name TEXT NOT NULL,
  owns_equipment INTEGER NOT NULL CHECK (owns_equipment IN (0, 1))
) STRICT;

CREATE TABLE admin_users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE CHECK (email = lower(email)),
  password_hash TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  disabled_at INTEGER
) STRICT;

CREATE TABLE admin_sessions (
  token_hash TEXT PRIMARY KEY,
  admin_id TEXT NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
) STRICT;

CREATE INDEX admin_sessions_expiry ON admin_sessions(expires_at);
CREATE INDEX admin_sessions_admin_id ON admin_sessions(admin_id);

CREATE TABLE admin_login_limits (
  bucket TEXT PRIMARY KEY,
  attempts INTEGER NOT NULL CHECK (attempts > 0),
  expires_at INTEGER NOT NULL
) STRICT;
