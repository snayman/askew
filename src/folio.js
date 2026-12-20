(function(T,W){
  // Fixed neighbours share exact positions and world-space paper grain. Moving
  // structures, gates and fragile tiles retain an independent silhouette.
  const sides=[[1,0],[0,1],[-1,0],[0,-1]];
  const solid=d=>!d.slider && !['gate','phase','crumble'].includes(d.kind);
  W.openSides=(d,lv)=>sides.map(([x,z])=>!solid(d)||!lv.tiles.some(q=>
    solid(q)&&q.pos[1]===d.pos[1]&&q.pos[0]===d.pos[0]+x&&q.pos[2]===d.pos[2]+z));

  // Width, vertical cut, lateral drift and alternating strata per chapter.
  const styles=[
    null,[.18,1.52,.17,.12],[.36,1.04,0,.03],[.2,1.19,.095,.2],
    [.09,1.36,-.09,.075],[.26,1.1,0,.03],[.13,1.28,.14,.08],[.04,1.48,0,.08]
  ];
  // The cut edge can hang freely wherever no lower deck shares its projection.
  W.islandDrop = function(lv, tile) {
    for (const other of lv.tiles) {
      const dy = tile.pos[1] - other.pos[1];
      if (dy <= 0) continue;
      const dx = Math.abs(tile.pos[0] - other.pos[0]);
      const dz = Math.abs(tile.pos[2] - other.pos[2]);
      if (Math.abs(dx - dz) <= 2 && dy >= Math.max(dx, dz) - 1) return 1;
    }
    if (tile.kind === 'goal') return 2.45;
    if (tile.kind === 'start') return 1.95;
    return 1.16 + .14 * Math.abs(tile.pos[0] + tile.pos[2]) % .63;
  };
  W.shapeIslandFace = function(part, lv, tile, side) {
    const drop = W.islandDrop(lv, tile);
    if (tile.kind === 'start' && drop > 1 && side === 0) {
      const points = part.attributes.position;
      for (let i = 0; i < points.count; i++) {
        const y = points.getY(i), z = points.getZ(i);
        const bend = Math.max(0, .35 - y) ** 2 * Math.max(0, z + .48);
        points.setXYZ(i, points.getX(i) + .68 * bend, y - .36 * bend, z + .22 * bend);
      }
      part.computeVertexNormals();
    }
    return part.scale(1, drop, 1).translate(0, .5 * (1 - drop), 0);
  };
  W.folio=function(d,lv,deckOnly=false){
    const ch=lv.ch||1,open=W.openSides(d,lv);
    let seed=17;
    for(const c of lv.id+d.id)seed=Math.imul(seed,31)+c.charCodeAt(0);
    const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const [foot,depth,drift,tear]=styles[ch];
    const n=deckOnly?18:ch===1?10:6;
    const p=[],uv=[],col=[],idx=[];
    const vertex=(x,y,z,u,v,c)=>{
      p.push(x,y,z);uv.push(u,v);col.push(c,c*.973,c*.92);
      return p.length/3-1;
    };
    const top=(x,z,c)=>vertex(x,.5,z,(x+d.pos[0])*.65,(z+d.pos[2])*.65,c);
    const center=top(0,0,.97);
    const rings=deckOnly?[[0,.5,1],[.06,.49,.5]]:
      [[0,.5,.98],[.055,.5,1.06],[.16,.486,.72],[.18,.44,.28],
       [.2,.483,.98],[.39,.455,.66],[.42,.395,.22],[.45,.44,.88],
       [.67,.38,.54],[.71,.32,.27],[.73,.35,.75],[1,foot,.43]];
    const base=solid(d)&&!lv.tiles.some(q=>q.pos[0]===d.pos[0]&&q.pos[2]===d.pos[2]&&q.pos[1]<d.pos[1]);
    // Keep deeper folds away from the sight lines of lower platforms.
    const crowded=lv.tiles.some(q=>{
      const dx=Math.abs(q.pos[0]-d.pos[0]), dz=Math.abs(q.pos[2]-d.pos[2]);
      const dy=d.pos[1]-q.pos[1];
      return dy>0 && Math.abs(dx-dz)<=1 && dy>=Math.max(dx,dz) && dy<=Math.max(dx,dz)+2;
    });
    const long=base&&!crowded;
    const height=long?depth*(.71+.27*rand()):.79;
    for(let s=0;s<4;s++){
      const [x,z]=sides[s],outside=open[s];
      let last,prev;
      for(let i=0;i<=n;i++){
        const a=i/n-.5;
        const lip=outside&&i&&i<n?.5-rand()*.009:.5;
        const pt=top(x*lip-z*a,z*lip+x*a,outside&&i&&i<n?.89+.1*rand():.97);
        if(i)idx.push(center,pt,last);
        last=pt;
        if(!outside)continue;
        const corner=i===0||i===n;
        const cut=corner?0:tear*(rand()-.5)*2;
        const row=rings.map(([t,r,c],j)=>{
          // Adjacent exposed walls must meet along the same vertical section,
          // even when one tile has a longer free-hanging silhouette.
          const joined=corner && !open[(s+(i?1:3))%4];
          const fall=t*(joined?.79:height+cut*t), offset=joined?0:drift*fall*fall;
          const b=j===0?lip:r*(d.slider?1:1-.63*Math.min(1,t*3))-(corner?0:rand()*.028*t);
          const tangent=joined || j===0 ? .5 : b;
          return vertex(x*b-z*a*2*tangent+offset,.5-fall,z*b+x*a*2*tangent-offset*.4,
            a+.5,fall,c*(.85+.22*rand()));
        });
        if(i)for(let k=1;k<row.length;k++)idx.push(prev[k-1],row[k-1],row[k],prev[k-1],row[k],prev[k]);
        prev=row;
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('color',new T.Float32BufferAttribute(col,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(idx);g.computeVertexNormals();return g;
  };
})(window.THREE,window.W);
