-- Farm INN additive parity migration. Non-destructive: new columns/tables/indexes only.
ALTER TABLE farms ADD COLUMN IF NOT EXISTS farm_type VARCHAR(40);
ALTER TABLE farms ADD COLUMN IF NOT EXISTS area_name_en VARCHAR(160);
ALTER TABLE farms ADD COLUMN IF NOT EXISTS area_name_ar VARCHAR(160);
ALTER TABLE farms ADD COLUMN IF NOT EXISTS is_quick_sale BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE farms ADD COLUMN IF NOT EXISTS sale_terms JSONB NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE farms ADD COLUMN IF NOT EXISTS crop_category VARCHAR(40);
ALTER TABLE farms ADD COLUMN IF NOT EXISTS accepts_installments BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE farms ADD COLUMN IF NOT EXISTS accepts_exchange BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE farm_management_requests ADD COLUMN IF NOT EXISTS activity_type VARCHAR(40);
ALTER TABLE farm_management_requests ADD COLUMN IF NOT EXISTS management_type VARCHAR(60);
ALTER TABLE farm_management_requests ADD COLUMN IF NOT EXISTS experience_level VARCHAR(40);
ALTER TABLE farm_management_requests ADD COLUMN IF NOT EXISTS current_state TEXT;
ALTER TABLE farm_management_requests ADD COLUMN IF NOT EXISTS expectations TEXT;

ALTER TABLE farm_management_proposals ADD COLUMN IF NOT EXISTS experience_specialization TEXT;
ALTER TABLE farm_management_proposals ADD COLUMN IF NOT EXISTS previous_farms TEXT;
ALTER TABLE farm_management_proposals ADD COLUMN IF NOT EXISTS availability TEXT;
ALTER TABLE farm_management_proposals ADD COLUMN IF NOT EXISTS references_text TEXT;
ALTER TABLE farm_management_proposals ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

ALTER TABLE partnerships ADD COLUMN IF NOT EXISTS activity_type VARCHAR(40);
ALTER TABLE partnerships ADD COLUMN IF NOT EXISTS partnership_goal VARCHAR(80);
ALTER TABLE partnerships ADD COLUMN IF NOT EXISTS partner_type VARCHAR(80);
ALTER TABLE partnerships ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

ALTER TABLE quick_buy_requests ADD COLUMN IF NOT EXISTS desired_details TEXT;
ALTER TABLE quick_buy_requests ADD COLUMN IF NOT EXISTS assets_json JSONB NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE quick_buy_requests ADD COLUMN IF NOT EXISTS assets_subtotal NUMERIC NOT NULL DEFAULT 0;
ALTER TABLE quick_buy_requests ADD COLUMN IF NOT EXISTS accepts_installments BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE quick_buy_requests ADD COLUMN IF NOT EXISTS accepts_exchange BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE quick_sell_requests ADD COLUMN IF NOT EXISTS activity_type VARCHAR(40);
ALTER TABLE quick_sell_requests ADD COLUMN IF NOT EXISTS water_source VARCHAR(60);

ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS contact_name VARCHAR(160);
ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS privacy_consent BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

ALTER TABLE human_resources ADD COLUMN IF NOT EXISTS employment_type VARCHAR(40);
ALTER TABLE human_resources ADD COLUMN IF NOT EXISTS qualification TEXT;
ALTER TABLE human_resources ADD COLUMN IF NOT EXISTS work_history TEXT;
ALTER TABLE human_resources ADD COLUMN IF NOT EXISTS email VARCHAR(190);
ALTER TABLE human_resources ADD COLUMN IF NOT EXISTS cv_media_id BIGINT REFERENCES media_items(id) ON DELETE SET NULL;
ALTER TABLE human_resources ADD COLUMN IF NOT EXISTS photo_media_id BIGINT REFERENCES media_items(id) ON DELETE SET NULL;
ALTER TABLE human_resources ADD COLUMN IF NOT EXISTS public_consent BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE human_resources ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

CREATE TABLE IF NOT EXISTS farm_favorites (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  farm_id BIGINT NOT NULL REFERENCES farms(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, farm_id)
);

CREATE TABLE IF NOT EXISTS farm_compare_items (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  farm_id BIGINT NOT NULL REFERENCES farms(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, farm_id)
);

CREATE TABLE IF NOT EXISTS saved_search_alerts (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT REFERENCES users(id) ON DELETE CASCADE,
  phone VARCHAR(32),
  email VARCHAR(190),
  criteria_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS farm_visit_requests (
  id BIGSERIAL PRIMARY KEY,
  farm_id BIGINT NOT NULL REFERENCES farms(id) ON DELETE CASCADE,
  user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
  name VARCHAR(160) NOT NULL,
  phone VARCHAR(40) NOT NULL,
  preferred_at TIMESTAMPTZ,
  message TEXT,
  status VARCHAR(40) NOT NULL DEFAULT 'new',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS content_reports (
  id BIGSERIAL PRIMARY KEY,
  reporter_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
  resource_type VARCHAR(60) NOT NULL,
  resource_id VARCHAR(80) NOT NULL,
  reason VARCHAR(120) NOT NULL,
  details TEXT,
  status VARCHAR(40) NOT NULL DEFAULT 'new',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_notifications (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title_en VARCHAR(200) NOT NULL,
  title_ar VARCHAR(200) NOT NULL,
  body_en TEXT,
  body_ar TEXT,
  link_path VARCHAR(300),
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_user_notifications_user_created ON user_notifications(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS professional_profiles (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  headline_en VARCHAR(200),
  headline_ar VARCHAR(200),
  specialization TEXT,
  experience_years INTEGER NOT NULL DEFAULT 0,
  experience_level VARCHAR(40),
  previous_farms TEXT,
  availability TEXT,
  references_text TEXT,
  governorate_id BIGINT REFERENCES taxonomy_locations(id) ON DELETE SET NULL,
  status VARCHAR(40) NOT NULL DEFAULT 'pending_review',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
