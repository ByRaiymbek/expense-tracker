import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';

process.env.STORAGE = 'postgres';
process.env.DATABASE_URL = 'postgresql://localhost:1/unused';
const { pool } = await import('../src/db.js');
const { default: app } = await import('../src/app.js');

test('expense and category REST integration', async t => {
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(async () => { server.close(); await pool.end(); });
  const base = `http://127.0.0.1:${server.address().port}`;
  const expense = { id: 19, title: 'Lunch', amount: '12.50', date: '2026-12-27', category_id: 4, category_name: 'Food' };
  const category = { id: 4, name: 'Food' };
  const calls = [];
  t.mock.method(pool, 'query', async (sql, params = []) => {
    calls.push({ sql, params });
    if (sql.includes('COUNT(*)')) return { rows: [{ total: 101 }] };
    if (sql.includes('ORDER BY e.date')) return { rows: [expense] };
    if (sql.includes('INSERT INTO expenses')) return { rows: [{ id: 19 }] };
    if (sql.includes('LEFT JOIN') && sql.includes('WHERE e.id')) return { rows: [expense] };
    if (sql.includes('UPDATE expenses')) return { rowCount: 1 };
    if (sql.includes('DELETE FROM expenses')) return { rowCount: 1 };
    if (sql.includes('INSERT INTO categories')) return { rows: [category] };
    if (sql.includes('UPDATE categories')) return { rows: [category] };
    if (sql.includes('SELECT id, name FROM categories ORDER BY')) return { rows: [category] };
    return { rows: [] };
  });
  const req = (path, method = 'GET', body) => fetch(base + path, {
    method, ...(body ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}),
  });

  await t.test('list preserves pagination contract', async () => {
    const res = await req('/api/expenses?page=2&limit=100');
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { data: [expense], total: 101, page: 2, limit: 100 });
  });
  await t.test('expense create and update pass categoryId to model', async () => {
    assert.equal((await req('/api/expenses', 'POST', { title: 'Lunch', amount: 12.5, date: '2026-12-27', categoryId: 4 })).status, 201);
    assert.equal((await req('/api/expenses/19', 'PUT', { title: 'Lunch', amount: 12.5, date: '2026-12-27', categoryId: 4 })).status, 200);
    const writes = calls.filter(c => c.sql.includes('INSERT INTO expenses') || c.sql.includes('UPDATE expenses'));
    assert.equal(writes[0].params[3], 4);
    assert.equal(writes[1].params[3], 4);
  });
  await t.test('category create and update accept only name', async () => {
    assert.equal((await req('/api/categories', 'POST', { name: 'Food' })).status, 201);
    assert.equal((await req('/api/categories/4', 'PUT', { name: 'Food' })).status, 200);
    assert.equal((await req('/api/categories')).status, 200);
  });
  await t.test('API validation and database failures are not reported as success', async t => {
    assert.equal((await req('/api/expenses', 'POST', { title: 'No category', amount: 1, categoryId: '4' })).status, 400);
    t.mock.method(pool, 'query', async () => { throw new Error('private database details'); });
    const failed = await req('/api/categories', 'POST', { name: 'Failure' });
    assert.equal(failed.status, 500);
    assert.deepEqual(await failed.json(), { message: 'Internal server error' });
  });
  await t.test('delete returns no content after successful removal', async () => {
    const res = await req('/api/expenses/19', 'DELETE');
    assert.equal(res.status, 204);
  });
});
