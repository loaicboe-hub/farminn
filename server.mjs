import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

import { config } from './src/config.mjs';
import { db } from './src/db/index.mjs';
import { runMigrations } from './src/db/migrate.mjs';
import { setSecurityHeaders, parseCookies, setCookie, ensureCsrfCookie, verifyCsrfRequest } from './src/middleware/security.mjs';
import { getSessionUser } from './src/middleware/auth.mjs';

import { handleAuthRoutes } from './src/routes/auth.mjs';
import { handleMarketplaceRoutes } from './src/routes/marketplace.mjs';
import { handleUserPortalRoutes } from './src/routes/user-portal.mjs';
import { handleAdminRoutes } from './src/routes/admin.mjs';
import { handleParityRoutes } from './src/routes/parity.mjs';

import { renderShell } from './src/views/layout.mjs';
import {
  renderHomePage,
  renderFarmsPage,
  renderFarmDetailPage,
  renderManagementPage,
  renderPartnershipsPage,
  renderQuickBuyPage,
  renderQuickSellPage,
  renderSuppliersPage,
  renderHumanResourcesPage,
  renderAboutPage,
  renderContactPage,
  renderTermsPage,
  renderSignInPage,
  renderResetPasswordPage,
  renderUserDashboardPage
} from './src/views/pages.mjs';
import { renderAdminDashboard } from './src/views/admin-view.mjs';
import {
  renderStaticParityPage, renderSupplierApplyPage, renderHrApplyPage,
  renderPortalParityPage, renderPartnershipDetailPage
} from './src/views/parity-pages.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const MIME_TYPES = {
  '.css': 'text/css; charset=UTF-8',
  '.js': 'application/javascript; charset=UTF-8',
  '.mjs': 'application/javascript; charset=UTF-8',
  '.json': 'application/json; charset=UTF-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=UTF-8'
};

async function getSettingsMap() {
  const rows = (await db.query('SELECT setting_key, setting_value FROM website_settings WHERE is_public = 1')).rows;
  const map = {};
  for (const r of rows) map[r.setting_key] = r.setting_value;
  return map;
}

let isDbReady = false;
let dbInitPromise = null;

export async function ensureDatabaseReady() {
  if (isDbReady) return;
  if (!dbInitPromise) {
    dbInitPromise = (async () => {
      try {
        await runMigrations();
        isDbReady = true;
      } catch (err) {
        console.error('[FARMINN DB Init Error]', err);
        isDbReady = true;
      }
    })();
  }
  await dbInitPromise;
}

