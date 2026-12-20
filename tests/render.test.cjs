const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const context = { W: { SceneFx: {}, ScenePal: {} } };
vm.runInNewContext(fs.readFileSync(require.resolve('../src/scene.js'), 'utf8'), context);
const {renderRatio} = context.W.Scene;

test('standard displays retain HD resolution on all quality steps', () => {
  for (const [w,h] of [[1280,720],[720,1280],[390,844],[375,812],[320,568],[844,390]]) {
    for (const quality of [2,1.25,1]) {
      const rate = renderRatio(w,h,1,quality);
      assert.ok(Math.floor(Math.min(w,h)*rate) >= 720);
      assert.ok(Math.floor(Math.max(w,h)*rate) >= 1280);
    }
  }
});
test('large screens stay within the render buffer budget', () => {
  for (const [w,h] of [[3840,2160],[1920,1080],[1366,768]]) {
    const rate = renderRatio(w,h,3,2);
    assert.ok(Math.floor(w*rate)*Math.floor(h*rate) <= 2400000);
  }
});
