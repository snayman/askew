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
          const fall=t*(height+cut*t), offset=drift*fall*fall;
          const b=j===0?lip:r-(corner?0:rand()*.028*t);
          const tangent=corner&&!open[(s+(i?1:3))%4]?.5:b;
          return vertex(x*b-z*a*2*tangent+offset,.5-fall,z*b+x*a*2*tangent-offset*.4,
            a+.5,fall,c*(.85+.22*rand()));
        });
        if(i)for(let k=1;k<row.length;k++)idx.push(prev[k-1],row[k-1],row[k],prev[k-1],row[k],prev[k]);
        prev=row;
      }
      if(!outside||deckOnly||!base)continue;
      // Pleated paper, brass teeth, shale, petals, fluting, crescents and prisms.
      const count=[0,5,6,4,3,5,3,4][ch], steps=ch===1?10:5;
      const tint=[null,[1,.92,.79],[.81,.59,.31],[.92,.49,.32],[.68,.78,1],
        [1,.75,.36],[.97,.45,.43],[.75,.91,1]][ch];
      for(let j=0;j<count;j++){
        const u=(j+.5)/count-.5, start=ch===1?.12:.39;
        const length=long?height*(.84+.48*rand()):.89;
        const curl=(rand()-.5)*.37;
        const split=rand()*.16;
        for(let l=0;l<=steps;l++){
          const t=l/steps, arc=Math.sin(t*Math.PI);
          const width=[0,1-.93*t,.68,1-t*t,Math.sin(.5+2.64*t),.75-.32*t,1-t,1-t*t][ch];
          for(let k=-1;k<=1;k++){
            const rib=k===0, rough=ch===1||ch===3?rand()*.033:0;
            const fall=start+(length-start)*t-(rib?0:split*t*t);
            const a=u*(1-.38*t)+k*width*.49/count+(ch===6?.21*arc:curl*t*t);
            const r=.481-.19*t*t+arc*(rib?.048:-.035)+rough;
            const v=vertex(x*r-z*a,.5-fall,z*r+x*a,a+.5,fall,1);
            const light=(rib?1.12:.66)*(.98-.32*t);
            for(let b=0;b<3;b++)col[v*3+b]=tint[b]*light;
            if(l&&k>-1)idx.push(v-4,v-3,v,v-4,v,v-1);
          }
        }
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('color',new T.Float32BufferAttribute(col,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(idx);g.computeVertexNormals();return g;
  };
})(window.THREE,window.W);
