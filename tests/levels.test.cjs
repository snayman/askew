const assert = require('node:assert/strict');
const { test } = require('node:test');
const W = require('../src/world.js');
const levels = require('../src/levels.js');

test('every campaign level is reachable from its starting state', () => {
  assert.ok(levels.length > 0);
  assert.equal(new Set(levels.map(level => level.id)).size, levels.length);
  for (const level of levels) {
    assert.ok(W.solve(level, 60, W.initial(level)), level.id);
  }
});
