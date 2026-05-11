import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'https://dummyjson.com';
const USERNAME = __ENV.DUMMY_USER || 'emilys';
const PASSWORD = __ENV.DUMMY_PASSWORD || 'emilyspass';

export const options = {
  scenarios: {
    add_products_50_tps: {
      executor: 'constant-arrival-rate',
      rate: 50,
      timeUnit: '1s',
      duration: '1m',
      preAllocatedVUs: 80,
      maxVUs: 200,
      exec: 'createProduct',
      startTime: '0s',
      tags: { profile: '50_tps' },
    },
    add_products_100_tps: {
      executor: 'constant-arrival-rate',
      rate: 100,
      timeUnit: '1s',
      duration: '1m',
      preAllocatedVUs: 150,
      maxVUs: 300,
      exec: 'createProduct',
      startTime: '70s',
      tags: { profile: '100_tps' },
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.05'],
    http_req_duration: ['p(95)<3000'],
    'http_req_duration{profile:50_tps}': ['p(95)<2500'],
    'http_req_duration{profile:100_tps}': ['p(95)<3000'],
    checks: ['rate>0.95'],
  },
};

export function setup() {
  const loginPayload = JSON.stringify({
    username: USERNAME,
    password: PASSWORD,
  });

  const loginResponse = http.post(`${BASE_URL}/auth/login`, loginPayload, {
    headers: { 'Content-Type': 'application/json' },
    tags: { name: 'POST /auth/login' },
  });

  check(loginResponse, {
    'login status 200': (res) => res.status === 200,
    'login token returned': (res) => !!res.json('token'),
  });

  if (loginResponse.status !== 200) {
    throw new Error(`No se pudo obtener JWT. Status: ${loginResponse.status}. Body: ${loginResponse.body}`);
  }

  return { token: loginResponse.json('token') };
}

export function createProduct(data) {
  const uniqueTitle = `qa-agent-product-${__ITER}-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
  const payload = JSON.stringify({
    title: uniqueTitle,
    price: 1.23,
  });

  const response = http.post(`${BASE_URL}/products/add`, payload, {
    headers: {
      Authorization: `Bearer ${data.token}`,
      'Content-Type': 'application/json',
    },
    tags: { name: 'POST /products/add' },
  });

  check(response, {
    'product status 200 or 201': (res) => [200, 201].includes(res.status),
    'product title echoed': (res) => {
      const body = res.json();
      return body && body.title === uniqueTitle;
    },
    'product id returned': (res) => {
      const body = res.json();
      return body && Number(body.id) > 0;
    },
  });

  sleep(0.1);
}
