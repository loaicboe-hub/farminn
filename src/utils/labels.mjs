// Bilingual display labels for values that come from the database as English
// slugs/strings (roles, account types, record statuses, listing purposes).
// The public pages translate their own copy with ternaries; these helpers do
// the same for data-driven labels so Arabic pages never show raw English.
// Unknown values fall back to the original string so nothing breaks.

const ROLE_LABELS = {
  super_admin: ['مسؤول عام', 'Super Administrator'],
  admin: ['مسؤول المنصة', 'Platform Administrator'],
  editor: ['محرر محتوى', 'Content Editor'],
  farm_owner: ['مالك مزرعة', 'Farm Owner'],
  farm_manager: ['مدير مزرعة / مهندس زراعي', 'Farm Manager / Agronomist'],
  buyer: ['مشتري / مستثمر', 'Buyer / Investor'],
  supplier: ['مورد زراعي', 'Agricultural Supplier'],
  worker: ['عامل زراعي', 'Farm Worker']
};

const STATUS_LABELS = {
  new: ['جديد', 'New'],
  pending_review: ['قيد المراجعة', 'Pending Review'],
  pending: ['قيد الانتظار', 'Pending'],
  approved: ['معتمد', 'Approved'],
  rejected: ['مرفوض', 'Rejected'],
  suspended: ['موقوف', 'Suspended'],
  open: ['مفتوح', 'Open'],
  active: ['نشط', 'Active'],
  inactive: ['غير نشط', 'Inactive'],
  closed: ['مغلق', 'Closed'],
  resolved: ['تمت المعالجة', 'Resolved'],
  contacted: ['تم التواصل', 'Contacted'],
  in_progress: ['قيد التنفيذ', 'In Progress'],
  reviewing: ['قيد المراجعة', 'Reviewing'],
  dismissed: ['تم الاستبعاد', 'Dismissed'],
  expired: ['منتهي', 'Expired']
};

const PURPOSE_LABELS = {
  sale: ['للبيع', 'For Sale'],
  rent: ['للإيجار', 'For Rent']
};

function label(map, value, isRtl) {
  const entry = map[String(value || '').toLowerCase()];
  if (!entry) return String(value || '');
  return isRtl ? entry[0] : entry[1];
}

export function roleLabel(slug, isRtl) {
  return label(ROLE_LABELS, slug, isRtl);
}

export function accountTypeLabel(type, isRtl) {
  return label(ROLE_LABELS, type, isRtl);
}

export function statusLabel(status, isRtl) {
  return label(STATUS_LABELS, status, isRtl);
}

export function purposeLabel(purpose, isRtl) {
  return label(PURPOSE_LABELS, purpose, isRtl);
}
