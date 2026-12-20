const test=require('node:test'),assert=require('node:assert/strict');
const T=require('../vendor/three.min.js'),W=require('../src/world'),levels=require('../src/levels');
global.window={THREE:T,W};
require('../src/folio');require('../src/sculpt-early');require('../src/sculpt-late');require('../src/paper');
test('stationary neighbours share the deck, moving tiles keep a free edge',()=>{
  const a={pos:[0,0,0]},b={pos:[1,0,0]},lv={tiles:[a,b]};
  assert.equal(W.openSides(a,lv)[0],false);
  assert.equal(W.openSides(b,lv)[2],false);
  b.slider='s';assert.equal(W.openSides(a,lv)[0],true);
});
test('island relief leaves visible tile centres clear in four views',()=>{
 const material=new T.MeshBasicMaterial({side:T.DoubleSide}),blocked=[];
 for(const lv of levels){
   const parts=[],st=W.initial(lv);
   function add(g,d){
     if(!g)return;
     const m=new T.Mesh(g,material);
     if(d)m.position.set(...W.cell(lv,d,st)).addScalar(.5);
     m.updateMatrixWorld();parts.push(m);
     assert.ok(g.attributes.position.array.every(Number.isFinite));
   }
   if(lv.id==='W01')add(W.Paper.sculpture());
   for(const d of lv.tiles){
     if(['gate','phase','crumble'].includes(d.kind))continue;
     add(W.folio(d,lv,lv.id==='W01'),d);
     if(!d.slider)W.openSides(d,lv).forEach((open,i)=>{
       if(open && lv.id!=='W01'){
         const part=(lv.ch<=3?W.earlySculpt:W.lateSculpt)(lv,d,i);
         if(part)add(W.shapeIslandFace(part,lv,d,i),d);
       }
     });
   }
   for(let c=0;c<4;c++){
     st.cam=c;
     const dir=new T.Vector3(...W.bases[c].dir).normalize();
     for(const d of lv.tiles)if(W.active(d,st)&&W.faceVisible(lv,d,st,c)){
       const p=new T.Vector3(...W.cell(lv,d,st)).add(new T.Vector3(.5,1,.5));
       if(new T.Raycaster(p,dir,.001).intersectObjects(parts).length)blocked.push([lv.id,c,d.id]);
     }
   }
   parts.forEach(m=>m.geometry.dispose());
 }
 assert.equal(blocked.length,0,JSON.stringify(blocked.slice(0,10)));
});
