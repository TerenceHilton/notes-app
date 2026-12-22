// Integration tests for the notes API. Needs a running MySQL (uses the same .env).
// Run: npm test
import 'dotenv/config';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';
import { initDb, pool } from '../src/db.js';

let server;
let base;

before(async () => {
  await initDb();
  server = createApp().listen(0);
  base = `http://localhost:${server.address().port}/api`;
});

after(async () => {
  server.close();
  await pool.end();
});

const json = (method, body) => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: body ? JSON.stringify(body) : undefined,
});

test('full CRUD flow', async () => {
  // Create
  let res = await fetch(`${base}/notes`, json('POST', { title: 'Test note', content: 'Hello' }));
  assert.equal(res.status, 201);
  const created = await res.json();
  assert.equal(created.title, 'Test note');

  // Read list
  res = await fetch(`${base}/notes`);
  assert.equal(res.status, 200);
  assert.ok((await res.json()).some((n) => n.id === created.id));

  // Read one
  res = await fetch(`${base}/notes/${created.id}`);
  assert.equal((await res.json()).content, 'Hello');

  // Update
  res = await fetch(`${base}/notes/${created.id}`, json('PUT', { title: 'Updated', content: 'World' }));
  assert.equal(res.status, 200);
  assert.equal((await res.json()).title, 'Updated');

  // Search
  res = await fetch(`${base}/notes?search=Updated`);
  assert.ok((await res.json()).some((n) => n.id === created.id));

  // Delete
  res = await fetch(`${base}/notes/${created.id}`, { method: 'DELETE' });
  assert.equal(res.status, 204);
  res = await fetch(`${base}/notes/${created.id}`);
  assert.equal(res.status, 404);
});

test('validation errors', async () => {
  const res = await fetch(`${base}/notes`, json('POST', { title: '  ', content: '' }));
  assert.equal(res.status, 400);
  const body = await res.json();
  assert.ok(body.details.title);
  assert.ok(body.details.content);
});

test('invalid id and missing note', async () => {
  assert.equal((await fetch(`${base}/notes/abc`)).status, 400);
  assert.equal((await fetch(`${base}/notes/99999999`)).status, 404);
  assert.equal((await fetch(`${base}/notes/99999999`, { method: 'DELETE' })).status, 404);
});
