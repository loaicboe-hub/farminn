export const FARM_TYPES = ['vegetable','fruit','livestock','mixed','poultry'];
export const SUPPLIER_CATEGORIES = ['fertilizers','seeds','irrigation-equipment','machinery','animal-feed','pesticides-protection'];
export const HR_CATEGORIES = ['veterinarian','consultant','agricultural-engineer','labor','contractor'];
export const ASSET_TYPES = ['real_estate','industrial','vehicle'];

export function normalizeEgyptianPhone(value) {
  let digits = String(value || '').replace(/\D/g, '');
  if (digits.startsWith('0020')) digits = digits.slice(4);
  else if (digits.startsWith('20') && digits.length === 12) digits = digits.slice(2);
  if (/^01[0125]\d{8}$/.test(digits)) return `+20${digits.slice(1)}`;
  if (/^1[0125]\d{8}$/.test(digits)) return `+20${digits}`;
  return null;
}

export function cleanText(value, max = 2000) {
  return String(value ?? '').replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, max);
}

export function cleanList(value, allowed = null, maxItems = 20) {
  const raw = Array.isArray(value) ? value : String(value || '').split(',');
  const out = [...new Set(raw.map(v => cleanText(v, 80)).filter(Boolean))].slice(0, maxItems);
  return allowed ? out.filter(v => allowed.includes(v)) : out;
}

export function validateAssetGroups(value) {
  if (!Array.isArray(value)) return { valid: false, error: 'Assets must be a list', assets: [], subtotal: 0 };
  if (value.length > 30) return { valid: false, error: 'Too many asset items', assets: [], subtotal: 0 };
  const assets = [];
  for (const item of value) {
    const type = cleanText(item?.type, 40);
    const description = cleanText(item?.description, 1000);
    const estimatedValue = Number(item?.estimatedValue ?? item?.value ?? 0);
    if (!ASSET_TYPES.includes(type) || !description || !Number.isFinite(estimatedValue) || estimatedValue < 0) {
      return { valid: false, error: 'Each asset needs a valid type, description and non-negative estimated value', assets: [], subtotal: 0 };
    }
    assets.push({ type, description, estimatedValue });
  }
  return { valid: true, assets, subtotal: assets.reduce((sum, a) => sum + a.estimatedValue, 0) };
}

export function validateUploadMeta({ filename = '', mimeType = '', size = 0, kind }) {
  const ext = String(filename).toLowerCase().split('.').pop();
  if (kind === 'cv') {
    return ext === 'pdf' && mimeType === 'application/pdf' && size > 0 && size <= 3 * 1024 * 1024;
  }
  if (kind === 'photo') {
    const allowed = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
    return allowed[ext] === mimeType && size > 0 && size <= 1024 * 1024;
  }
  return false;
}

export function sniffUpload(buffer, kind) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 4) return false;
  if (kind === 'cv') return buffer.subarray(0, 4).toString() === '%PDF';
  if (kind === 'photo') {
    const jpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    const png = buffer.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
    const webp = buffer.subarray(0, 4).toString() === 'RIFF' && buffer.subarray(8, 12).toString() === 'WEBP';
    return jpeg || png || webp;
  }
  return false;
}
