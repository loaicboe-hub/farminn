import crypto from 'node:crypto';
import { MemoryRateLimitStore, DEFAULT_RATE_LIMIT_TIERS } from '../../foundation/security/rate-limiter.mjs';
import { stripControlChars, escapeHtml } from '../../foundation/security/input-sanitizer.mjs';
import { config } from '../config.mjs';

const rateLimitStore = new MemoryRateLimitStore({ maxEntries: 10000 });

export async function rateLimitMiddleware(req, res, tierName = 'apiPublic') {
  const ip = req.headers['x-forwarded-for']?.split(',')[0].trim() || req.socket.remoteAddress || '127.0.0.1';
  const tier = DEFAULT_RATE_LIMIT_TIERS[tierName] || DEFAULT_RATE_LIMIT_TIERS.apiPublic;
  const key = `${tierName}:${ip}`;

  const result = await rateLimitStore.consume(key, tier.maxAttempts, tier.windowSeconds, tier.lockoutSeconds);
  if (!result.allowed) {
    res.writeHead(429, {
      'Content-Type': 'application/json',
      'Retry-After': String(result.retryAfterSeconds)
    });
    res.end(JSON.stringify({
      error: 'Too many requests. Please try again later.',
      retryAfterSeconds: result.retryAfterSeconds
    }));
    return false;
  }
  return true;
}

export function setSecurityHeaders(res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  // Analytics domains are allow-listed only when that analytics ID is configured,
  // so the CSP never blocks the GA4 / Meta Pixel snippets the site itself injects.
  const scriptSrc = ["'self'", "'unsafe-inline'"];
  const connectSrc = ["'self'"];
  const imgSrc = ["'self'", 'data:', 'https:'];
  if (config.gaMeasurementId) {
    scriptSrc.push('https://www.googletagmanager.com');
    connectSrc.push('https://www.google-analytics.com', 'https://region1.google-analytics.com');
    imgSrc.push('https://www.google-analytics.com');
  }
  if (config.metaPixelId) {
    scriptSrc.push('https://connect.facebook.net');
    connectSrc.push('https://connect.facebook.net');
    imgSrc.push('https://www.facebook.com');
  }
  res.setHeader(
    'Content-Security-Policy',
    `default-src 'self'; script-src ${scriptSrc.join(' ')}; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src ${imgSrc.join(' ')}; connect-src ${connectSrc.join(' ')}; frame-ancestors 'self'; base-uri 'self'; form-action 'self'`
  );
  // HSTS only makes sense over HTTPS; cookieSecure is the HTTPS marker.
  if (config.cookieSecure) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
}

export function parseCookies(req) {
  const list = {};
  const rc = req.headers.cookie;
  if (rc) {
    rc.split(';').forEach(cookie => {
      const parts = cookie.split('=');
      const name = parts.shift().trim();
      const value = decodeURIComponent(parts.join('='));
      list[name] = value;
    });
  }
  return list;
}

// Append a Set-Cookie value instead of replacing: a response may legitimately
// carry several cookies (e.g. the CSRF cookie plus the session cookie).
function appendSetCookie(res, value) {
  const existing = res.getHeader('Set-Cookie');
  if (!existing) {
    res.setHeader('Set-Cookie', value);
    return;
  }
  const list = Array.isArray(existing) ? existing : [existing];
  res.setHeader('Set-Cookie', [...list, value]);
}

export function setCookie(res, name, value, options = {}) {
  const maxAge = options.maxAge ?? 86400 * 30;
  const path = options.path || '/';
  const httpOnly = options.httpOnly !== false ? '; HttpOnly' : '';
  const secure = config.cookieSecure ? '; Secure' : '';
  const sameSite = options.sameSite ? `; SameSite=${options.sameSite}` : '; SameSite=Lax';

  appendSetCookie(res, `${name}=${encodeURIComponent(value)}; Max-Age=${maxAge}; Path=${path}${httpOnly}${secure}${sameSite}`);
}

// --- Double-submit CSRF protection -------------------------------------------
// The token lives in a readable (non-HttpOnly) cookie so client JS can echo it
// back in the X-CSRF-Token header; the server accepts a mutating request only
// when header and cookie match. SameSite=Lax keeps the cookie off cross-site
// requests, and Secure is added when the app runs over HTTPS.
const CSRF_COOKIE_NAME = 'farminn_csrf';
const CSRF_COOKIE_MAX_AGE = 43200; // 12h

export function ensureCsrfCookie(req, res) {
  const cookies = parseCookies(req);
  let token = cookies[CSRF_COOKIE_NAME];
  if (!token) {
    token = crypto.randomBytes(32).toString('hex');
    const secure = config.cookieSecure ? '; Secure' : '';
    appendSetCookie(res, `${CSRF_COOKIE_NAME}=${token}; Max-Age=${CSRF_COOKIE_MAX_AGE}; Path=/; SameSite=Lax${secure}`);
  }
  return token;
}

export function verifyCsrfRequest(req) {
  const cookies = parseCookies(req);
  const cookieToken = cookies[CSRF_COOKIE_NAME];
  const headerToken = req.headers['x-csrf-token'];
  if (!cookieToken || !headerToken || typeof headerToken !== 'string') return false;
  const a = Buffer.from(cookieToken, 'utf8');
  const b = Buffer.from(headerToken, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function parseJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 5 * 1024 * 1024) { // 5MB limit
        reject(new Error('Request body too large'));
      }
    });
    req.on('end', () => {
      if (!body.trim()) return resolve({});
      try {
        const parsed = JSON.parse(body);
        resolve(parsed);
      } catch (err) {
        reject(new Error('Invalid JSON payload'));
      }
    });
    req.on('error', reject);
  });
}

