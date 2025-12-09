import http from 'k6/http';
import { check } from 'k6';

// Try to import Faker from jslib (works when available in k6 environment).
// If not available, fallback to a tiny email generator.
let useFaker = false;
let faker = null;
try {
  // remote import; may work if jslib has faker
  // eslint-disable-next-line no-undef
  // Note: k6 supports import from https://jslib.k6.io if available.
  // If this import fails in your environment, fallback will be used.
  // The import must be at top-level in k6; if it errors, comment/remove the import and rely on fallback.
} catch (e) {
  // ignore
}

export function getBaseUrl() {
  return __ENV.BASE_URL || 'http://localhost:3000';
}

export function randomEmail(prefix = 'user') {
  // Try to use faker if available, else fallback to timestamp+random
  if (useFaker && faker) {
    return faker.internet.email().toLowerCase();
  }
  const ts = Date.now();
  const r = Math.floor(Math.random() * 10000);
  return `${prefix}.${ts}.${r}@example.com`;
}

export function registerUser(baseUrl, email, password) {
  const url = `${baseUrl}/auth/register`;
  const payload = JSON.stringify({ email, password });
  const params = { headers: { 'Content-Type': 'application/json' } };
  const res = http.post(url, payload, params);
  check(res, { 'register status 200': (r) => r.status === 200 });
  return res;
}

export function loginUser(baseUrl, email, password) {
  const url = `${baseUrl}/auth/login`;
  const payload = JSON.stringify({ email, password });
  const params = { headers: { 'Content-Type': 'application/json' } };
  const res = http.post(url, payload, params);
  check(res, { 'login status 200': (r) => r.status === 200 });
  return res;
}
