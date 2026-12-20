(function (T, W) {
  W.paperFigure = function () {
    const { sin, cos, PI } = Math;
    const g = new T.Group(), body = new T.Group();
    g.add(body);
    function paper(color, emissive) {
      return new T.MeshLambertMaterial({ color, emissive, side: T.DoubleSide, vertexColors: true });
    }
    const coat = paper(0x242121, 0x08070a), straw = paper(0xd3c09d, 0x0c0907);
    const ink = paper(0x100e0d, 0x030202), red = paper(0xf21614, 0x360302);
    function mesh(parent, geo, mat, x, y, z) {
      const m = new T.Mesh(geo, mat);
      parent.add(m);
      m.position.set(x, y, z);
      m.castShadow = true;
      return m;
    }

    // Each ring holds radius, height, pleat depth and paper brightness.
    function folded(parent, mat, rings, n, x, y, z, ripple = 0) {
      const xyz = [], colors = [], indices = [];
      rings.forEach(([radius, h, depth, light], j) => {
        for (let i = 0; i < n; i++) {
          const a = i * 2 * PI / n, ridge = i % 2 ? -1 : 1;
          const r = radius + ridge * depth * (1 + .26 * sin(5*a));
          const c = light * (1 + ridge * .13 + .055 * cos(7*a));
          xyz.push(r*sin(a), h + ripple*radius*sin(5*a + .4), r*cos(a));
          const warm = depth ? c * Math.max(0, -sin(a)) * (1 + .4 * ridge) : 0;
          colors.push(c + .28 * warm, c + .14 * warm, c + .045 * warm);
          if (j) {
            const k = j*n+i, l = j*n+(i+1)%n;
            indices.push(k-n, l-n, k, k, l-n, l);
          }
        }
      });
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
      geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
      geo.setIndex(indices);
      const facets = geo.toNonIndexed();
      facets.computeVertexNormals();
      return mesh(parent, facets, mat, x, y, z);
    }

    const torso = folded(body, coat, [
      [0,.037,0,.4],[.17,.037,.021,.7],[.173,.049,.021,1.15],
      [.126,.193,.014,1],[.093,.308,.006,.88],[.062,.351,.001,.65],[0,.355,0,.6]
    ], 16, 0, 0, 0, .068);
    torso.scale.setScalar(1.06);
    for (const side of [-1,1]) {
      const boot = folded(body, ink, [[0,0,0,1],[.032,.005,0,1],[.029,.064,0,1],[0,.071,0,1]], 10, side*.059, 0, .01);
      boot.scale.z = 1.55;
      const sleeve = folded(body, coat, [
        [0,-.209,0,.4],[.044,-.206,.003,.55],[.045,-.197,.003,1.3],
        [.037,-.055,.002,.96],[.026,-.012,0,.85],[0,0,0,1]
      ], 12, side*.066, .339, .008);
      sleeve.rotation.z = side*.34;
      sleeve.rotation.x = -.12;
    }
    const headY = .435;
    const head = folded(body, ink, [[0,-.065,0,1],[.065,-.043,0,1],[.074,.022,0,1],[0,.061,0,1]], 20, 0, headY, 0);
    const hatSize = .9, hatHeight = .71 * hatSize * .94;
    const hat = folded(head, straw, [
      [.098,-.135,.0006,.85],[.084,-.112,.0007,1],[.008,.126,.0004,1.1],[0,.139,0,1]
    ], 64, 0, .043 + .135 * hatHeight, 0);
    hat.scale.set(2.16 * hatSize, hatHeight, 2.16 * hatSize);
    const brim = folded(head, straw, [[0,.002,0,.53],[.135,.002,0,.75],[.135,.008,0,1.2],[0,.008,0,.85]], 64, 0, .036, 0);
    brim.scale.setScalar(1.57 * hatSize);
    for (let i = 0; i < 3; i++) {
      const wrap = folded(body, red, [[.065,-.014,0,.32],[.09,-.006,.002,.58],[.088,.009,.002,.82],[.066,.014,0,.45]], 24, 0, .354+i*.019, 0);
      wrap.rotation.z = i === 1 ? -.09 : .095;
    }

    const tail = new T.Group(), segs = [];
    body.add(tail);
    tail.position.y = .368;
    // Continuous ribbons replace the articulated strip. poseFigure accepts an empty chain.
    const steps = 36;
    function ribbon(length, width, lift, offset) {
      const geo = new T.PlaneGeometry(1, 1, 2, steps);
      const pos = geo.attributes.position, colors = [];
      pos.setUsage(T.DynamicDrawUsage);
      for (let i = 0; i < pos.count; i++) {
        const c = [.85,1.18,.55][i%3];
        colors.push(c,c,c);
      }
      geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
      geo.boundingSphere = new T.Sphere(new T.Vector3(-length/2,0,0), length*.75);
      mesh(tail, geo, red, 0, 0, 0);
      return function (t) {
        for (let i = 0; i <= steps; i++) {
          const s = i/steps, wave = 12*s - t + offset;
          const y = lift*s + .024*s*sin(wave) - .019*sin(PI*s);
          const z = .026 + .028*s*cos(.67*wave);
          const w = width*(1-.32*s)*(1-.96*Math.pow(s,9));
          for (let j = -1; j <= 1; j++) {
            const notch = j === 0 ? .076*Math.pow(s,8) : 0;
            pos.setXYZ(3*i+j+1, -.052-length*s+notch, y+j*w,
              z+w*(j*.56*sin(wave+.8)+(j === 0 ? .32 : 0)));
          }
        }
        pos.needsUpdate = true;
        geo.computeVertexNormals();
      };
    }
    const upper = ribbon(.55,.028,.027,1.3), lower = ribbon(.73,.039,-.118,0);
    function wind(time, azRadians, yaw) {
      tail.rotation.set(0, azRadians-yaw, 0, 'YXZ');
      tail.scale.setScalar(1);
      upper(time*3.8);
      lower(time*3.8);
    }
    wind(0,0,0);
    g.userData = { torso, hat, brim, body, head, tail, segs, headY, mats: [coat,straw,ink,red], wind };
    return g;
  };
})(window.THREE, window.W = window.W || {});