export async function app(req, res) {
  setSecurityHeaders(res);

  // Issue the double-submit CSRF cookie on every request (if absent) so
  // browser clients can echo it back on mutating API calls.
  ensureCsrfCookie(req, res);

  // Transparently gzip-compress text responses when the client accepts gzip.
  // Node flushes headers as soon as writeHead() is called, so intercept it:
  // buffer the status/headers and flush them from the wrapped res.end, after
  // deciding on compression. Headers set via setHeader (security headers,
  // cookies) still merge in when the real writeHead runs.
  const originalWriteHead = res.writeHead.bind(res);
  const originalEnd = res.end.bind(res);
  let pendingHead = null;
  res.writeHead = function deferredWriteHead(statusCode, statusMessage, headers) {
    if (typeof statusMessage === 'object' && statusMessage !== null) {
      headers = statusMessage;
      statusMessage = undefined;
    }
    pendingHead = { statusCode, statusMessage, headers: { ...(headers || {}) } };
    return res;
  };
  res.end = function gzipAwareEnd(chunk, encoding, callback) {
    if (typeof chunk === 'function') { callback = chunk; chunk = undefined; encoding = undefined; }
    else if (typeof encoding === 'function') { callback = encoding; encoding = undefined; }
    const flushHead = (extraHeaders) => {
      if (!pendingHead) return;
      const merged = { ...pendingHead.headers, ...(extraHeaders || {}) };
      if (pendingHead.statusMessage !== undefined) originalWriteHead(pendingHead.statusCode, pendingHead.statusMessage, merged);
      else originalWriteHead(pendingHead.statusCode, merged);
      pendingHead = null;
    };
    if (chunk === undefined || chunk === null) { flushHead(); return originalEnd(chunk, callback); }
    const buf = Buffer.isBuffer(chunk)
      ? chunk
      : Buffer.from(String(chunk), typeof encoding === 'string' ? encoding : 'utf8');
    const headerValue = (name) => {
      if (pendingHead && pendingHead.headers) {
        for (const key of Object.keys(pendingHead.headers)) {
          if (key.toLowerCase() === name.toLowerCase()) return pendingHead.headers[key];
        }
      }
      return res.getHeader(name);
    };
    const contentType = String(headerValue('Content-Type') || '');
    const compressible = /^(text\/html|text\/css|application\/javascript)/.test(contentType);
    const acceptsGzip = String(req.headers['accept-encoding'] || '').includes('gzip');
    if (compressible && buf.length > 512 && acceptsGzip && !headerValue('Content-Encoding')) {
      flushHead({ 'Content-Encoding': 'gzip', Vary: 'Accept-Encoding' });
      return originalEnd(zlib.gzipSync(buf), callback);
    }
    flushHead();
    return originalEnd(buf, callback);
  };

  // 0. Ensure Database is ready for Serverless invocations
  await ensureDatabaseReady();

  // 1. Resolve original URL when running under Vercel rewrite or proxy
  const parsedIncoming = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const paramUrl = parsedIncoming.searchParams.get('__url');

  let effectivePath = req.url;
  if (paramUrl && !paramUrl.includes(':path*') && !paramUrl.includes('$1')) {
    effectivePath = paramUrl.startsWith('/') ? paramUrl : ('/' + paramUrl);
  } else {
    const rawPath = parsedIncoming.pathname;
    if (rawPath === '/api' || rawPath === '/api/index.js' || rawPath === '/server.mjs') {
      const headerPath = req.headers['x-matched-path'] || req.headers['x-forwarded-uri'] || req.headers['x-now-route-matches'];
      if (headerPath && headerPath !== '/api' && headerPath !== '/api/index.js' && !headerPath.includes(':')) {
        effectivePath = headerPath.startsWith('/') ? headerPath : ('/' + headerPath);
      } else {
        effectivePath = '/';
      }
    }
  }

  // Clean __url from query string so it doesn't pollute queryParams
  const cleanSearch = new URLSearchParams(parsedIncoming.searchParams);
  cleanSearch.delete('__url');
  const remainingQuery = cleanSearch.toString();
  req.url = effectivePath + (remainingQuery ? (effectivePath.includes('?') ? '&' : '?') + remainingQuery : '');

  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = parsedUrl.pathname;
  const queryParams = parsedUrl.searchParams;

  if (pathname.startsWith('/storage/uploads/private/')) {
    res.writeHead(403, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Private file access denied' }));
    return;
  }

  // 1. Static Asset Serving
  if (
    pathname.startsWith('/foundation/design-system/') ||
    pathname.startsWith('/foundation/layouts/') ||
    pathname.startsWith('/storage/uploads/') ||
    pathname.startsWith('/public/assets/') ||
    pathname.startsWith('/docs/')
  ) {
    const safePath = path.normalize(path.join(__dirname, pathname));
    if (!safePath.startsWith(__dirname + path.sep)) { res.writeHead(403); res.end('Forbidden'); return; }
    if (fs.existsSync(safePath) && fs.statSync(safePath).isFile()) {
      const ext = path.extname(safePath).toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
        'Cache-Control': 'public, max-age=86400'
      });
      const fileData = fs.readFileSync(safePath);
      res.end(fileData);
      return;
    }
  }

  try {
    // 2. REST API Routers
    if (pathname.startsWith('/api/') && ['POST','PUT','PATCH','DELETE'].includes(req.method)) {
      const origin = req.headers.origin;
      if (origin) {
        try {
          const originHost = new URL(origin).host;
          if (originHost !== req.headers.host) {
            res.writeHead(403, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Cross-origin request rejected' }));
            return;
          }
        } catch {
          res.writeHead(403, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Invalid origin' }));
          return;
        }
      }
      // Double-submit CSRF gate: mutating API calls must echo the farminn_csrf
      // cookie value in the X-CSRF-Token header. This single gate covers the
      // parity/auth/my/admin/marketplace handlers dispatched below.
      if (!verifyCsrfRequest(req)) {
        res.writeHead(403, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'CSRF token missing or invalid' }));
        return;
      }
      const parityHandled = await handleParityRoutes(req, res, pathname, queryParams);
      if (parityHandled) return;
    }
    if (req.method === 'GET' && pathname.startsWith('/api/')) {
      const parityHandled = await handleParityRoutes(req, res, pathname, queryParams);
      if (parityHandled) return;
    }
    if (pathname.startsWith('/api/auth/')) {
      const handled = await handleAuthRoutes(req, res, pathname);
      if (handled) return;
    }

    if (pathname.startsWith('/api/my/')) {
      const handled = await handleUserPortalRoutes(req, res, pathname);
      if (handled) return;
    }

    if (pathname.startsWith('/api/admin/')) {
      const handled = await handleAdminRoutes(req, res, pathname);
      if (handled) return;
    }

    if (pathname.startsWith('/api/')) {
      const handled = await handleMarketplaceRoutes(req, res, pathname, queryParams);
      if (handled) return;
    }

    // 3. Root Language Redirection
    if (pathname === '/') {
      const cookies = parseCookies(req);
      const userLang = cookies.site_lang || (req.headers['accept-language']?.includes('ar') ? 'ar' : 'en');
      const targetLang = ['ar', 'en'].includes(userLang) ? userLang : 'ar';
      res.writeHead(302, { Location: `/${targetLang}` });
      res.end();
      return;
    }

    // 4. Admin Dashboard Route (/admin)
    if (pathname === '/admin' || pathname === '/admin/') {
      const user = await getSessionUser(req);
      if (!user || !['super_admin', 'admin', 'editor'].includes(user.role_slug)) {
        res.writeHead(302, { Location: '/en/sign-in?redirect=/admin' });
        res.end();
        return;
      }

      const cookies = parseCookies(req);
      const adminLang = cookies.site_lang === 'ar' ? 'ar' : 'en';

      // Fetch real DB data for admin
      const totalFarms = (await db.query('SELECT COUNT(*) as count FROM farms')).rows[0]?.count || 0;
      const pendingFarms = (await db.query("SELECT COUNT(*) as count FROM farms WHERE status = 'pending_review'")).rows[0]?.count || 0;
      const approvedFarms = (await db.query("SELECT COUNT(*) as count FROM farms WHERE status = 'approved'")).rows[0]?.count || 0;
      const totalFeddans = (await db.query('SELECT SUM(area_feddan) as total FROM farms')).rows[0]?.total || 0;
      const mgmtRequestsCount = (await db.query('SELECT COUNT(*) as count FROM farm_management_requests')).rows[0]?.count || 0;
      const proposalsCount = (await db.query('SELECT COUNT(*) as count FROM farm_management_proposals')).rows[0]?.count || 0;
      const partnershipsCount = (await db.query('SELECT COUNT(*) as count FROM partnerships')).rows[0]?.count || 0;
      const quickBuyCount = (await db.query('SELECT COUNT(*) as count FROM quick_buy_requests')).rows[0]?.count || 0;
      const quickSellCount = (await db.query('SELECT COUNT(*) as count FROM quick_sell_requests')).rows[0]?.count || 0;
      const usersCount = (await db.query('SELECT COUNT(*) as count FROM users')).rows[0]?.count || 0;

      const farms = (await db.query(
        `SELECT f.*, l.name_en as gov_name_en, u.full_name as owner_name
         FROM farms f
         JOIN taxonomy_locations l ON f.governorate_id = l.id
         LEFT JOIN users u ON f.user_id = u.id
         ORDER BY f.created_at DESC`
      )).rows;

      const mgmt = (await db.query(
        `SELECT r.*, l.name_en as gov_name_en,
                (SELECT COUNT(*) FROM farm_management_proposals WHERE request_id = r.id) as proposals_count
         FROM farm_management_requests r
         JOIN taxonomy_locations l ON r.governorate_id = l.id
         ORDER BY r.created_at DESC`
      )).rows;

      const parts = (await db.query(
        `SELECT p.*, l.name_en as gov_name_en,
                (SELECT COUNT(*) FROM partnership_applications WHERE partnership_id = p.id) as applicants_count
         FROM partnerships p
         JOIN taxonomy_locations l ON p.governorate_id = l.id
         ORDER BY p.created_at DESC`
      )).rows;

      const qb = (await db.query('SELECT * FROM quick_buy_requests ORDER BY created_at DESC')).rows;
      const qs = (await db.query('SELECT * FROM quick_sell_requests ORDER BY created_at DESC')).rows;
      const allUsers = (await db.query(
        `SELECT u.*, r.slug as role_slug, r.name as role_name
         FROM users u
         JOIN roles r ON u.role_id = r.id
         ORDER BY u.created_at DESC`
      )).rows;
      const allSettings = (await db.query('SELECT * FROM website_settings ORDER BY group_name, setting_key')).rows;
      const adminSuppliers = (await db.query('SELECT * FROM suppliers ORDER BY created_at DESC LIMIT 200')).rows;
      const adminHr = (await db.query('SELECT * FROM human_resources ORDER BY created_at DESC LIMIT 200')).rows;
      const adminReports = (await db.query('SELECT * FROM content_reports ORDER BY created_at DESC LIMIT 200')).rows;
      const adminInquiries = (await db.query('SELECT * FROM farm_inquiries ORDER BY created_at DESC LIMIT 200')).rows;
      const adminAudit = (await db.query('SELECT * FROM security_audit_logs ORDER BY created_at DESC LIMIT 200')).rows;

      const adminHtml = renderAdminDashboard({
        lang: adminLang,
        user,
        metrics: {
          totalFarms: Number(totalFarms),
          pendingFarms: Number(pendingFarms),
          approvedFarms: Number(approvedFarms),
          totalFeddans: Math.round(Number(totalFeddans)),
          mgmtRequests: Number(mgmtRequestsCount),
          proposals: Number(proposalsCount),
          partnerships: Number(partnershipsCount),
          quickBuy: Number(quickBuyCount),
          quickSell: Number(quickSellCount),
          users: Number(usersCount)
        },
        farms,
        mgmtRequests: mgmt,
        partnerships: parts,
        quickBuy: qb,
        quickSell: qs,
        users: allUsers,
        settings: allSettings,
        suppliers: adminSuppliers,
        humanResources: adminHr,
        reports: adminReports,
        inquiries: adminInquiries,
        auditLogs: adminAudit
      });

      res.writeHead(200, { 'Content-Type': 'text/html; charset=UTF-8' });
      res.end(adminHtml);
      return;
    }

    // 5. Bilingual Public Website Router (/:lang/...)
    const langMatch = pathname.match(/^\/(ar|en)(\/.*)?$/);
    if (langMatch) {
      const lang = langMatch[1];
      const subpath = langMatch[2] || '';
      const user = await getSessionUser(req);
      const settings = await getSettingsMap();

      // Home (/:lang or /:lang/ or /:lang/index)
      if (subpath === '' || subpath === '/' || subpath === '/index.js' || subpath === '/index.html' || subpath === '/index') {
        const locations = (await db.query('SELECT id, slug, name_en, name_ar FROM taxonomy_locations WHERE is_active = 1 ORDER BY sort_order')).rows;
        const categories = (await db.query('SELECT id, slug, name_en, name_ar FROM taxonomy_categories WHERE is_active = 1 ORDER BY sort_order')).rows;
        const farms = (await db.query(
          `SELECT f.*, l.name_en as gov_name_en, l.name_ar as gov_name_ar,
                  (SELECT image_url FROM farm_media WHERE farm_id = f.id ORDER BY is_cover DESC LIMIT 1) as cover_image
           FROM farms f
           JOIN taxonomy_locations l ON f.governorate_id = l.id
           WHERE f.status = 'approved'
           ORDER BY f.is_featured DESC, f.created_at DESC LIMIT 6`
        )).rows;
        const suppliers = (await db.query("SELECT * FROM suppliers WHERE status = 'active' LIMIT 3")).rows;
        const hr = (await db.query("SELECT * FROM human_resources WHERE status = 'active' LIMIT 3")).rows;

        const statsRow = (await db.query(`SELECT
          (SELECT COUNT(*) FROM farms WHERE status='approved') AS listings,
          (SELECT COALESCE(SUM(area_feddan),0) FROM farms WHERE status='approved') AS feddans,
          (SELECT COUNT(*) FROM farms WHERE status='approved') + (SELECT COUNT(*) FROM farm_management_requests WHERE status='open') + (SELECT COUNT(*) FROM partnerships WHERE status='active') AS opportunities,
          (SELECT COUNT(DISTINCT governorate_id) FROM farms WHERE status='approved') AS governorates`)).rows[0] || {};
        const marketIndex = (await db.query(`SELECT l.slug,l.name_en,l.name_ar,
          AVG(CASE WHEN f.purpose IN ('sale','both') AND f.area_feddan>0 THEN f.price/f.area_feddan END) AS avg_sale_per_feddan,
          AVG(CASE WHEN f.purpose IN ('rent','both') AND f.area_feddan>0 THEN f.price/f.area_feddan END) AS avg_rent_per_feddan_year,
          COUNT(f.id) AS listings FROM taxonomy_locations l JOIN farms f ON f.governorate_id=l.id AND f.status='approved'
          GROUP BY l.id,l.slug,l.name_en,l.name_ar ORDER BY l.sort_order,l.name_en`)).rows;
        const openManagement = (await db.query(`SELECT r.*,l.name_en AS gov_name_en,l.name_ar AS gov_name_ar,
          (SELECT COUNT(*) FROM farm_management_proposals WHERE request_id=r.id) AS proposals_count
          FROM farm_management_requests r JOIN taxonomy_locations l ON l.id=r.governorate_id
          WHERE r.status='open' ORDER BY r.created_at DESC LIMIT 6`)).rows;
        const bodyHtml = renderHomePage({ lang, farms, locations, categories, suppliers, hr, settings,
          stats: { listings:Number(statsRow.listings||0), feddans:Number(statsRow.feddans||0), opportunities:Number(statsRow.opportunities||0), governorates:Number(statsRow.governorates||0) },
          marketIndex, openManagement });
        const pageHtml = renderShell({ lang, title: lang === 'ar' ? 'سوق وإدارة المزارع' : 'Agricultural Marketplace', activeNav: 'home', user, settings, content: bodyHtml });
        res.writeHead(200, { 'Content-Type': 'text/html; charset=UTF-8' });
        res.end(pageHtml);
        return;
      }

      // Farms Catalog (/:lang/farms)
      if (subpath === '/farms') {
        const purpose = queryParams.get('purpose') || queryParams.get('listing');
        const q = queryParams.get('q')?.trim() || '';

        // If the user selected Management, Partnerships, or Suppliers from the search filter
        if (purpose === 'management') {
          res.writeHead(302, { Location: `/${lang}/management${q ? `?q=${encodeURIComponent(q)}` : ''}` });
          res.end();
          return;
        }
        if (purpose === 'partnerships') {
          res.writeHead(302, { Location: `/${lang}/partnerships${q ? `?q=${encodeURIComponent(q)}` : ''}` });
          res.end();
          return;
        }
        if (purpose === 'suppliers') {
          res.writeHead(302, { Location: `/${lang}/suppliers${q ? `?q=${encodeURIComponent(q)}` : ''}` });
          res.end();
          return;
        }

        const locations = (await db.query('SELECT id, slug, name_en, name_ar FROM taxonomy_locations WHERE is_active = 1 ORDER BY sort_order')).rows;
        const gov = queryParams.get('gov');
        const minArea = parseFloat(queryParams.get('minArea') || '0');

        let sql = `
          SELECT f.*, l.name_en as gov_name_en, l.name_ar as gov_name_ar,
                 (SELECT image_url FROM farm_media WHERE farm_id = f.id ORDER BY is_cover DESC LIMIT 1) as cover_image
          FROM farms f
          JOIN taxonomy_locations l ON f.governorate_id = l.id
          WHERE f.status = 'approved'
        `;
        const params = [];
        let pIdx = 1;

        if (purpose && purpose !== 'all') {
          sql += ` AND (f.purpose = $${pIdx} OR f.purpose = 'both')`;
          params.push(purpose);
          pIdx++;
        }
        if (gov && gov !== 'all') {
          sql += ` AND l.slug = $${pIdx}`;
          params.push(gov);
          pIdx++;
        }
        if (minArea > 0) {
          sql += ` AND f.area_feddan >= $${pIdx}`;
          params.push(minArea);
          pIdx++;
        }
        if (q) {
          sql += ` AND (f.title_en LIKE $${pIdx} OR f.title_ar LIKE $${pIdx} OR f.description_en LIKE $${pIdx} OR f.description_ar LIKE $${pIdx} OR f.crops LIKE $${pIdx} OR f.city_en LIKE $${pIdx} OR f.city_ar LIKE $${pIdx})`;
          params.push(`%${q}%`);
          pIdx++;
        }
        const maxArea = parseFloat(queryParams.get('maxArea') || '0');
        const minPrice = parseFloat(queryParams.get('minPrice') || '0');
        const maxPrice = parseFloat(queryParams.get('maxPrice') || '0');
        if (maxArea > 0) { sql += ` AND f.area_feddan <= $${pIdx++}`; params.push(maxArea); }
        if (minPrice > 0) { sql += ` AND f.price >= $${pIdx++}`; params.push(minPrice); }
        if (maxPrice > 0) { sql += ` AND f.price <= $${pIdx++}`; params.push(maxPrice); }
        if (queryParams.get('quickSale') === '1') sql += ' AND f.is_quick_sale = 1';
        for (const [param, column] of [['type','f.farm_type'],['water','f.water_source'],['irrigation','f.irrigation_system'],['energy','f.electricity_source'],['crop','f.crop_category']]) {
          const values = queryParams.getAll(param).flatMap(v => v.split(',')).filter(Boolean);
          if (values.length) { sql += ` AND ${column} IN (${values.map(() => `$${pIdx++}`).join(',')})`; params.push(...values); }
        }
        for (const term of queryParams.getAll('saleTerm').flatMap(v => v.split(','))) {
          if (term === 'installments') sql += ' AND f.accepts_installments = 1';
          else if (term === 'exchange') sql += ' AND f.accepts_exchange = 1';
          else if (term) { sql += ` AND CAST(f.sale_terms AS TEXT) LIKE $${pIdx++}`; params.push(`%${term}%`); }
        }
        const areaName = queryParams.get('area');
        if (areaName) { sql += ` AND (f.area_name_en LIKE $${pIdx} OR f.area_name_ar LIKE $${pIdx} OR f.city_en LIKE $${pIdx} OR f.city_ar LIKE $${pIdx})`; params.push(`%${areaName}%`); pIdx++; }
        const sort = queryParams.get('sort') || 'newest';
        sql += sort === 'price_asc' ? ' ORDER BY f.price ASC' : sort === 'price_desc' ? ' ORDER BY f.price DESC' : ' ORDER BY f.is_featured DESC, f.created_at DESC';

        const farms = (await db.query(sql, params)).rows;
        const bodyHtml = renderFarmsPage({ lang, farms, total: farms.length, locations, filters: { purpose, gov, minArea, maxArea, minPrice, maxPrice, q, sort, query: queryParams } });
        const pageHtml = renderShell({ lang, title: lang === 'ar' ? 'المزارع المعروضة' : 'Farm Listings', activeNav: 'farms', user, settings, content: bodyHtml });
        res.writeHead(200, { 'Content-Type': 'text/html; charset=UTF-8' });
        res.end(pageHtml);
        return;
      }

      // Single Farm Details (/:lang/farms/:slug)
      if (subpath.startsWith('/farms/')) {
        const slug = subpath.replace('/farms/', '');
        const farmRes = await db.query(
          `SELECT f.*, l.slug as gov_slug, l.name_en as gov_name_en, l.name_ar as gov_name_ar
           FROM farms f
           JOIN taxonomy_locations l ON f.governorate_id = l.id
           WHERE f.slug = $1`,
          [slug]
        );

        if (farmRes.rowCount === 0) {
          res.writeHead(404, { 'Content-Type': 'text/html; charset=UTF-8' });
          res.end(renderShell({ lang, title: 'Not Found', user, settings, content: '<div class="container" style="padding-block: 4rem;"><h1>Listing Not Found</h1></div>' }));
          return;
        }

        const farm = farmRes.rows[0];
        const media = (await db.query('SELECT * FROM farm_media WHERE farm_id = $1 ORDER BY is_cover DESC, sort_order ASC', [farm.id])).rows;
        const documents = (await db.query('SELECT * FROM farm_documents WHERE farm_id = $1', [farm.id])).rows;

        const bodyHtml = renderFarmDetailPage({ lang, farm, media, documents });
        const title = lang === 'ar' ? (farm.title_ar || farm.title_en) : farm.title_en;
        const pageHtml = renderShell({ lang, title, activeNav: 'farms', user, settings, content: bodyHtml });
        res.writeHead(200, { 'Content-Type': 'text/html; charset=UTF-8' });
        res.end(pageHtml);
        return;
      }

      // Farm Management (/:lang/management)
      if (subpath === '/management') {
        const locations = (await db.query('SELECT id, slug, name_en, name_ar FROM taxonomy_locations WHERE is_active = 1 ORDER BY sort_order')).rows;
        let mgmtSql = `SELECT r.*, l.name_en as gov_name_en, l.name_ar as gov_name_ar, l.slug as gov_slug,
                  (SELECT COUNT(*) FROM farm_management_proposals WHERE request_id = r.id) as proposals_count
           FROM farm_management_requests r JOIN taxonomy_locations l ON r.governorate_id = l.id WHERE r.status = 'open'`;
        const mgmtParams = []; let mgmtIdx = 1;
        for (const [param, clause] of [['gov','l.slug'],['activity','r.activity_type'],['managementType','r.management_type'],['experience','r.experience_level']]) {
          const value = queryParams.get(param);
          if (value && value !== 'all') { mgmtSql += ` AND ${clause} = $${mgmtIdx++}`; mgmtParams.push(value); }
        }
        if (Number(queryParams.get('minArea') || 0) > 0) { mgmtSql += ` AND r.area_feddan >= $${mgmtIdx++}`; mgmtParams.push(Number(queryParams.get('minArea'))); }
        if (Number(queryParams.get('maxArea') || 0) > 0) { mgmtSql += ` AND r.area_feddan <= $${mgmtIdx++}`; mgmtParams.push(Number(queryParams.get('maxArea'))); }
        mgmtSql += queryParams.get('sort') === 'area_asc' ? ' ORDER BY r.area_feddan ASC' : queryParams.get('sort') === 'area_desc' ? ' ORDER BY r.area_feddan DESC' : ' ORDER BY r.created_at DESC';
        const requests = (await db.query(mgmtSql, mgmtParams)).rows;
        const bodyHtml = renderManagementPage({ lang, requests, locations, filters: queryParams });
        const pageHtml = renderShell({ lang, title: lang === 'ar' ? 'إدارة المزارع' : 'Farm Management', activeNav: 'management', user, settings, content: bodyHtml });
        res.writeHead(200, { 'Content-Type': 'text/html; charset=UTF-8' });
        res.end(pageHtml);
        return;
      }

      // Partnerships & Investment (/:lang/partnerships)
      if (subpath === '/partnerships') {
        const locations = (await db.query('SELECT id, slug, name_en, name_ar FROM taxonomy_locations WHERE is_active = 1 ORDER BY sort_order')).rows;
        let partSql = `SELECT p.*, l.name_en as gov_name_en, l.name_ar as gov_name_ar, l.slug as gov_slug,
                  (SELECT COUNT(*) FROM partnership_applications WHERE partnership_id = p.id) as applicants_count
           FROM partnerships p JOIN taxonomy_locations l ON p.governorate_id = l.id WHERE p.status = 'active'`;
        const partParams = []; let partIdx = 1;
        for (const [param, clause] of [['gov','l.slug'],['activity','p.activity_type'],['goal','p.partnership_goal'],['partnerType','p.partner_type']]) {
          const value = queryParams.get(param);
          if (value && value !== 'all') { partSql += ` AND ${clause} = $${partIdx++}`; partParams.push(value); }
        }
        if (Number(queryParams.get('minArea') || 0) > 0) { partSql += ` AND p.area_feddan >= $${partIdx++}`; partParams.push(Number(queryParams.get('minArea'))); }
        if (Number(queryParams.get('maxArea') || 0) > 0) { partSql += ` AND p.area_feddan <= $${partIdx++}`; partParams.push(Number(queryParams.get('maxArea'))); }
        partSql += queryParams.get('sort') === 'area_asc' ? ' ORDER BY p.area_feddan ASC' : queryParams.get('sort') === 'area_desc' ? ' ORDER BY p.area_feddan DESC' : ' ORDER BY p.created_at DESC';
        const partnerships = (await db.query(partSql, partParams)).rows;
        const bodyHtml = renderPartnershipsPage({ lang, partnerships, locations, filters: queryParams });
        const pageHtml = renderShell({ lang, title: lang === 'ar' ? 'فرص الشراكة والاستثمار' : 'Partnerships & Investment', activeNav: 'partnerships', user, settings, content: bodyHtml });
        res.writeHead(200, { 'Content-Type': 'text/html; charset=UTF-8' });
        res.end(pageHtml);
        return;
      }

      // Quick Buy (/:lang/quick-buy)
      if (subpath === '/quick-buy') {
        const locations = (await db.query('SELECT id, slug, name_en, name_ar FROM taxonomy_locations WHERE is_active = 1 ORDER BY sort_order')).rows;
        const bodyHtml = renderQuickBuyPage({ lang, locations });
        const pageHtml = renderShell({ lang, title: lang === 'ar' ? 'شراء سريع مع أصول' : 'Quick Buy with Assets', activeNav: 'quick-buy', user, settings, content: bodyHtml });
        res.writeHead(200, { 'Content-Type': 'text/html; charset=UTF-8' });
        res.end(pageHtml);
        return;
      }

      // Quick Sell (/:lang/quick-sell)
      if (subpath === '/quick-sell') {
        const locations = (await db.query('SELECT id, slug, name_en, name_ar FROM taxonomy_locations WHERE is_active = 1 ORDER BY sort_order')).rows;
        const bodyHtml = renderQuickSellPage({ lang, locations });
        const pageHtml = renderShell({ lang, title: lang === 'ar' ? 'بيع سريع بمساعدة الإدارة' : 'Quick Sell Assisted', activeNav: 'quick-sell', user, settings, content: bodyHtml });
        res.writeHead(200, { 'Content-Type': 'text/html; charset=UTF-8' });
        res.end(pageHtml);
        return;
      }

      // Suppliers Directory (/:lang/suppliers)
      if (subpath === '/suppliers') {
        let supplierSql = "SELECT * FROM suppliers WHERE status = 'active'"; const supplierParams = []; let supplierIdx = 1;
        if (queryParams.get('category') && queryParams.get('category') !== 'all') { supplierSql += ` AND category_slug = $${supplierIdx++}`; supplierParams.push(queryParams.get('category')); }
        if (queryParams.get('q')) { supplierSql += ` AND (company_name_en LIKE $${supplierIdx} OR company_name_ar LIKE $${supplierIdx} OR description_en LIKE $${supplierIdx} OR description_ar LIKE $${supplierIdx})`; supplierParams.push(`%${queryParams.get('q')}%`); supplierIdx++; }
        supplierSql += ' ORDER BY is_verified DESC, created_at DESC';
        const suppliers = (await db.query(supplierSql, supplierParams)).rows;
        const categories = (await db.query("SELECT * FROM taxonomy_categories WHERE category_type = 'supplier_sector' ORDER BY sort_order")).rows;
        const bodyHtml = renderSuppliersPage({ lang, suppliers, categories, filters: queryParams });
        const pageHtml = renderShell({ lang, title: lang === 'ar' ? 'دليل الموردين الزراعيين' : 'Suppliers Directory', activeNav: 'suppliers', user, settings, content: bodyHtml });
        res.writeHead(200, { 'Content-Type': 'text/html; charset=UTF-8' });
        res.end(pageHtml);
        return;
      }

      // Human Resources (/:lang/human-resources)
      if (subpath === '/human-resources') {
        let hrSql = "SELECT * FROM human_resources WHERE status = 'active' AND public_consent = 1"; const hrParams = []; let hrIdx = 1;
        if (queryParams.get('category') && queryParams.get('category') !== 'all') { hrSql += ` AND category_slug = $${hrIdx++}`; hrParams.push(queryParams.get('category')); }
        if (queryParams.get('employmentType') && queryParams.get('employmentType') !== 'all') { hrSql += ` AND employment_type = $${hrIdx++}`; hrParams.push(queryParams.get('employmentType')); }
        if (Number(queryParams.get('minYears') || 0) > 0) { hrSql += ` AND experience_years >= $${hrIdx++}`; hrParams.push(Number(queryParams.get('minYears'))); }
        if (queryParams.get('q')) { hrSql += ` AND (full_name_en LIKE $${hrIdx} OR full_name_ar LIKE $${hrIdx} OR title_en LIKE $${hrIdx} OR title_ar LIKE $${hrIdx})`; hrParams.push(`%${queryParams.get('q')}%`); hrIdx++; }
        hrSql += ' ORDER BY is_verified DESC, experience_years DESC';
        const specialists = (await db.query(hrSql, hrParams)).rows;
        const categories = (await db.query("SELECT * FROM taxonomy_categories WHERE category_type = 'hr_specialty' ORDER BY sort_order")).rows;
        const bodyHtml = renderHumanResourcesPage({ lang, specialists, categories, filters: queryParams });
        const pageHtml = renderShell({ lang, title: lang === 'ar' ? 'الكوادر والخبراء الزراعيين' : 'Human Resources', activeNav: 'human-resources', user, settings, content: bodyHtml });
        res.writeHead(200, { 'Content-Type': 'text/html; charset=UTF-8' });
        res.end(pageHtml);
        return;
      }

      // About Us (/:lang/about)
      if (subpath === '/about') {
        const bodyHtml = renderAboutPage({ lang });
        const pageHtml = renderShell({ lang, title: lang === 'ar' ? 'عن المنصة' : 'About Us', activeNav: 'about', user, settings, content: bodyHtml });
        res.writeHead(200, { 'Content-Type': 'text/html; charset=UTF-8' });
        res.end(pageHtml);
        return;
      }

      // Contact Us (/:lang/contact)
      if (subpath === '/contact') {
        const bodyHtml = renderContactPage({ lang, settings });
        const pageHtml = renderShell({ lang, title: lang === 'ar' ? 'اتصل بنا' : 'Contact Us', activeNav: 'contact', user, settings, content: bodyHtml });
        res.writeHead(200, { 'Content-Type': 'text/html; charset=UTF-8' });
        res.end(pageHtml);
        return;
      }

      // Terms & Privacy (/:lang/terms)
      if (subpath === '/terms') {
        const bodyHtml = renderTermsPage({ lang });
        const pageHtml = renderShell({ lang, title: lang === 'ar' ? 'الشروط والأحكام' : 'Terms & Privacy', activeNav: 'terms', user, settings, content: bodyHtml });
        res.writeHead(200, { 'Content-Type': 'text/html; charset=UTF-8' });
        res.end(pageHtml);
        return;
      }

      // Sign In & Register (/:lang/sign-in)
      if (subpath === '/sign-in') {
        if (user) {
          res.writeHead(302, { Location: `/${lang}/my` });
          res.end();
          return;
        }
        const bodyHtml = renderSignInPage({ lang });
        const pageHtml = renderShell({ lang, title: lang === 'ar' ? 'تسجيل الدخول' : 'Sign In', activeNav: 'signIn', user, settings, content: bodyHtml });
        res.writeHead(200, { 'Content-Type': 'text/html; charset=UTF-8' });
        res.end(pageHtml);
        return;
      }

      // Reset Password (/:lang/reset-password?token=...)
      if (subpath === '/reset-password') {
        const token = String(queryParams.get('token') || '');
        const bodyHtml = renderResetPasswordPage({ lang, token });
        const pageHtml = renderShell({ lang, title: lang === 'ar' ? 'تعيين كلمة مرور جديدة' : 'Reset Password', activeNav: 'signIn', user, settings, content: bodyHtml });
        res.writeHead(200, { 'Content-Type': 'text/html; charset=UTF-8' });
        res.end(pageHtml);
        return;
      }


      // Parity static/apply/detail/portal routes
      if (['/careers','/privacy','/faq'].includes(subpath)) {
        const kind = subpath.slice(1);
        const bodyHtml = renderStaticParityPage({ lang, kind });
        res.writeHead(200, { 'Content-Type': 'text/html; charset=UTF-8' });
        res.end(renderShell({ lang, title: kind, user, settings, content: bodyHtml }));
        return;
      }
      if (subpath === '/suppliers/apply') {
        const bodyHtml = renderSupplierApplyPage({ lang });
        res.writeHead(200, { 'Content-Type': 'text/html; charset=UTF-8' });
        res.end(renderShell({ lang, title: lang === 'ar' ? 'انضم كمورد' : 'Supplier Application', activeNav: 'suppliers', user, settings, content: bodyHtml }));
        return;
      }
      if (subpath === '/human-resources/apply') {
        const bodyHtml = renderHrApplyPage({ lang });
        res.writeHead(200, { 'Content-Type': 'text/html; charset=UTF-8' });
        res.end(renderShell({ lang, title: lang === 'ar' ? 'انضم للكوادر' : 'HR Application', activeNav: 'human-resources', user, settings, content: bodyHtml }));
        return;
      }
      if (/^\/partnerships\/\d+$/.test(subpath)) {
        const partnership = (await db.query(
          `SELECT p.*, l.name_en AS gov_name_en, l.name_ar AS gov_name_ar FROM partnerships p
           JOIN taxonomy_locations l ON l.id=p.governorate_id WHERE p.id=$1 AND p.status='active'`,
          [subpath.split('/')[2]]
        )).rows[0];
        if (!partnership) { res.writeHead(404, { 'Content-Type': 'text/html; charset=UTF-8' }); res.end(renderShell({ lang, title: 'Not Found', user, settings, content: '<div class="container" style="padding-block:4rem"><h1>Not Found</h1></div>' })); return; }
        const bodyHtml = renderPartnershipDetailPage({ lang, partnership });
        res.writeHead(200, { 'Content-Type': 'text/html; charset=UTF-8' });
        res.end(renderShell({ lang, title: lang === 'ar' ? partnership.title_ar : partnership.title_en, activeNav: 'partnerships', user, settings, content: bodyHtml }));
        return;
      }
      if (subpath.startsWith('/my/')) {
        if (!user) { res.writeHead(302, { Location: `/${lang}/sign-in?redirect=${encodeURIComponent(`/${lang}${subpath}`)}` }); res.end(); return; }
        const section = subpath.replace('/my/', '');
        const locations = (await db.query('SELECT id, slug, name_en, name_ar FROM taxonomy_locations WHERE is_active = 1 ORDER BY sort_order')).rows;
        let data = { items: [] };
        if (section === 'favorites') data.items = (await db.query(`SELECT f.* FROM farm_favorites x JOIN farms f ON f.id=x.farm_id WHERE x.user_id=$1 ORDER BY x.created_at DESC`, [user.id])).rows;
        else if (section === 'compare') data.items = (await db.query(`SELECT f.* FROM farm_compare_items x JOIN farms f ON f.id=x.farm_id WHERE x.user_id=$1 ORDER BY x.created_at ASC`, [user.id])).rows;
        else if (section === 'alerts') data.items = (await db.query('SELECT * FROM saved_search_alerts WHERE user_id=$1 ORDER BY created_at DESC', [user.id])).rows;
        else if (section === 'notifications') data.items = (await db.query('SELECT * FROM user_notifications WHERE user_id=$1 ORDER BY created_at DESC LIMIT 100', [user.id])).rows;
        else if (section === 'professional') data.profile = (await db.query('SELECT * FROM professional_profiles WHERE user_id=$1', [user.id])).rows[0] || null;
        else if (section === 'management') {
          data.items = (await db.query('SELECT * FROM farm_management_requests WHERE owner_id=$1 ORDER BY created_at DESC', [user.id])).rows;
          for (const item of data.items) item.proposals = (await db.query('SELECT * FROM farm_management_proposals WHERE request_id=$1 ORDER BY created_at DESC', [item.id])).rows;
        } else if (section === 'proposals') data.items = (await db.query('SELECT * FROM farm_management_proposals WHERE manager_id=$1 ORDER BY created_at DESC', [user.id])).rows;
        else if (section === 'partnerships') data.items = (await db.query('SELECT * FROM partnerships WHERE user_id=$1 ORDER BY created_at DESC', [user.id])).rows;
        const bodyHtml = renderPortalParityPage({ lang, section, user, locations, data });
        res.writeHead(200, { 'Content-Type': 'text/html; charset=UTF-8' });
        res.end(renderShell({ lang, title: lang === 'ar' ? 'حسابي' : 'My Account', activeNav: 'myDashboard', user, settings, content: bodyHtml }));
        return;
      }

      // Personal Dashboard (/:lang/my)
      if (subpath === '/my') {
        if (!user) {
          res.writeHead(302, { Location: `/${lang}/sign-in?redirect=/${lang}/my` });
          res.end();
          return;
        }

        const farmsCount = (await db.query('SELECT COUNT(*) as count FROM farms WHERE user_id = $1', [user.id])).rows[0]?.count || 0;
        const mgmtCount = (await db.query('SELECT COUNT(*) as count FROM farm_management_requests WHERE owner_id = $1', [user.id])).rows[0]?.count || 0;
        const proposalsCount = (await db.query('SELECT COUNT(*) as count FROM farm_management_proposals WHERE manager_id = $1', [user.id])).rows[0]?.count || 0;
        const quickRequestsCount = (await db.query('SELECT COUNT(*) as count FROM quick_buy_requests WHERE user_id = $1', [user.id])).rows[0]?.count || 0;

        const myFarms = (await db.query(
          `SELECT f.*, l.name_en as gov_name_en, l.name_ar as gov_name_ar
           FROM farms f
           JOIN taxonomy_locations l ON f.governorate_id = l.id
           WHERE f.user_id = $1
           ORDER BY f.created_at DESC`,
          [user.id]
        )).rows;

        const bodyHtml = renderUserDashboardPage({
          lang,
          user,
          data: {
            stats: {
              farms: Number(farmsCount),
              managementRequests: Number(mgmtCount),
              proposals: Number(proposalsCount),
              quickRequests: Number(quickRequestsCount)
            },
            farms: myFarms
          }
        });
        const pageHtml = renderShell({ lang, title: lang === 'ar' ? 'لوحة التحكم الشخصية' : 'My Account', activeNav: 'myDashboard', user, settings, content: bodyHtml });
        res.writeHead(200, { 'Content-Type': 'text/html; charset=UTF-8' });
        res.end(pageHtml);
        return;
      }
    }

    // 404 Fallback
    const cookies = parseCookies(req);
    const fallbackLang = pathname.startsWith('/ar') ? 'ar' : (pathname.startsWith('/en') ? 'en' : (cookies.site_lang || 'ar'));
    const isAr = fallbackLang === 'ar';
    res.writeHead(404, { 'Content-Type': 'text/html; charset=UTF-8' });
    res.end(renderShell({
      lang: fallbackLang,
      title: isAr ? 'الصفحة غير موجودة' : 'Page Not Found',
      content: `<div class="container" style="padding-block: 5rem; text-align: center;">
        <h1 style="font-size: 2.2rem; font-weight: 800; color: var(--color-secondary); margin-bottom: 1rem;">404 — ${isAr ? 'الصفحة غير موجودة' : 'Page Not Found'}</h1>
        <p style="font-size: 1.1rem; color: var(--color-text-muted); margin-bottom: 2rem;">${isAr ? 'عذراً، الصفحة التي تبحث عنها غير متوفرة أو تم نقلها.' : 'Sorry, the page you are looking for is unavailable or has been moved.'}</p>
        <a href="/${fallbackLang}" class="btn btn--primary" style="height: 44px; padding-inline: 1.5rem; font-weight: 700;">${isAr ? 'العودة للصفحة الرئيسية' : 'Return to Home'}</a>
      </div>`
    }));

  } catch (err) {
    console.error('[Server Error]', err);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Internal Server Error', message: err.message }));
  }
}

export const server = http.createServer(app);

// Startup function
export async function startServer() {
  await runMigrations();

  return new Promise((resolve) => {
    server.listen(config.port, '0.0.0.0', () => {
      console.log(`\n======================================================`);
      console.log(`🌾 FARMINN Platform running at: http://localhost:${config.port}`);
      console.log(`   Arabic interface:   http://localhost:${config.port}/ar`);
      console.log(`   English interface:  http://localhost:${config.port}/en`);
      console.log(`   Admin Dashboard:    http://localhost:${config.port}/admin`);
      console.log(`   Database Driver:    ${db.driver ? db.driver.toUpperCase() : 'UNKNOWN'}`);
      console.log(`======================================================\n`);
      resolve(server);
    });
  });
}

// Only start listening when not in a serverless function environment AND executed directly as main script
const isMainScript = Boolean(process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url));
const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);

if (isMainScript && !isServerless) {
  startServer().catch(err => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}

export default app;
