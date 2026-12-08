import test from 'node:test';
import assert from 'node:assert/strict';

const baseUrl = 'http://127.0.0.1:5000';

test('health endpoint returns ok', async () => {
  const response = await fetch(`${baseUrl}/api/health`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: 'ok' });
});

test('login rejects invalid credentials', async () => {
  const response = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@libraryhub.vn', password: 'wrong-password' })
  });
  assert.equal(response.status, 401);
  const body = await response.json();
  assert.match(body.message, /không đúng|đăng nhập/i);
});

test('login returns JWT for demo admin', async () => {
  const response = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@libraryhub.vn', password: '123456' })
  });
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.ok(body.token);
  assert.equal(body.user.role, 'ADMIN');
});

test('admin API rejects unauthenticated requests', async () => {
  const response = await fetch(`${baseUrl}/api/books`, { method: 'POST', body: new FormData() });
  assert.equal(response.status, 401);
});
