import { db } from './index.mjs';
import { hashPassword } from '../utils/auth-crypto.mjs';


async function addSqliteColumn(table, column, definition) {
  const cols = (await db.query(`PRAGMA table_info(${table})`)).rows;
  if (!cols.some(c => c.name === column)) {
    await db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

async function runSqliteParityMigration() {
  const columns = [
    ['farms','farm_type','TEXT'], ['farms','area_name_en','TEXT'], ['farms','area_name_ar','TEXT'],
    ['farms','is_quick_sale','INTEGER NOT NULL DEFAULT 0'], ['farms','sale_terms',"TEXT NOT NULL DEFAULT '[]'"],
    ['farms','crop_category','TEXT'], ['farms','accepts_installments','INTEGER NOT NULL DEFAULT 0'],
    ['farms','accepts_exchange','INTEGER NOT NULL DEFAULT 0'],
    ['farm_management_requests','activity_type','TEXT'], ['farm_management_requests','management_type','TEXT'],
    ['farm_management_requests','experience_level','TEXT'], ['farm_management_requests','current_state','TEXT'],
    ['farm_management_requests','expectations','TEXT'],
    ['farm_management_proposals','experience_specialization','TEXT'], ['farm_management_proposals','previous_farms','TEXT'],
    ['farm_management_proposals','availability','TEXT'], ['farm_management_proposals','references_text','TEXT'],
    ['farm_management_proposals','updated_at',"TEXT NOT NULL DEFAULT (datetime('now'))"],
    ['partnerships','activity_type','TEXT'], ['partnerships','partnership_goal','TEXT'],
    ['partnerships','partner_type','TEXT'], ['partnerships','updated_at',"TEXT NOT NULL DEFAULT (datetime('now'))"],
    ['quick_buy_requests','desired_details','TEXT'], ['quick_buy_requests','assets_json',"TEXT NOT NULL DEFAULT '[]'"],
    ['quick_buy_requests','assets_subtotal','REAL NOT NULL DEFAULT 0'],
    ['quick_buy_requests','accepts_installments','INTEGER NOT NULL DEFAULT 0'],
    ['quick_buy_requests','accepts_exchange','INTEGER NOT NULL DEFAULT 0'],
    ['quick_sell_requests','activity_type','TEXT'], ['quick_sell_requests','water_source','TEXT'],
    ['suppliers','contact_name','TEXT'], ['suppliers','privacy_consent','INTEGER NOT NULL DEFAULT 0'],
    ['suppliers','updated_at',"TEXT NOT NULL DEFAULT (datetime('now'))"],
    ['human_resources','employment_type','TEXT'], ['human_resources','qualification','TEXT'],
    ['human_resources','work_history','TEXT'], ['human_resources','email','TEXT'],
    ['human_resources','cv_media_id','INTEGER'], ['human_resources','photo_media_id','INTEGER'],
    ['human_resources','public_consent','INTEGER NOT NULL DEFAULT 0'],
    ['human_resources','updated_at',"TEXT NOT NULL DEFAULT (datetime('now'))"]
  ];
  for (const [table, column, definition] of columns) await addSqliteColumn(table, column, definition);
  await db.exec(`
    CREATE TABLE IF NOT EXISTS farm_favorites (
      id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      farm_id INTEGER NOT NULL REFERENCES farms(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL DEFAULT (datetime('now')), UNIQUE(user_id, farm_id)
    );
    CREATE TABLE IF NOT EXISTS farm_compare_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      farm_id INTEGER NOT NULL REFERENCES farms(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL DEFAULT (datetime('now')), UNIQUE(user_id, farm_id)
    );
    CREATE TABLE IF NOT EXISTS saved_search_alerts (
      id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      phone TEXT, email TEXT, criteria_json TEXT NOT NULL DEFAULT '{}', is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS farm_visit_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT, farm_id INTEGER NOT NULL REFERENCES farms(id) ON DELETE CASCADE,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL, name TEXT NOT NULL, phone TEXT NOT NULL,
      preferred_at TEXT, message TEXT, status TEXT NOT NULL DEFAULT 'new',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS content_reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT, reporter_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      resource_type TEXT NOT NULL, resource_id TEXT NOT NULL, reason TEXT NOT NULL, details TEXT,
      status TEXT NOT NULL DEFAULT 'new', created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS user_notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title_en TEXT NOT NULL, title_ar TEXT NOT NULL, body_en TEXT, body_ar TEXT, link_path TEXT,
      read_at TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_user_notifications_user_created ON user_notifications(user_id, created_at DESC);
    CREATE TABLE IF NOT EXISTS professional_profiles (
      id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
      headline_en TEXT, headline_ar TEXT, specialization TEXT, experience_years INTEGER NOT NULL DEFAULT 0,
      experience_level TEXT, previous_farms TEXT, availability TEXT, references_text TEXT,
      governorate_id INTEGER REFERENCES taxonomy_locations(id) ON DELETE SET NULL,
      status TEXT NOT NULL DEFAULT 'pending_review', created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

export async function runMigrations() {
  await db.init();
  console.log('[FARMINN Migration] Running database migrations...');

  if (db.driver === 'pg') {
    // In PostgreSQL, execute full standard SQL files
    const fs = await import('node:fs');
    const path = await import('node:path');
    const { config } = await import('../config.mjs');
    
    const sql1 = fs.readFileSync(path.join(config.rootDir, 'foundation/database/postgresql/001_core_schema.sql'), 'utf8');
    const sql2 = fs.readFileSync(path.join(config.rootDir, 'foundation/database/postgresql/002_farminn_marketplace.sql'), 'utf8');
    const sql3 = fs.readFileSync(path.join(config.rootDir, 'foundation/database/postgresql/003_farminn_parity.sql'), 'utf8');
    
    await db.exec(sql1);
    await db.exec(sql2);
    await db.exec(sql3);
    console.log('[FARMINN Migration] Applied PostgreSQL migrations 001, 002 and additive parity migration 003 successfully.');
  } else {
    // In SQLite dev mode, create standard compatible schema
    await db.exec(`
      CREATE TABLE IF NOT EXISTS roles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        slug TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        description TEXT,
        is_system INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS role_permissions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        role_id INTEGER NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
        permission_key TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        UNIQUE(role_id, permission_key)
      );

      CREATE TABLE IF NOT EXISTS media_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        original_name TEXT NOT NULL,
        stored_filename TEXT NOT NULL UNIQUE,
        storage_path TEXT NOT NULL,
        mime_type TEXT NOT NULL,
        extension TEXT NOT NULL,
        size_bytes INTEGER NOT NULL,
        sha256_checksum TEXT NOT NULL,
        folder TEXT NOT NULL DEFAULT 'general',
        alt_translations TEXT,
        uploaded_by INTEGER,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        full_name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        pending_email TEXT,
        mobile_number TEXT,
        password_hash TEXT NOT NULL,
        role_id INTEGER NOT NULL REFERENCES roles(id),
        account_type TEXT NOT NULL DEFAULT 'buyer',
        avatar_media_id INTEGER REFERENCES media_items(id),
        preferred_language TEXT NOT NULL DEFAULT 'en',
        is_active INTEGER NOT NULL DEFAULT 1,
        email_verified_at TEXT,
        last_login_at TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS user_sessions (
        id TEXT PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        token_hash TEXT NOT NULL UNIQUE,
        ip_address TEXT,
        user_agent TEXT,
        remember_me INTEGER NOT NULL DEFAULT 0,
        expires_at TEXT NOT NULL,
        revoked_at TEXT,
        last_seen_at TEXT NOT NULL DEFAULT (datetime('now')),
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS password_reset_tokens (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        token_hash TEXT NOT NULL UNIQUE,
        expires_at TEXT NOT NULL,
        used_at TEXT,
        ip_address TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS website_settings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        setting_key TEXT NOT NULL UNIQUE,
        setting_value TEXT NOT NULL,
        group_name TEXT NOT NULL DEFAULT 'general',
        is_public INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS taxonomy_locations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        slug TEXT NOT NULL UNIQUE,
        name_en TEXT NOT NULL,
        name_ar TEXT NOT NULL,
        region TEXT DEFAULT 'Egypt',
        sort_order INTEGER NOT NULL DEFAULT 0,
        is_active INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS taxonomy_categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        slug TEXT NOT NULL UNIQUE,
        name_en TEXT NOT NULL,
        name_ar TEXT NOT NULL,
        category_type TEXT NOT NULL,
        icon_name TEXT,
        sort_order INTEGER NOT NULL DEFAULT 0,
        is_active INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS farms (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        slug TEXT NOT NULL UNIQUE,
        user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        purpose TEXT NOT NULL DEFAULT 'sale',
        title_en TEXT NOT NULL,
        title_ar TEXT NOT NULL,
        description_en TEXT,
        description_ar TEXT,
        governorate_id INTEGER REFERENCES taxonomy_locations(id),
        city_en TEXT,
        city_ar TEXT,
        location_details_en TEXT,
        location_details_ar TEXT,
        area_feddan REAL NOT NULL DEFAULT 0,
        area_qirat INTEGER NOT NULL DEFAULT 0,
        price REAL NOT NULL DEFAULT 0,
        price_per_feddan REAL DEFAULT 0,
        currency TEXT NOT NULL DEFAULT 'EGP',
        water_source TEXT DEFAULT 'artesian_well',
        water_details_en TEXT,
        water_details_ar TEXT,
        irrigation_system TEXT DEFAULT 'drip',
        electricity_source TEXT DEFAULT 'grid',
        soil_type TEXT DEFAULT 'sandy',
        legal_status TEXT DEFAULT 'registered',
        facilities TEXT DEFAULT '[]',
        crops TEXT DEFAULT '[]',
        status TEXT NOT NULL DEFAULT 'approved',
        is_featured INTEGER NOT NULL DEFAULT 0,
        view_count INTEGER NOT NULL DEFAULT 0,
        contact_name TEXT,
        contact_phone TEXT,
        contact_whatsapp TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS farm_media (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        farm_id INTEGER NOT NULL REFERENCES farms(id) ON DELETE CASCADE,
        media_item_id INTEGER REFERENCES media_items(id) ON DELETE SET NULL,
        image_url TEXT NOT NULL,
        sort_order INTEGER NOT NULL DEFAULT 0,
        is_cover INTEGER NOT NULL DEFAULT 0,
        caption_en TEXT,
        caption_ar TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS farm_documents (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        farm_id INTEGER NOT NULL REFERENCES farms(id) ON DELETE CASCADE,
        title_en TEXT NOT NULL,
        title_ar TEXT NOT NULL,
        document_type TEXT NOT NULL DEFAULT 'legal_deed',
        document_url TEXT,
        is_verified INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS farm_inquiries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        farm_id INTEGER NOT NULL REFERENCES farms(id) ON DELETE CASCADE,
        user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        name TEXT NOT NULL,
        phone TEXT NOT NULL,
        email TEXT,
        message TEXT,
        status TEXT NOT NULL DEFAULT 'new',
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS farm_management_requests (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        owner_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        title_en TEXT NOT NULL,
        title_ar TEXT NOT NULL,
        governorate_id INTEGER REFERENCES taxonomy_locations(id),
        area_feddan REAL NOT NULL DEFAULT 0,
        crops_activity TEXT,
        required_services TEXT DEFAULT '[]',
        budget_range TEXT,
        details TEXT,
        contact_name TEXT NOT NULL,
        contact_phone TEXT NOT NULL,
        contact_whatsapp TEXT,
        status TEXT NOT NULL DEFAULT 'open',
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS farm_management_proposals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        request_id INTEGER NOT NULL REFERENCES farm_management_requests(id) ON DELETE CASCADE,
        manager_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        manager_name TEXT NOT NULL,
        manager_phone TEXT NOT NULL,
        proposed_fee REAL NOT NULL DEFAULT 0,
        fee_type TEXT NOT NULL DEFAULT 'fixed_monthly',
        duration_months INTEGER DEFAULT 12,
        proposal_details TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending',
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS partnerships (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        title_en TEXT NOT NULL,
        title_ar TEXT NOT NULL,
        governorate_id INTEGER REFERENCES taxonomy_locations(id),
        area_feddan REAL NOT NULL DEFAULT 0,
        required_capital REAL NOT NULL DEFAULT 0,
        partnership_type TEXT NOT NULL DEFAULT 'capital_investor',
        equity_share_percent REAL NOT NULL DEFAULT 0,
        objectives_en TEXT,
        objectives_ar TEXT,
        conditions_en TEXT,
        conditions_ar TEXT,
        contact_name TEXT NOT NULL,
        contact_phone TEXT NOT NULL,
        contact_whatsapp TEXT,
        status TEXT NOT NULL DEFAULT 'active',
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS partnership_applications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        partnership_id INTEGER NOT NULL REFERENCES partnerships(id) ON DELETE CASCADE,
        applicant_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        applicant_name TEXT NOT NULL,
        applicant_phone TEXT NOT NULL,
        offered_capital REAL DEFAULT 0,
        proposal_message TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending',
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS quick_buy_requests (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        full_name TEXT NOT NULL,
        phone TEXT NOT NULL,
        whatsapp TEXT,
        governorate_id INTEGER REFERENCES taxonomy_locations(id),
        min_area_feddan REAL DEFAULT 0,
        max_area_feddan REAL DEFAULT 0,
        available_cash REAL NOT NULL DEFAULT 0,
        exchange_asset_type TEXT DEFAULT 'none',
        exchange_asset_description TEXT,
        status TEXT NOT NULL DEFAULT 'new',
        admin_notes TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS quick_sell_requests (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        full_name TEXT NOT NULL,
        phone TEXT NOT NULL,
        whatsapp TEXT,
        farm_name TEXT NOT NULL,
        governorate_id INTEGER REFERENCES taxonomy_locations(id),
        area_feddan REAL NOT NULL DEFAULT 0,
        asking_price REAL NOT NULL DEFAULT 0,
        accepts_installments INTEGER NOT NULL DEFAULT 0,
        accepts_exchange INTEGER NOT NULL DEFAULT 0,
        exchange_preferences TEXT,
        farm_details TEXT,
        status TEXT NOT NULL DEFAULT 'new',
        admin_notes TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS suppliers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        slug TEXT NOT NULL UNIQUE,
        company_name_en TEXT NOT NULL,
        company_name_ar TEXT NOT NULL,
        logo_url TEXT,
        category_slug TEXT NOT NULL,
        description_en TEXT,
        description_ar TEXT,
        governorate_id INTEGER REFERENCES taxonomy_locations(id),
        phone TEXT NOT NULL,
        whatsapp TEXT,
        email TEXT,
        website_url TEXT,
        products_services TEXT DEFAULT '[]',
        is_verified INTEGER NOT NULL DEFAULT 1,
        status TEXT NOT NULL DEFAULT 'active',
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS human_resources (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        slug TEXT NOT NULL UNIQUE,
        full_name_en TEXT NOT NULL,
        full_name_ar TEXT NOT NULL,
        title_en TEXT NOT NULL,
        title_ar TEXT NOT NULL,
        category_slug TEXT NOT NULL,
        experience_years INTEGER NOT NULL DEFAULT 1,
        governorate_id INTEGER REFERENCES taxonomy_locations(id),
        bio_en TEXT,
        bio_ar TEXT,
        skills TEXT DEFAULT '[]',
        avatar_url TEXT,
        phone TEXT NOT NULL,
        whatsapp TEXT,
        is_verified INTEGER NOT NULL DEFAULT 1,
        status TEXT NOT NULL DEFAULT 'active',
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS security_audit_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        action TEXT NOT NULL,
        resource_type TEXT NOT NULL,
        resource_id TEXT,
        ip_address TEXT,
        user_agent TEXT,
        details TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS contact_inquiries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT,
        subject TEXT,
        message TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'new',
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
    `);
    await runSqliteParityMigration();
    console.log('[FARMINN Migration] SQLite development schema initialized successfully.');
  }

  // Run seed
  const { seedDatabase } = await import('./seed.mjs');
  await seedDatabase();
}

