import { check, group, sleep } from 'k6';
import http from 'k6/http';
import { Trend } from 'k6/metrics';
import { getBaseUrl, randomEmail, registerUser, loginUser } from './helpers/index.js';

// Use global open() (avoid k6/fs extension which may not be available in all k6 builds)

// Load data-driven users (path relative to script location)
const raw = open('./data/users.json');
const USERS = JSON.parse(raw);

export const loginTrend = new Trend('login_duration');

export let options = {
  stages: [
    { duration: '5s', target: 3 },
    { duration: '15s', target: 3 },
    { duration: '5s', target: 0 }
  ],
  thresholds: {
    http_req_duration: ['p(95)<2000']
  }
};

const BASE_URL = getBaseUrl();

export default function () {
  // Choose a dataset entry based on VU number so each virtual user tends to use a distinct base entry
  const idx = (__VU - 1) % USERS.length;
  const user = USERS[idx];

  let email = randomEmail(user.username);
  let password = user.password;

  group('Register flow', () => {
    const res = registerUser(BASE_URL, email, password);
    check(res, { 'register returns token': (r) => {
      try {
        const body = r.json();
        return !!body.token;
      } catch (e) {
        return false;
      }
    } });
  });

  group('Login flow', () => {
    const res = loginUser(BASE_URL, email, password);
    check(res, { 'login returns token field': (r) => {
      try {
        const body = r.json();
        return !!body.token;
      } catch (e) {
        return false;
      }
    } });

    // Record duration to custom trend
    loginTrend.add(res.timings.duration);

    const token = (() => { try { return res.json().token } catch (e) { return null } })();

    if (token) {
      const meRes = http.get(`${BASE_URL}/auth/me`, { headers: { Authorization: `Bearer ${token}` } });
      check(meRes, { 'me status 200': (r) => r.status === 200 });
    }
  });

  sleep(1);
}
