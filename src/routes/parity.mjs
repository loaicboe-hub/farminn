import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { db } from '../db/index.mjs';
import { config } from '../config.mjs';
import { getSessionUser } from '../middleware/auth.mjs';
import { rateLimitMiddleware, parseJsonBody } from '../middleware/security.mjs';
import { stripControlChars, normalizeEmail } from '../../foundation/security/input-sanitizer.mjs';
import {
  FARM_TYPES, SUPPLIER_CATEGORIES, HR_CATEGORIES, normalizeEgyptianPhone,
  cleanText, cleanList, validateAssetGroups,
  validateUploadMeta, sniffUpload
} from '../parity/validation.mjs';

function json(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
}
function isAdmin(user) { return user && ['super_admin', 'admin', 'editor'].includes(user.role_slug); }
async function audit(user, action, resourceType, resourceId, req, details = '') {
  try {
    await db.query(
      'INSERT INTO security_audit_logs (user_id, action, resource_type, resource_id, ip_address, user_agent, details) VALUES ($1,$2,$3,$4,$5,$6,$7)',
      [user?.id || null, action, resourceType, String(resourceId ?? ''), req.headers['x-forwarded-for']?.split(',')[0] || req.socket?.remoteAddress || '', req.headers['user-agent'] || '', details]
    );
  } catch {}
}
async function notify(userId, titleEn, titleAr, linkPath = null) {
  if (!userId) return;
  try {
    await db.query(
      'INSERT INTO user_notifications (user_id, title_en, title_ar, link_path) VALUES ($1,$2,$3,$4)',
      [userId, titleEn, titleAr, linkPath]
    );
  } catch {}
}
function parseArray(value) {
  if (Array.isArray(value)) return value;
  try { const parsed = JSON.parse(value || '[]'); return Array.isArray(parsed) ? parsed : []; } catch { return []; }
}
function likeParam(value) { return `%${String(value).replace(/[%_]/g, '')}%`; }

async function readRawBody(req, maxBytes = 5 * 1024 * 1024) {
  const chunks = []; let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > maxBytes) throw new Error('Request body too large');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

function parseMultipart(buffer, contentType) {
  const match = /boundary=(?:"([^"]+)"|([^;]+))/.exec(contentType || '');
  if (!match) throw new Error('Missing multipart boundary');
  const boundary = Buffer.from(`--${match[1] || match[2]}`);
  const fields = {}; const files = {};
  let start = buffer.indexOf(boundary);
  while (start !== -1) {
    start += boundary.length;
    if (buffer[start] === 45 && buffer[start + 1] === 45) break;
    if (buffer[start] === 13 && buffer[start + 1] === 10) start += 2;
    const headerEnd = buffer.indexOf(Buffer.from('\r\n\r\n'), start);
    if (headerEnd === -1) break;
    const headers = buffer.subarray(start, headerEnd).toString('utf8');
    const next = buffer.indexOf(boundary, headerEnd + 4);
    if (next === -1) break;
    let data = buffer.subarray(headerEnd + 4, next);
    if (data.length >= 2 && data[data.length - 2] === 13 && data[data.length - 1] === 10) data = data.subarray(0, -2);
    const disposition = /content-disposition:\s*form-data;([^\r\n]+)/i.exec(headers)?.[1] || '';
    const name = /name="([^"]+)"/.exec(disposition)?.[1];
    const filename = /filename="([^"]*)"/.exec(disposition)?.[1];
    const mimeType = /content-type:\s*([^\r\n]+)/i.exec(headers)?.[1]?.trim().toLowerCase() || 'application/octet-stream';
    if (name && filename) files[name] = { filename, mimeType, data: Buffer.from(data) };
    else if (name) fields[name] = data.toString('utf8');
    start = next;
  }
  return { fields, files };
}

