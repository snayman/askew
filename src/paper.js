// Handmade paper for W01. All folds are world-space meshes; the walk plane stays flat.
(function (T, W) {
  function random(seed) { return () => (seed = seed * 16807 % 2147483647) / 2147483647; }
  function sheet(d) {
    const r=random(d.id.charCodeAt(0)*3457),p=[],uv=[],col=[],idx=[];
    const vertex=(x,y,z,c)=>{p.push(x,y,z);uv.push(x+.5,z+.5);col.push(c,c*.95,c*.87);};
    vertex(0,.5,0,.91);
    for(const [x,z] of [[1,0],[0,1],[-1,0],[0,-1]]) {
      for(let i=0;i<32;i++){
        const a=i/32-.5, b=.49+(r()-.5)*.021, k=p.length/3;
        vertex(.93*(x*b-z*a),.501,.93*(z*b+x*a),.77+r()*.15);
        vertex(x*b-z*a,.493+r()*.008,z*b+x*a,1.04);
        vertex(x*b-z*a,.43+r()*.025,z*b+x*a,.49);
        const j=i===31 && z===-1?1:k+3;
        idx.push(0,j,k,k,j,j+1,k,j+1,k+1,k+1,j+1,j+2,k+1,j+2,k+2);
      }
    }
    return geometry(p,uv,col,idx);
  }
  function geometry(p,uv,col,idx){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('color',new T.Float32BufferAttribute(col,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(idx);g.computeVertexNormals();return g;
  }

  // Each cross section gives two banks of the torn sheet as x,z,drop from the deck.
  // The cut paths live in world coordinates, so the two islands keep their silhouettes
  // when the camera travels past the corners.
  const goalIsland = [
    [[4,-.92,0,3,-.93,0],[3.92,-.75,.58,3.04,-.85,.3],[3.85,-.83,1.3,3.24,-.78,.74],[4.12,-1.06,2.1,3.48,-1.05,1.56],[4.05,-1.38,2.76,3.83,-1.24,2.58],[4.42,-1.32,3.21,4.35,-1.29,3.18]],
    [[3.01,-1.96,0,2.06,-1.96,0],[3.1,-1.83,.77,2.29,-1.84,.5],[3.44,-1.61,1.2,2.55,-1.98,1.04],[3.47,-1.83,1.56,2.88,-1.85,1.71],[3.81,-1.64,2.32,3.34,-1.47,2],[3.67,-1.68,2.74,3.61,-1.6,2.54]],
    [[2,-1.99,0,2,-.08,0],[2.12,-1.95,.49,2.09,-.24,.34],[2.2,-1.87,.98,2.14,-.59,.66],[2.03,-1.88,1.6,2.39,-1.25,1.1],[2.47,-1.95,2.06,2.36,-1.84,1.84]],
    [[3.04,-1.9,.05,2.12,-1.99,.04],[3.28,-1.96,.79,2.55,-2.05,.51],[3.4,-1.91,1.15,3.05,-1.8,.88],[3.65,-1.86,1.4,3.55,-1.78,1.26]],
    [[4,0,0,4,-1,0],[3.86,-.02,.66,4,-.9,.9],[3.7,-.26,1.15,3.78,-.92,1.68],[4.03,-.57,1.62,4.18,-.71,2.18]],
    [[2,0,0,4,0,0],[2.38,-.09,.77,3.93,-.18,.39],[2.39,-.27,1.12,3.55,-.12,1.24],[3,-.29,2.16,3.34,-.56,1.78],[3.24,-.31,2.67,3.3,-.37,2.63]]
  ];
  const startIsland = [
    // The front splits around a deep cleft. Leave the far bank broad.
    [[1,.08,0,-.96,.06,0],[.95,.05,.67,-.93,.11,.93],[.91,.13,1.31,-.8,.18,1.34],[.65,.21,1.8,-.4,.15,1.63],[.42,.09,2.13,.12,.19,1.94]],
    [[-.93,.03,0,-.94,.97,0],[-.91,.04,.64,-.97,.94,.87],[-.73,.11,1.31,-.97,.82,1.54],[-.89,.34,1.9,-1.03,.86,2.16],[-.76,.49,2.34,-.87,.67,2.77]],
    [[.21,-.02,0,-1,0,0],[.08,.04,.59,-.95,-.03,.82],[-.24,-.11,1.12,-.9,-.08,1.6],[-.38,-.16,1.84,-.63,-.07,2.12],[-.09,-.21,2.52,-.4,-.14,2.32],[.55,-.37,2.95,.12,-.29,2.99],[1.27,-.32,3.04,1.05,-.36,3.2]],
    [[-.98,.99,0,.98,.98,0],[-.91,.79,.78,.96,.8,.39],[-.8,.89,1.61,.62,.75,1.27],[-.5,.62,2.3,.16,.71,1.81],[.01,.26,2.38,.04,.3,2.25]],
    [[1,.97,0,1,.04,0],[.92,.88,.62,.91,.16,.25],[.64,.77,1.22,.91,.28,1.03],[.52,.63,1.79,.61,.53,1.46]]
  ];
  function sculpture(which){
    const p=[],uv=[],col=[],idx=[],wind=[],r=random(8041);
    function vertex(x,y,z,u,v,c,w){
      p.push(x,y,z);uv.push(u,v);col.push(c,c*.954,c*.87);
      wind.push(x+.082*w,y+.032*w,z-.05*w);
    }
    function join(k,n){ idx.push(k-n-1,k-n,k,k,k-1,k-n-1); }
    function panel(path,y,j){
      const n=18, steps=(path.length-1)*6;
      const ridge=Array.from({length:n+1},()=>r()-.5);
      const sample=(t,k)=>{
        const f=t*(path.length-1), a=Math.min(path.length-2,Math.floor(f));
        return path[a][k]+(path[a+1][k]-path[a][k])*(f-a);
      };
      // Each facing has three separate skins. The cut varies across the width,
      // with torn fibres catching light along its edge.
      for(let layer=0;layer<3;layer++){
        const count=[steps,10,6][layer], phase=j*2+y*1.4+layer;
        const cuts=ridge.map((v,b)=>layer===0?1-.036*r():
          [.99,.62,.34][layer]+.14*Math.sin(b*.27+phase)+.055*Math.cos(b*.72+phase)+v*.132);
        for(let i=0;i<=count;i++){
          const f=i/count;
          for(let b=0;b<=n;b++){
            const t=f*cuts[b],edge=b===0||b===n;
            const x=sample(t,0),z=sample(t,1),h=sample(t,2);
            const dx=sample(t,3)-x,dz=sample(t,4)-z,dh=sample(t,5)-h;
            const width=Math.max(.08,Math.hypot(dx,dz));
            const u=b/n+(edge?.1:.026)*(r()-.5)*Math.min(t*5,1);
            const relief=(.088*ridge[b]+.04*(r()-.5)+.019*Math.sin(i*.62+b))*Math.min(1,width*3)
              +layer*(.038+.072*f)*Math.min(1,t*12);
            const cut=(edge?.13:.037)*(r()-.5)*Math.min(1,t*7);
            const light=(.3+.7*f+.44*ridge[b]+(edge?.26:0)+(i===count?.4:0))*(layer===0?.97:1.26);
            vertex(x+dx*u-relief*dz/width,y-h-dh*u-cut,z+dz*u+relief*dx/width,
              u*.85,t*2.7,light,t*t);
            if(i&&b)join(p.length/3-1,n+1);
          }
        }
      }
    }
    // A lip, torn middle edge and recessed backing around the complete deck.
    function strata(outline,depths,y){
      const count=outline.length;
      function at(i){return outline[(i+count)%count];}
      for(let j=0;j<3;j++){
        const rows=4;
        for(let i=0;i<=count*32;i++){
          const a=Math.floor(i/32),u=i/32-a;
          const h=depths[a%count]*(1-u)+depths[(a+1)%count]*u;
          const split=Math.abs(Math.sin(i*.142+j))*Math.abs(Math.cos(i*.066));
          const depth=[.21,.57,1.04][j]*h+(.035+.12*j)*split+.11*(r()-.5);
          const ridge=(r()-.5)*.045;
          for(let k=0;k<=rows;k++){
            const t=k/rows, inset=[.009,.053,.135][j]+ridge+t*(.015+.044*j);
            function corner(q,axis){return at(q)[axis]+(axis?1:-1)*inset*(at(q+1)[1-axis]-at(q-1)[1-axis]);}
            const x=corner(a,0)*(1-u)+corner(a+1,0)*u;
            const z=corner(a,1)*(1-u)+corner(a+1,1)*u;
            const value=[1.28,1.04,.59][j]*(.21+.68*t+.12*r())+(k===rows?.34:0);
            vertex(x,y-.023-depth*t,z,i/32,depth*t,value,.03*t);
            if(i&&k)join(p.length/3-1,rows+1);
          }
        }
      }
    }
    if(which!=='start'){
      goalIsland.forEach((v,i)=>panel(v,2,i));
      strata([[2,-2],[3,-2],[3,-1],[4,-1],[4,0],[3,0],[2,0],[2,-1]],
        [.55,1.1,.68,.94,.46,.54,.32,.61],2);
    }
    if(which!=='goal'){
      startIsland.forEach((v,i)=>panel(v,1,i));
      strata([[-1,0],[0,0],[1,0],[1,1],[0,1],[-1,1]],[1.2,.72,.36,.41,.69,1.1],1);
    }
    const g=geometry(p,uv,col,idx);
    g.morphAttributes.position=[new T.Float32BufferAttribute(wind,3)];
    return g;
  }
  function flakes(cam) {
    const group=new T.Group(),r=random(98);
    const m=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,opacity:.85,depthWrite:false});
    for(let i=0;i<7;i++){
      const g=new T.BufferGeometry(),p=[],colors=[],ix=[];
      for(let j=0;j<=12;j++){
        const u=j/12;
        for(let a=0;a<2;a++){
          const v=.48+.45*r();
          p.push(u*2-1,Math.sin(u*4+i)*.26+(a?1:-1)*Math.sin(u*3.14)*(.11+r()*.14),a*.11);
          colors.push(v,v*.94,v*.83);
        }
        if(j){const k=j*2;ix.push(k-2,k-1,k,k,k-1,k+1);}
      }
      g.setAttribute('position',new T.Float32BufferAttribute(p,3));
      g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(ix);
      group.add(new T.Mesh(g,m));
    }
    cam.add(group);
    return {group,tick(time){
      const w=cam.right-cam.left,h=cam.top-cam.bottom;
      group.children.forEach((f,i)=>{
        const t=time*(.18+i*.013);
        f.position.set((i%2?1:-1)*(.33+.11*Math.cos(i*8+t))*w, (.21-i*.112+.038*Math.sin(i+t))*h,-90);
        f.rotation.set(.85*Math.sin(i+t*2),0,.38+.44*Math.sin(t+i));
        f.scale.setScalar(Math.min(w,h)*(.014+.007*(i%3)));
      });
    },dispose(){group.children.forEach(f=>f.geometry.dispose());m.dispose();}};
  }
  W.Paper={sheet,flakes,sculpture};
})(window.THREE,window.W);
