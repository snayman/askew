(function (T, W) {
  const size = 1024, mask = size - 1;
  let paper, relief;

  function surface() {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    return canvas.getContext('2d');
  }

  function generate() {
    const field = new Float32Array(size * size);
    let seed = 1973;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;

    // Wrap every brush footprint, including the corners of the sheet.
    function dab(x, y, radius, strength) {
      const inv = 1 / (radius * radius);
      for (let j = Math.ceil(y - radius); j <= y + radius; j++) {
        const row = (j & mask) * size, dy = j - y;
        for (let i = Math.ceil(x - radius); i <= x + radius; i++) {
          const dx = i - x, w = 1 - (dx * dx + dy * dy) * inv;
          if (w > 0) field[row + (i & mask)] += strength * w * w;
        }
      }
    }

    for (let i = 0; i < 1800; i++) {
      dab(random()*size, random()*size, 5 + random()*34, (random() - .5)*12);
    }

    function strands(count, length, width) {
      for (let i = 0; i < count; i++) {
        let x = random()*size, y = random()*size, angle = random()*Math.PI*2;
        const steps = Math.ceil(length * (.3 + random()));
        const bend = (random() - .5) * 1.8 / steps;
        const radius = .85 + random()*width;
        const height = (random() < .58 ? 1 : -1) * (8 + random()*15) / radius;
        for (let j = 0; j < steps; j++) {
          const t = j / steps, taper = 4*t*(1-t);
          dab(x, y, radius*(.65 + .35*taper), height*taper);
          angle += bend + (random() - .5)*.09;
          x += Math.cos(angle);
          y += Math.sin(angle);
        }
      }
    }
    strands(20000, 13, .65);
    strands(3200, 49, 1.15);
    strands(430, 135, 2.4);

    paper = surface();
    relief = surface();
    const color = paper.createImageData(size, size);
    const bump = relief.createImageData(size, size);
    const rgb = color.data, gray = bump.data;
    let sum = 0;
    for (let i = 0; i < field.length; i++) {
      field[i] += (random() - .5)*9;
      sum += field[i];
    }
    const mean = sum / field.length;
    for (let i = 0, k = 0; i < field.length; i++, k += 4) {
      const h = (field[i] - mean)*2.1;
      rgb[k] = 235 + h;
      rgb[k+1] = 229 + h;
      rgb[k+2] = 220 + h;
      gray[k] = gray[k+1] = gray[k+2] = 128 + h*4;
      rgb[k+3] = gray[k+3] = 255;
    }
    paper.putImageData(color, 0, 0);
    relief.putImageData(bump, 0, 0);
  }

  function texture(ctx) {
    const tex = new T.CanvasTexture(ctx.canvas);
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.anisotropy = 4;
    return tex;
  }

  W.fibres = function () {
    if (!paper) generate();
    return { map: texture(paper), bumpMap: texture(relief) };
  };
})(window.THREE, window.W = window.W || {});
