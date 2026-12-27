import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';

// Never connect to a developer's database in this suite.
process.env.STORAGE = 'postgres';
process.env.DATABASE_URL = 'postgresql://localhost:1/unused';
const { pool } = await import('../src/db.js');
const { default: app } = await import('../src/app.js');
const request = globalThis.fetch;

test('HTTP error boundaries', async t => {
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(async () => {
    server.close();
    await pool.end();
  });
  const base = 'http://127.0.0.1:' + server.address().port;
  async function check(path, status, message, options) {
    const response = await request(base + path, options);
    assert.equal(response.status, status);
    assert.deepEqual(await response.json(), { message });
  }

  await t.test('invalid JSON', () => check('/api/expenses', 400, 'Invalid JSON', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{'
  }));
  await t.test('database details stay private', async t => {
    t.mock.method(pool, 'query', async () => { throw new Error('private database details'); });
    await check('/api/categories', 500, 'Internal server error');
  });
  for (const scenario of ['offline', 'timeout', 'non-200', 'bad JSON', 'missing rate']) {
    await t.test(scenario, async t => {
      const mock = t.mock.method(globalThis, 'fetch', async (url, {signal}) => {
        if (scenario === 'offline') throw new Error('private network details');
        if (scenario === 'timeout') {
          await once(signal, 'abort');
          throw signal.reason;
        }
        if (scenario === 'non-200') return new Response('', {status: 503});
        if (scenario === 'bad JSON') return new Response('{');
        return Response.json({ result: 'success', base_code: 'USD', rates: {} });
      });
      await check('/api/external/rate', 502, 'Exchange rate service unavailable');
      assert.equal(mock.mock.callCount(), 1);
      assert.ok(mock.mock.calls[0].arguments[1].signal instanceof AbortSignal);
      if (scenario === 'timeout') assert.equal(mock.mock.calls[0].arguments[1].signal.aborted, true);
    });
  }
});