async function storePrivateUpload(file, kind) {
  if (!validateUploadMeta({ filename: file.filename, mimeType: file.mimeType, size: file.data.length, kind }) || !sniffUpload(file.data, kind)) {
    throw new Error(kind === 'cv' ? 'CV must be a PDF up to 3MB' : 'Photo must be JPEG, PNG or WebP up to 1MB');
  }
  const ext = path.extname(file.filename).toLowerCase().replace('.', '') || (kind === 'cv' ? 'pdf' : 'bin');
  const stored = `${Date.now()}-${crypto.randomBytes(12).toString('hex')}.${ext}`;
  const folder = path.join(config.uploadDir, 'private', 'human-resources');
  fs.mkdirSync(folder, { recursive: true });
  const fullPath = path.join(folder, stored);
  fs.writeFileSync(fullPath, file.data, { flag: 'wx' });
  const sha = crypto.createHash('sha256').update(file.data).digest('hex');
  const ins = await db.query(
    `INSERT INTO media_items (original_name, stored_filename, storage_path, mime_type, extension, size_bytes, sha256_checksum, folder)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
    [path.basename(file.filename), stored, `private/human-resources/${stored}`, file.mimeType, ext, file.data.length, sha, 'human-resources-private']
  );
  return ins.lastInsertRowid || (await db.query('SELECT id FROM media_items WHERE stored_filename = $1', [stored])).rows[0]?.id;
}

export async function handleParityRoutes(req, res, pathname, queryParams) {
  try {
    // Public real statistics and asking-price index.
    if (req.method === 'GET' && pathname === '/api/stats') {
      const row = (await db.query(`
        SELECT
          (SELECT COUNT(*) FROM farms WHERE status='approved') AS listings,
          (SELECT COALESCE(SUM(area_feddan),0) FROM farms WHERE status='approved') AS feddans,
          (SELECT COUNT(*) FROM farms WHERE status='approved') +
          (SELECT COUNT(*) FROM farm_management_requests WHERE status='open') +
          (SELECT COUNT(*) FROM partnerships WHERE status='active') AS opportunities,
          (SELECT COUNT(DISTINCT governorate_id) FROM farms WHERE status='approved') AS governorates
      `)).rows[0] || {};
      return json(res, 200, { stats: {
        listings: Number(row.listings || 0), feddans: Number(row.feddans || 0),
        opportunities: Number(row.opportunities || 0), governorates: Number(row.governorates || 0)
      }}), true;
    }
    if (req.method === 'GET' && pathname === '/api/market-index') {
      const rows = (await db.query(`
        SELECT l.slug, l.name_en, l.name_ar,
          AVG(CASE WHEN f.purpose IN ('sale','both') AND f.area_feddan > 0 THEN f.price / f.area_feddan END) AS avg_sale_per_feddan,
          AVG(CASE WHEN f.purpose IN ('rent','both') AND f.area_feddan > 0 THEN f.price / f.area_feddan END) AS avg_rent_per_feddan_year,
          COUNT(f.id) AS listings
        FROM taxonomy_locations l
        JOIN farms f ON f.governorate_id = l.id AND f.status='approved'
        GROUP BY l.id, l.slug, l.name_en, l.name_ar
        ORDER BY l.sort_order, l.name_en
      `)).rows;
      return json(res, 200, { index: rows, basis: 'Average asking prices from approved published listings; not completed-sale prices or valuations.' }), true;
    }

    // Contact form (existing page form now wired).
    if (req.method === 'POST' && pathname === '/api/contact') {
      if (!await rateLimitMiddleware(req, res, 'publicForms')) return true;
      const body = await parseJsonBody(req);
      const name = cleanText(body.name, 160); const email = normalizeEmail(body.email);
      const phone = cleanText(body.phone, 40); const message = cleanText(body.message, 4000);
      if (!name || !email || !message) return json(res, 400, { error: 'Name, email and message are required' }), true;
      await db.query('INSERT INTO contact_inquiries (name,email,phone,subject,message,status) VALUES ($1,$2,$3,$4,$5,$6)',
        [name, email, phone, cleanText(body.subject, 200), message, 'new']);
      return json(res, 201, { success: true }), true;
    }

    // Extended farm filters (supersets existing /api/farms; old handler remains fallback).
    if (req.method === 'GET' && pathname === '/api/farms') {
      const purpose = queryParams.get('purpose') || queryParams.get('listing');
      const gov = queryParams.get('gov') || queryParams.get('governorate');
      const areaName = cleanText(queryParams.get('area'), 120);
      const types = cleanList(queryParams.getAll('type').join(','), FARM_TYPES);
      const terms = cleanList(queryParams.getAll('saleTerm').join(','), ['installments','exchange','factory','villa','apartment','car']);
      const waters = cleanList(queryParams.getAll('water').join(','));
      const irrigations = cleanList(queryParams.getAll('irrigation').join(','));
      const energies = cleanList(queryParams.getAll('energy').join(','));
      const crops = cleanList(queryParams.getAll('crop').join(','));
      const q = cleanText(queryParams.get('q'), 200);
      const sort = queryParams.get('sort') || 'newest';
      let sql = `SELECT f.*, l.slug AS gov_slug, l.name_en AS gov_name_en, l.name_ar AS gov_name_ar,
        (SELECT image_url FROM farm_media WHERE farm_id=f.id ORDER BY is_cover DESC, sort_order ASC LIMIT 1) AS cover_image
        FROM farms f JOIN taxonomy_locations l ON l.id=f.governorate_id WHERE f.status='approved'`;
      const params = []; let i = 1;
      const add = (clause, value) => { sql += ` AND ${clause.replaceAll('?', `$${i}`)}`; params.push(value); i++; };
      if (purpose && purpose !== 'all') add('(f.purpose=? OR f.purpose=\'both\')', purpose);
      if (gov && gov !== 'all') add('l.slug=?', gov);
      if (areaName && areaName !== 'all') { sql += ` AND (f.area_name_en LIKE $${i} OR f.area_name_ar LIKE $${i} OR f.city_en LIKE $${i} OR f.city_ar LIKE $${i})`; params.push(likeParam(areaName)); i++; }
      const minArea = Number(queryParams.get('minArea') || 0), maxArea = Number(queryParams.get('maxArea') || 0);
      const minPrice = Number(queryParams.get('minPrice') || 0), maxPrice = Number(queryParams.get('maxPrice') || 0);
      if (minArea > 0) add('f.area_feddan>=?', minArea);
      if (maxArea > 0) add('f.area_feddan<=?', maxArea);
      if (minPrice > 0) add('f.price>=?', minPrice);
      if (maxPrice > 0) add('f.price<=?', maxPrice);
      if (queryParams.get('quickSale') === '1') sql += ' AND f.is_quick_sale=1';
      for (const [values, column] of [[types,'f.farm_type'],[waters,'f.water_source'],[irrigations,'f.irrigation_system'],[energies,'f.electricity_source'],[crops,'f.crop_category']]) {
        if (values.length) { sql += ` AND ${column} IN (${values.map(() => `$${i++}`).join(',')})`; params.push(...values); }
      }
      for (const term of terms) {
        if (term === 'installments') sql += ' AND f.accepts_installments=1';
        else if (term === 'exchange') sql += ' AND f.accepts_exchange=1';
        else { sql += ` AND CAST(f.sale_terms AS TEXT) LIKE $${i}`; params.push(likeParam(term)); i++; }
      }
      if (q) { sql += ` AND (f.title_en LIKE $${i} OR f.title_ar LIKE $${i} OR f.description_en LIKE $${i} OR f.description_ar LIKE $${i} OR CAST(f.crops AS TEXT) LIKE $${i})`; params.push(likeParam(q)); i++; }
      sql += sort === 'price_asc' ? ' ORDER BY f.price ASC' : sort === 'price_desc' ? ' ORDER BY f.price DESC'
        : sort === 'area_asc' ? ' ORDER BY f.area_feddan ASC' : sort === 'area_desc' ? ' ORDER BY f.area_feddan DESC'
        : ' ORDER BY f.is_featured DESC, f.created_at DESC';
      const farms = (await db.query(sql, params)).rows;
      return json(res, 200, { total: farms.length, farms }), true;
    }

    // Farm actions: favorite, compare, visit, report, alerts.
    const farmAction = pathname.match(/^\/api\/farms\/([^/]+)\/(favorite|compare|visit|report)$/);
    if (req.method === 'POST' && farmAction) {
      if (!await rateLimitMiddleware(req, res, 'publicForms')) return true;
      const slug = decodeURIComponent(farmAction[1]); const action = farmAction[2];
      const farm = (await db.query("SELECT id,user_id,title_en,title_ar FROM farms WHERE slug=$1 AND status='approved'", [slug])).rows[0];
      if (!farm) return json(res, 404, { error: 'Farm not found' }), true;
      const user = await getSessionUser(req);
      const body = await parseJsonBody(req);
      if (action === 'favorite' || action === 'compare') {
        if (!user) return json(res, 401, { error: 'Sign in required' }), true;
        const table = action === 'favorite' ? 'farm_favorites' : 'farm_compare_items';
        if (body.remove) await db.query(`DELETE FROM ${table} WHERE user_id=$1 AND farm_id=$2`, [user.id, farm.id]);
        else {
          if (action === 'compare') {
            const count = Number((await db.query('SELECT COUNT(*) AS count FROM farm_compare_items WHERE user_id=$1', [user.id])).rows[0]?.count || 0);
            const exists = (await db.query('SELECT id FROM farm_compare_items WHERE user_id=$1 AND farm_id=$2', [user.id, farm.id])).rowCount;
            if (!exists && count >= 3) return json(res, 400, { error: 'Compare up to 3 farms' }), true;
          }
          const exists = (await db.query(`SELECT id FROM ${table} WHERE user_id=$1 AND farm_id=$2`, [user.id, farm.id])).rowCount;
          if (!exists) await db.query(`INSERT INTO ${table} (user_id,farm_id) VALUES ($1,$2)`, [user.id, farm.id]);
        }
        return json(res, 200, { success: true }), true;
      }
      if (action === 'visit') {
        const name = cleanText(body.name || user?.full_name, 160);
        const phone = normalizeEgyptianPhone(body.phone || user?.mobile_number) || cleanText(body.phone, 40);
        if (!name || !phone) return json(res, 400, { error: 'Name and phone are required' }), true;
        await db.query('INSERT INTO farm_visit_requests (farm_id,user_id,name,phone,preferred_at,message) VALUES ($1,$2,$3,$4,$5,$6)',
          [farm.id, user?.id || null, name, phone, body.preferredAt || null, cleanText(body.message, 2000)]);
        await notify(farm.user_id, 'New farm visit request', 'طلب معاينة مزرعة جديد', '/ar/my');
        return json(res, 201, { success: true }), true;
      }
      const reason = cleanText(body.reason, 120);
      if (!reason) return json(res, 400, { error: 'Report reason is required' }), true;
      await db.query('INSERT INTO content_reports (reporter_id,resource_type,resource_id,reason,details) VALUES ($1,$2,$3,$4,$5)',
        [user?.id || null, 'farm', String(farm.id), reason, cleanText(body.details, 2000)]);
      return json(res, 201, { success: true }), true;
    }
    if (req.method === 'POST' && pathname === '/api/alerts') {
      if (!await rateLimitMiddleware(req, res, 'publicForms')) return true;
      const user = await getSessionUser(req); const body = await parseJsonBody(req);
      const phone = normalizeEgyptianPhone(body.phone || user?.mobile_number);
      const email = normalizeEmail(body.email || user?.email);
      if (!user && !phone && !email) return json(res, 400, { error: 'Sign in or provide phone/email for alerts' }), true;
      await db.query('INSERT INTO saved_search_alerts (user_id,phone,email,criteria_json) VALUES ($1,$2,$3,$4)',
        [user?.id || null, phone, email, JSON.stringify(body.criteria || {})]);
      return json(res, 201, { success: true, deliveryConfigured: false }), true;
    }

    // Management filters + richer proposal fields.
    if (req.method === 'GET' && pathname === '/api/management') {
      const gov = queryParams.get('gov'); const activity = queryParams.get('activity');
      const minArea = Number(queryParams.get('minArea') || 0), maxArea = Number(queryParams.get('maxArea') || 0);
      const managementType = queryParams.get('managementType'); const experience = queryParams.get('experience');
      const sort = queryParams.get('sort') || 'newest';
      let sql = `SELECT r.*, l.slug AS gov_slug, l.name_en AS gov_name_en, l.name_ar AS gov_name_ar,
        (SELECT COUNT(*) FROM farm_management_proposals WHERE request_id=r.id) AS proposals_count
        FROM farm_management_requests r JOIN taxonomy_locations l ON l.id=r.governorate_id WHERE r.status='open'`;
      const params = []; let i = 1;
      if (gov && gov !== 'all') { sql += ` AND l.slug=$${i++}`; params.push(gov); }
      if (activity && activity !== 'all') { sql += ` AND (r.activity_type=$${i} OR r.crops_activity LIKE $${i})`; params.push(activity); i++; }
      if (minArea > 0) { sql += ` AND r.area_feddan>=$${i++}`; params.push(minArea); }
      if (maxArea > 0) { sql += ` AND r.area_feddan<=$${i++}`; params.push(maxArea); }
      if (managementType && managementType !== 'all') { sql += ` AND r.management_type=$${i++}`; params.push(managementType); }
      if (experience && experience !== 'all') { sql += ` AND r.experience_level=$${i++}`; params.push(experience); }
      sql += sort === 'area_asc' ? ' ORDER BY r.area_feddan ASC' : sort === 'area_desc' ? ' ORDER BY r.area_feddan DESC' : ' ORDER BY r.created_at DESC';
      return json(res, 200, { requests: (await db.query(sql, params)).rows }), true;
    }
    if (req.method === 'POST' && pathname === '/api/management') {
      if (!await rateLimitMiddleware(req, res, 'publicForms')) return true;
      const user = await getSessionUser(req); const body = await parseJsonBody(req);
      const title = cleanText(body.titleEn || body.title, 200);
      const contactName = cleanText(body.contactName || user?.full_name, 160);
      const contactPhone = normalizeEgyptianPhone(body.contactPhone || user?.mobile_number) || cleanText(body.contactPhone, 40);
      const area = Number(body.areaFeddan || 0);
      if (!title || !contactName || !contactPhone || area <= 0) return json(res, 400, { error: 'Title, contact details and valid area are required' }), true;
      const ins = await db.query(
        `INSERT INTO farm_management_requests
         (owner_id,title_en,title_ar,governorate_id,area_feddan,crops_activity,required_services,budget_range,details,contact_name,contact_phone,contact_whatsapp,status,activity_type,management_type,experience_level,current_state,expectations)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'pending_review',$13,$14,$15,$16,$17)`,
        [user?.id || null, title, cleanText(body.titleAr || title, 200), parseInt(body.governorateId || '1', 10), area,
         cleanText(body.crops, 500), JSON.stringify(cleanList(body.services)), cleanText(body.budget, 200),
         cleanText(body.details, 4000), contactName, contactPhone, cleanText(body.whatsapp || contactPhone, 40),
         FARM_TYPES.includes(body.activityType) ? body.activityType : null, cleanText(body.managementType, 60),
         ['beginner','expert','specialist'].includes(body.experienceLevel) ? body.experienceLevel : null,
         cleanText(body.currentState, 2000), cleanText(body.expectations, 2000)]
      );
      return json(res, 201, { success: true, id: ins.lastInsertRowid || null, status: 'pending_review' }), true;
    }
    const proposalMatch = pathname.match(/^\/api\/management\/requests\/(\d+)\/proposals$/);
    if (req.method === 'POST' && proposalMatch) {
      if (!await rateLimitMiddleware(req, res, 'publicForms')) return true;
      const user = await getSessionUser(req); const body = await parseJsonBody(req);
      const request = (await db.query('SELECT id,owner_id FROM farm_management_requests WHERE id=$1', [proposalMatch[1]])).rows[0];
      if (!request) return json(res, 404, { error: 'Management request not found' }), true;
      const name = cleanText(body.managerName || user?.full_name, 160);
      const phone = normalizeEgyptianPhone(body.managerPhone || user?.mobile_number) || cleanText(body.managerPhone, 40);
      const details = cleanText(body.details, 4000);
      if (!name || !phone || !details) return json(res, 400, { error: 'Manager name, phone and proposal details are required' }), true;
      await db.query(
        `INSERT INTO farm_management_proposals
         (request_id,manager_id,manager_name,manager_phone,proposed_fee,fee_type,duration_months,proposal_details,status,experience_specialization,previous_farms,availability,references_text)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'pending',$9,$10,$11,$12)`,
        [request.id, user?.id || null, name, phone, Number(body.proposedFee || 0), cleanText(body.feeType || 'fixed_monthly', 60),
         parseInt(body.durationMonths || '12', 10), details, cleanText(body.experienceSpecialization, 2000),
         cleanText(body.previousFarms, 2000), cleanText(body.availability, 1000), cleanText(body.references, 2000)]
      );
      await notify(request.owner_id, 'New management proposal', 'عرض إدارة جديد', '/ar/my/management');
      return json(res, 201, { success: true }), true;
    }

    // Partnerships filters/detail/create/apply.
    if (req.method === 'GET' && pathname === '/api/partnerships') {
      const gov = queryParams.get('gov'); const activity = queryParams.get('activity');
      const goal = queryParams.get('goal'); const partnerType = queryParams.get('partnerType');
      const minArea = Number(queryParams.get('minArea') || 0), maxArea = Number(queryParams.get('maxArea') || 0);
      const sort = queryParams.get('sort') || 'newest';
      let sql = `SELECT p.*, l.slug AS gov_slug, l.name_en AS gov_name_en, l.name_ar AS gov_name_ar,
        (SELECT COUNT(*) FROM partnership_applications WHERE partnership_id=p.id) AS applicants_count
        FROM partnerships p JOIN taxonomy_locations l ON l.id=p.governorate_id WHERE p.status='active'`;
      const params = []; let i = 1;
      if (gov && gov !== 'all') { sql += ` AND l.slug=$${i++}`; params.push(gov); }
      if (activity && activity !== 'all') { sql += ` AND p.activity_type=$${i++}`; params.push(activity); }
      if (goal && goal !== 'all') { sql += ` AND p.partnership_goal=$${i++}`; params.push(goal); }
      if (partnerType && partnerType !== 'all') { sql += ` AND p.partner_type=$${i++}`; params.push(partnerType); }
      if (minArea > 0) { sql += ` AND p.area_feddan>=$${i++}`; params.push(minArea); }
      if (maxArea > 0) { sql += ` AND p.area_feddan<=$${i++}`; params.push(maxArea); }
      sql += sort === 'area_asc' ? ' ORDER BY p.area_feddan ASC' : sort === 'area_desc' ? ' ORDER BY p.area_feddan DESC' : ' ORDER BY p.created_at DESC';
      return json(res, 200, { partnerships: (await db.query(sql, params)).rows }), true;
    }
    const partnershipDetail = pathname.match(/^\/api\/partnerships\/(\d+)$/);
    if (req.method === 'GET' && partnershipDetail) {
      const partnership = (await db.query(
        `SELECT p.*, l.name_en AS gov_name_en, l.name_ar AS gov_name_ar FROM partnerships p
         JOIN taxonomy_locations l ON l.id=p.governorate_id WHERE p.id=$1 AND p.status='active'`, [partnershipDetail[1]]
      )).rows[0];
      if (!partnership) return json(res, 404, { error: 'Partnership not found' }), true;
      return json(res, 200, { partnership }), true;
    }
    if (req.method === 'POST' && pathname === '/api/partnerships') {
      if (!await rateLimitMiddleware(req, res, 'publicForms')) return true;
      const user = await getSessionUser(req); const body = await parseJsonBody(req);
      const title = cleanText(body.titleEn || body.title, 200);
      const contactName = cleanText(body.contactName || user?.full_name, 160);
      const contactPhone = normalizeEgyptianPhone(body.contactPhone || user?.mobile_number) || cleanText(body.contactPhone, 40);
      const capital = Number(body.requiredCapital || 0);
      if (!title || !contactName || !contactPhone || capital <= 0) return json(res, 400, { error: 'Title, required capital and contact details are required' }), true;
      const ins = await db.query(
        `INSERT INTO partnerships
         (user_id,title_en,title_ar,governorate_id,area_feddan,required_capital,partnership_type,equity_share_percent,objectives_en,objectives_ar,conditions_en,conditions_ar,contact_name,contact_phone,contact_whatsapp,status,activity_type,partnership_goal,partner_type)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,'pending_review',$16,$17,$18)`,
        [user?.id || null, title, cleanText(body.titleAr || title, 200), parseInt(body.governorateId || '1', 10),
         Number(body.areaFeddan || 0), capital, cleanText(body.partnershipType || 'capital_investor', 80),
         Number(body.equityShare || 0), cleanText(body.objectives, 4000), cleanText(body.objectives, 4000),
         cleanText(body.conditions, 4000), cleanText(body.conditions, 4000), contactName, contactPhone,
         cleanText(body.whatsapp || contactPhone, 40), FARM_TYPES.includes(body.activityType) ? body.activityType : null,
         cleanText(body.partnershipGoal, 80), cleanText(body.partnerType, 80)]
      );
      return json(res, 201, { success: true, id: ins.lastInsertRowid || null, status: 'pending_review' }), true;
    }

    // Suppliers directory + public application.
    if (req.method === 'GET' && pathname === '/api/suppliers') {
      const category = queryParams.get('category'); const q = cleanText(queryParams.get('q'), 200);
      let sql = "SELECT * FROM suppliers WHERE status='active'"; const params = []; let i = 1;
      if (category && category !== 'all') { sql += ` AND category_slug=$${i++}`; params.push(category); }
      if (q) { sql += ` AND (company_name_en LIKE $${i} OR company_name_ar LIKE $${i} OR description_en LIKE $${i} OR description_ar LIKE $${i} OR CAST(products_services AS TEXT) LIKE $${i})`; params.push(likeParam(q)); i++; }
      sql += ' ORDER BY is_verified DESC, created_at DESC';
      return json(res, 200, { suppliers: (await db.query(sql, params)).rows }), true;
    }
    if (req.method === 'POST' && pathname === '/api/suppliers/apply') {
      if (!await rateLimitMiddleware(req, res, 'publicForms')) return true;
      const user = await getSessionUser(req); const body = await parseJsonBody(req);
      const name = cleanText(body.fullName || body.companyName, 200);
      const phone = normalizeEgyptianPhone(body.phone);
      const category = SUPPLIER_CATEGORIES.includes(body.category) ? body.category : null;
      const description = cleanText(body.description, 4000);
      if (!name || !phone || !category || description.length < 10) return json(res, 400, { error: 'Name/company, Egyptian phone, category and description (min 10 chars) are required' }), true;
      const slug = `${category}-${Date.now().toString(36)}-${crypto.randomBytes(3).toString('hex')}`;
      await db.query(
        `INSERT INTO suppliers (user_id,slug,company_name_en,company_name_ar,category_slug,description_en,description_ar,phone,whatsapp,email,products_services,is_verified,status,contact_name,privacy_consent)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,0,'pending_review',$12,$13)`,
        [user?.id || null, slug, name, name, category, description, description, phone, phone,
         normalizeEmail(body.email), JSON.stringify([description]), name, body.privacyConsent ? 1 : 0]
      );
      return json(res, 201, { success: true, status: 'pending_review' }), true;
    }

    // HR directory + public application with safe private uploads.
    if (req.method === 'GET' && pathname === '/api/human-resources') {
      const category = queryParams.get('category'); const employment = queryParams.get('employmentType');
      const minYears = parseInt(queryParams.get('minYears') || '0', 10); const q = cleanText(queryParams.get('q'), 200);
      let sql = `SELECT id,slug,full_name_en,full_name_ar,title_en,title_ar,category_slug,experience_years,governorate_id,
        bio_en,bio_ar,skills,avatar_url,phone,whatsapp,is_verified,status,employment_type,qualification,public_consent
        FROM human_resources WHERE status='active' AND public_consent=1`;
      const params = []; let i = 1;
      if (category && category !== 'all') { sql += ` AND category_slug=$${i++}`; params.push(category); }
      if (employment && employment !== 'all') { sql += ` AND employment_type=$${i++}`; params.push(employment); }
      if (minYears > 0) { sql += ` AND experience_years>=$${i++}`; params.push(minYears); }
      if (q) { sql += ` AND (full_name_en LIKE $${i} OR full_name_ar LIKE $${i} OR title_en LIKE $${i} OR title_ar LIKE $${i} OR CAST(skills AS TEXT) LIKE $${i})`; params.push(likeParam(q)); i++; }
      sql += ' ORDER BY is_verified DESC, experience_years DESC';
      return json(res, 200, { specialists: (await db.query(sql, params)).rows }), true;
    }
    if (req.method === 'POST' && pathname === '/api/human-resources/apply') {
      if (!await rateLimitMiddleware(req, res, 'publicForms')) return true;
      const user = await getSessionUser(req);
      const { fields, files } = parseMultipart(await readRawBody(req), req.headers['content-type']);
      const name = cleanText(fields.fullName, 200);
      const phone = normalizeEgyptianPhone(fields.phone);
      const category = HR_CATEGORIES.includes(fields.category) ? fields.category : null;
      const bio = cleanText(fields.bio, 4000); const workHistory = cleanText(fields.workHistory, 4000);
      if (!name || !phone || !category || bio.length < 10 || workHistory.length < 10) {
        return json(res, 400, { error: 'Name, Egyptian phone, category, bio and work history (min 10 chars each) are required' }), true;
      }
      const cvMediaId = files.cv?.data?.length ? await storePrivateUpload(files.cv, 'cv') : null;
      const photoMediaId = files.photo?.data?.length ? await storePrivateUpload(files.photo, 'photo') : null;
      const slug = `${category}-${Date.now().toString(36)}-${crypto.randomBytes(3).toString('hex')}`;
      await db.query(
        `INSERT INTO human_resources
         (user_id,slug,full_name_en,full_name_ar,title_en,title_ar,category_slug,experience_years,bio_en,bio_ar,skills,phone,whatsapp,is_verified,status,employment_type,qualification,work_history,email,cv_media_id,photo_media_id,public_consent)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,0,'pending_review',$14,$15,$16,$17,$18,$19,$20)`,
        [user?.id || null, slug, name, name, category, category, category,
         Math.max(0, parseInt(fields.experienceYears || '0', 10)), bio, bio, JSON.stringify(cleanList(fields.skills)),
         phone, phone, ['permanent','temporary'].includes(fields.employmentType) ? fields.employmentType : null,
         cleanText(fields.qualification, 1000), workHistory, normalizeEmail(fields.email), cvMediaId, photoMediaId,
         fields.publicConsent === 'true' || fields.publicConsent === 'on' ? 1 : 0]
      );
      return json(res, 201, { success: true, status: 'pending_review' }), true;
    }

    // Quick buy/sell richer assisted forms.
    if (req.method === 'POST' && pathname === '/api/quick-buy') {
      if (!await rateLimitMiddleware(req, res, 'publicForms')) return true;
      const user = await getSessionUser(req); const body = await parseJsonBody(req);
      const fullName = cleanText(body.fullName || user?.full_name, 160);
      const phone = normalizeEgyptianPhone(body.mobile || body.phone || user?.mobile_number) || cleanText(body.phone, 40);
      const cash = Number(body.cashAmount || body.availableCash || 0);
      const assetsInput = Array.isArray(body.assets) ? body.assets : (body.exchangeAssetDescription ? [{
        type: body.exchangeAssetType || 'real_estate', description: body.exchangeAssetDescription,
        estimatedValue: Number(body.exchangeAssetValue || 0)
      }] : []);
      const checked = validateAssetGroups(assetsInput);
      if (!fullName || !phone || cash < 0 || !checked.valid) return json(res, 400, { error: checked.error || 'Name, phone and valid cash amount are required' }), true;
      await db.query(
        `INSERT INTO quick_buy_requests
         (user_id,full_name,phone,whatsapp,governorate_id,min_area_feddan,max_area_feddan,available_cash,exchange_asset_type,exchange_asset_description,status,desired_details,assets_json,assets_subtotal,accepts_installments,accepts_exchange)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'new',$11,$12,$13,$14,$15)`,
        [user?.id || null, fullName, phone, cleanText(body.whatsapp || phone, 40),
         body.governorateId ? parseInt(body.governorateId, 10) : null, Number(body.minArea || 0), Number(body.maxArea || 0),
         cash, checked.assets[0]?.type || 'none', checked.assets.map(a => a.description).join('; '),
         cleanText(body.desiredDetails, 4000), JSON.stringify(checked.assets), checked.subtotal,
         body.acceptsInstallments ? 1 : 0, body.acceptsExchange || checked.assets.length ? 1 : 0]
      );
      return json(res, 201, { success: true, assetsSubtotal: checked.subtotal, notice: 'Assisted request only; it is not published and no buyer is guaranteed.' }), true;
    }
    if (req.method === 'POST' && pathname === '/api/quick-sell') {
      if (!await rateLimitMiddleware(req, res, 'publicForms')) return true;
      const user = await getSessionUser(req); const body = await parseJsonBody(req);
      const fullName = cleanText(body.fullName || user?.full_name, 160);
      const phone = normalizeEgyptianPhone(body.mobile || body.phone || user?.mobile_number) || cleanText(body.phone, 40);
      const farmName = cleanText(body.farmName, 200);
      const farmDetails = cleanText(body.farmDetails, 4000);
      if (!fullName || !phone || !farmName || !farmDetails) return json(res, 400, { error: 'Name, phone, farm name and farm details are required' }), true;
      await db.query(
        `INSERT INTO quick_sell_requests
         (user_id,full_name,phone,whatsapp,farm_name,governorate_id,area_feddan,asking_price,accepts_installments,accepts_exchange,exchange_preferences,farm_details,status,activity_type,water_source)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'new',$13,$14)`,
        [user?.id || null, fullName, phone, cleanText(body.whatsapp || phone, 40), farmName,
         body.governorateId ? parseInt(body.governorateId, 10) : null, Number(body.areaFeddan || 0),
         Number(body.askingPrice || 0), body.installments ? 1 : 0, body.exchange ? 1 : 0,
         cleanText(body.exchangePreferences, 2000), farmDetails,
         FARM_TYPES.includes(body.activityType) ? body.activityType : null, cleanText(body.waterSource, 60)]
      );
      return json(res, 201, { success: true, notice: 'Assisted request only; the farm is not published and no buyer is guaranteed.' }), true;
    }

    // Portal additions.
    if (pathname.startsWith('/api/my/')) {
      const user = await getSessionUser(req);
      if (!user) return json(res, 401, { error: 'Authentication required' }), true;
      if (req.method === 'GET' && pathname === '/api/my/favorites') {
        const farms = (await db.query(`SELECT f.*, l.name_en AS gov_name_en, l.name_ar AS gov_name_ar FROM farm_favorites x JOIN farms f ON f.id=x.farm_id JOIN taxonomy_locations l ON l.id=f.governorate_id WHERE x.user_id=$1 ORDER BY x.created_at DESC`, [user.id])).rows;
        return json(res, 200, { farms }), true;
      }
      if (req.method === 'GET' && pathname === '/api/my/compare') {
        const farms = (await db.query(`SELECT f.*, l.name_en AS gov_name_en, l.name_ar AS gov_name_ar FROM farm_compare_items x JOIN farms f ON f.id=x.farm_id JOIN taxonomy_locations l ON l.id=f.governorate_id WHERE x.user_id=$1 ORDER BY x.created_at ASC`, [user.id])).rows;
        return json(res, 200, { farms }), true;
      }
      if (req.method === 'GET' && pathname === '/api/my/alerts') {
        return json(res, 200, { alerts: (await db.query('SELECT * FROM saved_search_alerts WHERE user_id=$1 ORDER BY created_at DESC', [user.id])).rows }), true;
      }
      if (req.method === 'GET' && pathname === '/api/my/notifications') {
        return json(res, 200, { notifications: (await db.query('SELECT * FROM user_notifications WHERE user_id=$1 ORDER BY created_at DESC LIMIT 100', [user.id])).rows }), true;
      }
      if (req.method === 'POST' && pathname === '/api/my/notifications/read') {
        await db.query('UPDATE user_notifications SET read_at=NOW() WHERE user_id=$1 AND read_at IS NULL', [user.id]);
        return json(res, 200, { success: true }), true;
      }
      const proposalStatus = pathname.match(/^\/api\/my\/management\/proposals\/(\d+)\/status$/);
      if (req.method === 'PUT' && proposalStatus) {
        const body = await parseJsonBody(req);
        const status = ['accepted','rejected','shortlisted','pending'].includes(body.status) ? body.status : null;
        if (!status) return json(res, 400, { error: 'Invalid proposal status' }), true;
        const proposal = (await db.query(
          `SELECT p.id,p.manager_id FROM farm_management_proposals p JOIN farm_management_requests r ON r.id=p.request_id WHERE p.id=$1 AND r.owner_id=$2`,
          [proposalStatus[1], user.id]
        )).rows[0];
        if (!proposal) return json(res, 404, { error: 'Proposal not found for your requests' }), true;
        await db.query('UPDATE farm_management_proposals SET status=$1, updated_at=NOW() WHERE id=$2', [status, proposal.id]);
        await notify(proposal.manager_id, `Management proposal ${status}`, `تم تحديث حالة عرض الإدارة: ${status}`, '/ar/my/proposals');
        return json(res, 200, { success: true }), true;
      }
      if (pathname === '/api/my/professional') {
        if (req.method === 'GET') {
          const profile = (await db.query('SELECT * FROM professional_profiles WHERE user_id=$1', [user.id])).rows[0] || null;
          return json(res, 200, { profile }), true;
        }
        if (req.method === 'PUT' || req.method === 'POST') {
          const body = await parseJsonBody(req);
          const existing = (await db.query('SELECT id FROM professional_profiles WHERE user_id=$1', [user.id])).rows[0];
          const values = [cleanText(body.headlineEn, 200), cleanText(body.headlineAr, 200), cleanText(body.specialization, 2000),
            Math.max(0, parseInt(body.experienceYears || '0', 10)),
            ['beginner','expert','specialist'].includes(body.experienceLevel) ? body.experienceLevel : null,
            cleanText(body.previousFarms, 2000), cleanText(body.availability, 1000), cleanText(body.references, 2000),
            body.governorateId ? parseInt(body.governorateId, 10) : null];
          if (existing) {
            await db.query(`UPDATE professional_profiles SET headline_en=$1,headline_ar=$2,specialization=$3,experience_years=$4,experience_level=$5,previous_farms=$6,availability=$7,references_text=$8,governorate_id=$9,status='pending_review',updated_at=NOW() WHERE user_id=$10`,
              [...values, user.id]);
          } else {
            await db.query(`INSERT INTO professional_profiles (user_id,headline_en,headline_ar,specialization,experience_years,experience_level,previous_farms,availability,references_text,governorate_id,status)
              VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'pending_review')`, [user.id, ...values]);
          }
          return json(res, 200, { success: true, status: 'pending_review' }), true;
        }
      }
      if (req.method === 'GET' && pathname === '/api/my/partnerships') {
        const partnerships = (await db.query('SELECT * FROM partnerships WHERE user_id=$1 ORDER BY created_at DESC', [user.id])).rows;
        for (const item of partnerships) item.applications = (await db.query('SELECT * FROM partnership_applications WHERE partnership_id=$1 ORDER BY created_at DESC', [item.id])).rows;
        return json(res, 200, { partnerships }), true;
      }
    }

    // Admin review additions.
    if (pathname.startsWith('/api/admin/')) {
      const user = await getSessionUser(req);
      if (!isAdmin(user)) return json(res, 403, { error: 'Access forbidden: Administrative privileges required' }), true;
      const collections = {
        suppliers: 'suppliers', 'human-resources': 'human_resources', management: 'farm_management_requests',
        partnerships: 'partnerships', reports: 'content_reports', visits: 'farm_visit_requests',
        alerts: 'saved_search_alerts', professionals: 'professional_profiles'
      };
      const listMatch = pathname.match(/^\/api\/admin\/(suppliers|human-resources|reports|visits|alerts|professionals)$/);
      if (req.method === 'GET' && listMatch) {
        const table = collections[listMatch[1]];
        return json(res, 200, { items: (await db.query(`SELECT * FROM ${table} ORDER BY created_at DESC LIMIT 200`)).rows }), true;
      }
      if (req.method === 'GET' && pathname === '/api/admin/audit') {
        return json(res, 200, { items: (await db.query('SELECT * FROM security_audit_logs ORDER BY created_at DESC LIMIT 200')).rows }), true;
      }
      const statusMatch = pathname.match(/^\/api\/admin\/(farms|suppliers|human-resources|management|partnerships|reports|visits|professionals|quick-buy|quick-sell|inquiries|users)\/(\d+)\/status$/);
      if (req.method === 'PUT' && statusMatch) {
        const body = await parseJsonBody(req);
        const allowed = {
          farms: ['pending_review','approved','rejected','suspended','sold_or_leased'],
          suppliers: ['pending_review','active','rejected','suspended'],
          'human-resources': ['pending_review','active','rejected','suspended'],
          management: ['pending_review','open','closed','rejected'],
          partnerships: ['pending_review','active','closed','rejected'],
          reports: ['new','reviewing','resolved','dismissed'],
          visits: ['new','confirmed','completed','cancelled'],
          professionals: ['pending_review','active','rejected','suspended'],
          'quick-buy': ['new','contacted','matched','closed'],
          'quick-sell': ['new','contacted','matched','closed'],
          inquiries: ['new','contacted','closed']
        };
        const tableMap = { farms:'farms', suppliers:'suppliers', 'human-resources':'human_resources', management:'farm_management_requests',
          partnerships:'partnerships', reports:'content_reports', visits:'farm_visit_requests', professionals:'professional_profiles',
          'quick-buy':'quick_buy_requests', 'quick-sell':'quick_sell_requests', inquiries:'farm_inquiries' };
        if (statusMatch[1] === 'users') {
          if (user.role_slug !== 'super_admin' && user.role_slug !== 'admin') return json(res, 403, { error: 'Admin role required' }), true;
          if (typeof body.isActive !== 'boolean') return json(res, 400, { error: 'isActive boolean is required' }), true;
          await db.query('UPDATE users SET is_active=$1 WHERE id=$2', [body.isActive ? 1 : 0, statusMatch[2]]);
        } else if (statusMatch[1] === 'farms' && body.status === undefined && body.isFeatured !== undefined) {
          await db.query('UPDATE farms SET is_featured=$1 WHERE id=$2', [body.isFeatured ? 1 : 0, statusMatch[2]]);
        } else {
          if (!allowed[statusMatch[1]].includes(body.status)) return json(res, 400, { error: 'Invalid status' }), true;
          const featured = statusMatch[1] === 'farms' && body.isFeatured !== undefined;
          await db.query(`UPDATE ${tableMap[statusMatch[1]]} SET status=$1${featured ? ', is_featured=$3' : ''} WHERE id=$2`,
            featured ? [body.status, statusMatch[2], body.isFeatured ? 1 : 0] : [body.status, statusMatch[2]]);
        }
        await audit(user, 'admin.status.update', statusMatch[1], statusMatch[2], req, JSON.stringify(body));
        return json(res, 200, { success: true }), true;
      }
    }
  } catch (err) {
    console.error('[Parity Route Error]', err);
    return json(res, 500, { error: err.message || 'Internal Server Error' }), true;
  }
  return false;
}
