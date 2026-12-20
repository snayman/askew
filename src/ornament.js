// Low relief. Face coordinates are right, up, outward; the tile closes the back.
(function (T, W) {
  'use strict';
  W.ornament = function (lv, d, side) {
    const ch = lv && lv.ch;
    if (![2,3,4,5,6,7].includes(ch) || !Number.isInteger(side) || side < 0 || side > 3) return null;
    const nx = [1,0,-1,0][side], nz = [0,1,0,-1][side];
    const pos = [], colors = [], tau = 2 * Math.PI;
    let seed = side;
    for (const c of String(d && d.id)) seed = (seed * 31 + c.charCodeAt(0)) >>> 0;
    const tilt = seed % 2 ? 1 : -1;
    const brass = [.78,.44,.14], gold = [.98,.65,.19], moon = [.59,.72,.96], silver = [.81,.88,.95];
    function tri(a,b,c,rgb,k) {
      for (const [u,y,h] of [a,b,c]) {
        pos.push(nx*(.5+h)+nz*u, y, nz*(.5+h)-nx*u);
        colors.push(rgb[0]*k,rgb[1]*k,rgb[2]*k);
      }
    }
    const base = ([x,y]) => [x,y,0];
    function wall(a,b,color) {
      tri(base(a),base(b),b,color,.44);
      tri(base(a),b,a,color,.54);
    }
    // Counterclockwise rim with a raised, off-centre fold.
    function relief(points,x,y,h,color) {
      const rim = points.map(([u,v]) => [u,v,h*.54]);
      rim.forEach((a,i) => {
        const b = rim[(i+1)%rim.length];
        wall(a,b,color);
        tri(a,b,[x,y,h],color,.83+.17*Math.sin(i*1.7+.6));
      });
    }
    function gem(x,y,w,r,color,h=.048) {
      relief([[x+w,y],[x,y+r],[x-w,y],[x,y-r]],x-w*.24,y+r*.17,h,color);
    }
    function band(n,inner,outer,color,h,span=tau,phase=0) {
      function pair(i) {
        const a = phase+span*i/n;
        const point = r => [r*Math.cos(a),r*Math.sin(a)-.09,h];
        return [point(inner),point(typeof outer === 'function' ? outer(i) : outer)];
      }
      let [a,b] = pair(0);
      if (span < tau) wall(a,b,color);
      for (let i=1;i<=n;i++) {
        const [c,e] = pair(i);
        wall(b,e,color); wall(c,a,color);
        tri(a,b,e,color,.91); tri(a,e,c,color,.76);
        a=c; b=e;
      }
      if (span < tau) wall(b,a,color);
    }
    switch (ch) {
      case 2:
        band(28,.118,i => i%4 < 2 ? .302 : .222,brass,.036,tau,tilt*.12);
        gem(0,-.09,.076,.076,gold);
        break;
      case 3:
        for (let i=0;i<3;i++) {
          const y=.097-i*.188, x=tilt*(i===1 ? .042 : -.026);
          const w=[.31,.353,.257][i];
          const chips=[[-w,-.02],[-w+.082,-.071],[.08,-.064],[w-.05,-.08],
            [w,.017],[w-.091,.072],[-.045,.055],[-.14,.024],[-.18,.076],[-w+.027,.061]];
          relief(chips.map(([u,v]) => [u+x,v+y]),x-.135,y-.017,.047,[[.86,.51,.19],[.62,.29,.094],[.78,.41,.13]][i]);
        }
        break;
      case 4:
        band(15,.253,.303,moon,.031,Math.PI);
        band(10,.177,.196,silver,.022,Math.PI);
        for (const x of [-.278,.278]) gem(x,-.245,.029,.155,moon);
        gem(0,-.11,.063,.133,silver);
        break;
      case 5:
        for (let i=-1;i<=1;i++) {
          const x=i*.194, top=.132+Math.abs(i)*.07, y=i ? -.129+i*tilt*.034 : -.275;
          gem(x,(top+y+.1)/2,.012,(top-y-.1)/2,brass,.026);
          gem(x,y,.067,.129,gold);
          gem(x,top,.033,.033,gold,.036);
        }
        break;
      case 6: {
        band(17,.249,.294,brass,.022);
        band(10,.123,.143,gold,.019);
        const point = (r,w) => [tilt*.6*r+.8*w,-.09+.8*r-tilt*.6*w];
        relief([point(0,.042),point(.31,0),point(0,-.042),point(-.31,0)],0,-.09,.049,gold);
        gem(-.202,.111,.038,.038,silver);
        break;
      }
      case 7:
        for (let i=-2;i<=2;i++) {
          const x=i*.135, y=-.083-Math.abs(i)*.052, r=.317-Math.abs(i)*.072+i*tilt*.01;
          relief([[x+.061,y],[x+i*.034,y+r],[x-.061,y],[x-i*.021,y-r]],
            x-.019,y+.025,.049,i%2 ? moon : silver);
        }
    }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geometry.computeVertexNormals();
    return geometry;
  };
})(window.THREE, window.W);
