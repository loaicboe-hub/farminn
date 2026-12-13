import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  normalizeEgyptianPhone, validateAssetGroups,
  validateUploadMeta, sniffUpload
} from '../src/parity/validation.mjs';
import { renderShell } from '../src/views/layout.mjs';
import { renderHomePage, renderSignInPage, renderResetPasswordPage } from '../src/views/pages.mjs';
import { renderAdminDashboard } from '../src/views/admin-view.mjs';
import { roleLabel, statusLabel, purposeLabel } from '../src/utils/labels.mjs';
import {
  renderSupplierApplyPage, renderHrApplyPage, renderStaticParityPage
} from '../src/views/parity-pages.mjs';

test('Egyptian mobile normalization accepts local and international forms', () => {
  assert.equal(normalizeEgyptianPhone('01012345678'), '+201012345678');
  assert.equal(normalizeEgyptianPhone('+20 101 234 5678'), '+201012345678');
  assert.equal(normalizeEgyptianPhone('12345'), null);
});

test('quick-buy asset groups validate types and subtotal', () => {
  const result = validateAssetGroups([
    { type: 'real_estate', description: 'Apartment', estimatedValue: 100 },
    { type: 'vehicle', description: 'Pickup', estimatedValue: 50 }
  ]);
  assert.equal(result.valid, true);
  assert.equal(result.subtotal, 150);
  assert.equal(validateAssetGroups([{ type: 'other', description: 'x', estimatedValue: 1 }]).valid, false);
});

test('HR upload metadata and signatures enforce PDF/photo limits', () => {
  assert.equal(validateUploadMeta({ filename: 'cv.pdf', mimeType: 'application/pdf', size: 1024, kind: 'cv' }), true);
  assert.equal(validateUploadMeta({ filename: 'cv.pdf', mimeType: 'application/pdf', size: 3 * 1024 * 1024 + 1, kind: 'cv' }), false);
  assert.equal(sniffUpload(Buffer.from('%PDF-1.7'), 'cv'), true);
  assert.equal(sniffUpload(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), 'photo'), true);
  assert.equal(sniffUpload(Buffer.from('not a pdf'), 'cv'), false);
});

test('supplied Farm INN logo SVG asset is present and used in shell/auth/home', () => {
  const logo = fs.readFileSync(new URL('../public/assets/farminn-logo.svg', import.meta.url), 'utf8');
  assert.match(logo, /<svg[^>]+width="117"[^>]+height="82"[^>]+viewBox="0 0 117 82"/);
  assert.match(logo, /data:image\/png;base64,/);
  const shell = renderShell({ lang: 'ar', settings: {}, content: 'x' });
  assert.match(shell, /\/public\/assets\/farminn-logo\.svg/);
  assert.match(shell, /rel="icon" type="image\/svg\+xml"/);
  const signIn = renderSignInPage({ lang: 'ar' });
  assert.match(signIn, /farminn-logo\.svg/);
  assert.doesNotMatch(signIn, /otp-form|\/api\/auth\/otp\//i);
  assert.match(renderHomePage({ lang: 'en', stats: { listings: 2, feddans: 30, opportunities: 3, governorates: 1 } }), /farminn-logo\.svg/);
});

test('reset-password page renders the form with a token and an invalid-link notice without one', () => {
  const withToken = renderResetPasswordPage({ lang: 'ar', token: 'abc123' });
  assert.match(withToken, /reset-form/);
  assert.match(withToken, /value="abc123"/);
  assert.match(withToken, /\/api\/auth\/reset-password/);
  assert.doesNotMatch(withToken, /رابط إعادة التعيين غير صالح/);
  const withoutToken = renderResetPasswordPage({ lang: 'en', token: '' });
  assert.match(withoutToken, /This reset link is invalid/);
  assert.doesNotMatch(withoutToken, /<form id="reset-form"/);
  assert.match(renderSignInPage({ lang: 'ar' }), /forgot-form/);
  assert.match(renderSignInPage({ lang: 'en' }), /\/api\/auth\/forgot-password/);
});

test('data-driven labels translate roles, statuses and purposes', () => {
  assert.equal(roleLabel('buyer', true), 'مشتري / مستثمر');
  assert.equal(roleLabel('super_admin', false), 'Super Administrator');
  assert.equal(statusLabel('pending_review', true), 'قيد المراجعة');
  assert.equal(statusLabel('approved', false), 'Approved');
  assert.equal(purposeLabel('rent', true), 'للإيجار');
  assert.equal(statusLabel('some_future_status', true), 'some_future_status');
  const adminAr = renderAdminDashboard({
    lang: 'ar',
    user: { full_name: 'Test Admin', role_slug: 'super_admin' },
    users: [{ full_name: 'Portal Test', email: 'portaltest@example.com', mobile_number: '+201012345678', account_type: 'buyer', role_slug: 'buyer', is_active: 1 }]
  });
  assert.match(adminAr, /مسؤول عام/);
  assert.match(adminAr, /مشتري \/ مستثمر/);
  assert.match(adminAr, /نشط/);
  assert.doesNotMatch(adminAr, /Buyer \/ Investor/);
  assert.doesNotMatch(adminAr, />Active</);
});

test('parity pages render application and legal content', () => {
  assert.match(renderSupplierApplyPage({ lang: 'en' }), /supplier-apply-form/);
  assert.match(renderHrApplyPage({ lang: 'en' }), /multipart\/form-data/);
  assert.match(renderStaticParityPage({ lang: 'en', kind: 'privacy' }), /Privacy Policy/);
  assert.match(renderStaticParityPage({ lang: 'ar', kind: 'faq' }), /الأسئلة الشائعة/);
});
