const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { test } = require('node:test');
const source = fs.readFileSync(require.resolve('../sw.js'), 'utf8');
const scope = 'https://app.example.invalid/askew/';

function worker({ fetch, cache, keys = [], addAll = async () => {}, put = async () => {} } = {}) {
  const handlers = {}, deleted = [], entries = [], opened = [];
  let claimed = false, activated = false;
  vm.runInNewContext(source, {
    URL, Response, AbortController, setTimeout, clearTimeout, fetch,
    caches: {
      keys: async () => keys,
      delete: async key => { deleted.push(key); },
      open: async name => {
        opened.push(name);
        return { addAll, match: async key => { entries.push(key); return cache; }, put };
      },
    },
    self: {
      registration: { scope },
      addEventListener: (type, cb) => { handlers[type] = cb; },
      skipWaiting: () => { activated = true; },
      clients: { claim: () => { claimed = true; } },
    },
  });
  return {
    entries, deleted, opened, get claimed() { return claimed; }, get activated() { return activated; },
    lifecycle(type) {
      let pending;
      handlers[type]({ waitUntil: p => { pending = p; } });
      return pending;
    },
    respond(url, init) {
      let response;
      handlers.fetch({ request: new Request(url, init), respondWith: p => { response = p; } });
      return response;
    },
  };
}

test('failed shell install does not replace the previous worker', async () => {
  const w = worker({ addAll: async () => { throw Error('missing asset'); } });
  await assert.rejects(w.lifecycle('install'), /missing asset/);
  assert.equal(w.activated, false);
});

test('activation leaves caches from other applications alone', async () => {
  const keys = ['other-app', 'askew-extras', 'askew-v0'];
  const w = worker({ keys });
  await w.lifecycle('install');
  assert.match(w.opened[0], /^askew-v\d+$/);
  keys.push(w.opened[0]);
  await w.lifecycle('activate');
  assert.deepEqual(w.deleted, ['askew-v0']);
  assert.ok(w.claimed);
});

test('shell URL ignores its query and fragment only for the cache', async () => {
  const w = worker({
    fetch: async req => { assert.equal(req.url, scope + 'index.html?d=123#round'); return new Response('', { status: 503 }); },
    cache: new Response('cached shell'),
  });
  assert.equal(await (await w.respond(scope + 'index.html?d=123#round')).text(), 'cached shell');
  assert.deepEqual(w.entries, [scope + 'index.html']);
});

test('network and cache loss produce a valid 503 response', async () => {
  const w = worker({ fetch: async () => { throw Error('offline'); } });
  assert.equal((await w.respond(scope + 'index.html')).status, 503);
});

test('fresh response works when writing to cache fails', async () => {
  const w = worker({
    fetch: async () => new Response('fresh shell'),
    put: async () => { throw Error('quota'); },
  });
  assert.equal(await (await w.respond(scope)).text(), 'fresh shell');
});

test('worker does not intercept requests outside the game shell', () => {
  const w = worker();
  for (const [url, options] of [
    [scope + 'unknown.js'], [scope + '../another-project/'],
    [scope + 'index.html', { method: 'POST' }],
    [scope + 'index.html', { headers: { range: 'bytes=0-9' } }],
    ['https://outside.example.invalid/index.html'],
  ]) assert.equal(w.respond(url, options), undefined);
});
