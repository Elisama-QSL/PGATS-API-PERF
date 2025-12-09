# Conceitos

1) Thresholds
- Encontra-se no arquivo login.test.js
    thresholds: {
    http_req_duration: ['p(95)<2000']
  }


2) Checks
- A métrica encontra-se no arquivo login.test.js
     check(res, { 'register returns token': (r) => {
      try {
        const body = r.json();
        return !!body.token;
      } catch (e) {
        return false;
      }
    } 

3) Helpers
- Encontra-se no arquivo index.js
    const params = { headers: { 'Content-Type': 'application/json' } };


4) Trends
- Encontra-se no arquivo login.test.js
    loginTrend.add(res.timings.duration);


5) Faker
- Encontra-se no arquivo index.js
    export function randomEmail(prefix = 'user') {
  // Try to use faker if available, else fallback to timestamp+random
  if (useFaker && faker) {
    return faker.internet.email().toLowerCase();
  }

6) Variável de Ambiente
- Encontra-se no arquivo index.js
    
    export function getBaseUrl() {
    return __ENV.BASE_URL || 'http://localhost:3000';
    }

7) Stages
- Encontra-se no arquivo login.test.js
     stages: [
    { duration: '5s', target: 3 },
    { duration: '15s', target: 3 },
    { duration: '5s', target: 0 }
  ]

8) Reaproveitamento de Resposta
- Encontra-se no arquivo login.test.js
    if (token) {
      const meRes = http.get(`${BASE_URL}/auth/me`, { headers: { Authorization: `Bearer ${token}` } });
      check(meRes, { 'me status 200': (r) => r.status === 200 });
    }

9) Uso de Token de Autenticação
- Encontra-se no arquivo login.test.js
      check(res, { 'register returns token': (r) => {
      try {
        const body = r.json();
        return !!body.token;

10) Data-Driven Testing
- Encontra-se no arquivo users.json
 [
  { "username": "alpha", "password": "Passw0rd!" },
  { "username": "bravo", "password": "Passw1rd!" },
  { "username": "charlie", "password": "Passw2rd!" }
 ]


11) Groups
- Encontra-se no arquivo login.test.js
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