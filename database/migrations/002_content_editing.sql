ALTER TABLE portfolio ADD COLUMN visible INTEGER NOT NULL DEFAULT 1 CHECK (visible IN (0, 1));
ALTER TABLE portfolio ADD COLUMN archived INTEGER NOT NULL DEFAULT 0 CHECK (archived IN (0, 1));
ALTER TABLE portfolio ADD COLUMN cover_key TEXT;
CREATE UNIQUE INDEX portfolio_cover_key ON portfolio(cover_key);
CREATE TABLE portfolio_translations (
  portfolio_id TEXT NOT NULL REFERENCES portfolio(id) ON DELETE CASCADE,
  locale TEXT NOT NULL CHECK (locale IN ('uz', 'ru', 'en')),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  PRIMARY KEY (portfolio_id, locale)
) STRICT;

ALTER TABLE pricing_packages ADD COLUMN visible INTEGER NOT NULL DEFAULT 1 CHECK (visible IN (0, 1));
CREATE TABLE pricing_translations (
  pricing_id TEXT NOT NULL REFERENCES pricing_packages(id) ON DELETE CASCADE,
  locale TEXT NOT NULL CHECK (locale IN ('uz', 'ru', 'en')),
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  PRIMARY KEY (pricing_id, locale)
) STRICT;

ALTER TABLE services ADD COLUMN visible INTEGER NOT NULL DEFAULT 1 CHECK (visible IN (0, 1));
ALTER TABLE services ADD COLUMN archived INTEGER NOT NULL DEFAULT 0 CHECK (archived IN (0, 1));

ALTER TABLE page_content ADD COLUMN seo_title TEXT NOT NULL DEFAULT '';
ALTER TABLE page_content ADD COLUMN seo_description TEXT NOT NULL DEFAULT '';
ALTER TABLE faq_translations ADD COLUMN custom_answer TEXT;

CREATE TABLE localized_site_copy (
  field TEXT NOT NULL,
  locale TEXT NOT NULL CHECK (locale IN ('uz', 'ru', 'en')),
  value TEXT NOT NULL,
  PRIMARY KEY (field, locale)
) STRICT;
