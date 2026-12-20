// Torn banks under a single exposed deck edge. Coordinates are local to the tile.
(function (T, W) {
  'use strict';
  // Depth along each lower edge, from left to right. Narrow valleys split
  // the long hanging leaves; flatter shoulders read as broken stacks.
  const cuts = [
    null,
    [.39, .55, .91, .78, .35, .43, .22, .62, .68, .47],
    [.34, .35, .57, .59, .87, .83, .46, .45, .29, .32],
    [.62, .79, .53, .28, .55, .86, .73, .36, .51, .25]
  ];
  W.earlySculpt = function (lv, d, s) {
    if (!lv || !d || lv.id === 'W01' || ![1, 2, 3].includes(lv.ch) ||
        !Number.isInteger(s) || s < 0 || s > 3) return null;
    const nx = [1, 0, -1, 0][s], nz = [0, 1, 0, -1][s];
    let seed = s + 1;
    for (const c of lv.id + '/' + d.id) seed = Math.imul(seed, 31) + c.charCodeAt(0);
    function random() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    const p = [], uv = [], color = [], indices = [];
    const mirror = random() < .5 ? -1 : 1;
    const lean = mirror * (.06 + random() * .14);
    const columns = 27, rows = 5;
    const profile = cuts[lv.ch];
    for (let layer = 0; layer < 3; layer++) {
      const phase = random() * 6;
      const start = p.length / 3;
      for (let i = 0; i <= columns; i++) {
        const u = i / columns;
        const along = mirror > 0 ? u : 1 - u;
        const sample = along * (profile.length - 1);
        const j = Math.min(profile.length - 2, Math.floor(sample));
        const cut = profile[j] + (profile[j + 1] - profile[j]) * (sample - j);
        const length = [.99, .62, .31][layer] * cut +
          .033 * Math.sin(i * .83 + phase) + .032 * (random() - .5);
        // Keep a crease coherent from the deck down to the frayed edge.
        const crease = Math.abs(Math.sin(u * 8 + phase)) + .25 * random();
        for (let row = 0; row <= rows; row++) {
          const t = row / rows;
          const fall = t * length;
          const lateral = (u - .5) * (1 - .57 * fall) + lean * fall;
          const inset = (2 - layer) * .014 + fall *
            (.16 + .14 * crease + .11 * Math.sin(t * 4 + phase));
          const radius = .5 - inset;
          p.push(nx * radius + nz * lateral, .5 - fall, nz * radius - nx * lateral);
          uv.push(u, fall * 2.7);
          const light = .40 + layer * .13 + .22 * t + .13 * crease +
            (row === rows ? .26 : 0) + .05 * random();
          color.push(light, light * .954, light * .87);
          if (i && row) {
            const k = start + i * (rows + 1) + row;
            indices.push(k - rows - 2, k - rows - 1, k, k - rows - 2, k, k - 1);
          }
        }
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setAttribute('color', new T.Float32BufferAttribute(color, 3));
    g.setIndex(indices);
    g.computeVertexNormals();
    return g;
  };
})(window.THREE, window.W);
