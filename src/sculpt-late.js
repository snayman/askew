// Face coordinates are horizontal, distance below deck, and radius from tile centre.
(function (T, W) {
  'use strict';
  W.lateSculpt = function (lv, d, s) {
    if (!lv || ![4, 5, 6, 7].includes(lv.ch) || !Number.isInteger(s) || s < 0 || s > 3) return null;
    const nx = [1, 0, -1, 0][s], nz = [0, 1, 0, -1][s];
    let seed = s;
    for (const c of String(d.id)) seed = (Math.imul(seed, 31) + c.charCodeAt(0)) >>> 0;
    const lean = seed % 2 ? 1 : -1;
    const positions = [], colors = [], pi = Math.PI;
    const ivory = [.94,.83,.62], brass = [.8,.45,.16], dusk = [.31,.30,.52];
    const moon = [.59,.72,.92], coral = [.80,.32,.30], glass = [.56,.84,.92];
    function triangle(a, b, c, tint, light) {
      for (const [u,drop,r] of [a,b,c]) {
        positions.push(nx*r+nz*u, .5-drop, nz*r-nx*u);
        colors.push(tint[0]*light,tint[1]*light,tint[2]*light);
      }
    }
    // Sample across the fabric or facets first, then down the hanging edge.
    function sheet(cols, rows, point, tint, shade) {
      let upper;
      for (let j=0;j<=rows;j++) {
        const lower = Array.from({length:cols+1}, (_,i)=>point(i/cols,j/rows));
        if (upper) for (let i=0;i<cols;i++) {
          const light = shade(i,j-1);
          triangle(upper[i],lower[i],lower[i+1],tint,light);
          triangle(upper[i],lower[i+1],upper[i+1],tint,light*.98);
        }
        upper = lower;
      }
    }
    function jewel(x, top, length, width, tint, radius) {
      const crown = [x,top,radius], tip = [x,top+length,radius-.07];
      const waist = top+length*.38;
      const left = [x-width,waist,radius-.025], right = [x+width,waist,radius-.025];
      const ridge = [x+width*.18,waist+.025,radius+.035];
      triangle(left,ridge,crown,tint,1);
      triangle(crown,ridge,right,tint,.83);
      triangle(left,tip,ridge,tint,.72);
      triangle(ridge,tip,right,tint,.93);
    }
    if (lv.ch===4) {
      for (let tier=0;tier<2;tier++) {
        sheet(24,5,(u,t)=>{
          const x=u*2-1, sag=1-x*x, pleat=Math.cos(8*pi*u+lean*t*.8);
          return [x*(.48-.04*t),.035+tier*.028+sag*.10+t*(.20+sag*(tier?.14:.43)+.028*pleat),
            .435+tier*.032+.023*pleat-.088*t*t];
        },tier?moon:dusk,i=>.84+.13*Math.cos(i*pi/3));
      }
      for (const i of [-1,0,1]) jewel(i*.41,i?.25:.682,i?.31:.21,.035,ivory,.435);
    } else if (lv.ch===5) {
      // A recessed, peaked niche behind a stepped lintel and fluted jambs.
      sheet(2,1,(u,t)=>[(u-.5)*.84,.09+.17*Math.abs(2*u-1)+t*.48,.36],dusk,()=>.75);
      for (let k=0;k<3;k++) {
        sheet(2,2,(u,t)=>[(u-.5)*(.96-k*.08),.035+k*.05+.14*Math.abs(2*u-1)+t*.05,
          .445+.035*Math.sin(pi*t)-k*.006],k===1?ivory:brass,i=>i?.85:1);
      }
      for (const sign of [-1,1]) {
        sheet(6,2,(u,t)=>[sign*.32+(u-.5)*(.12-.028*t),.26+.44*t,
          .448+.033*Math.cos(4*pi*u)],ivory,i=>.80+.16*Math.cos(i*2));
        jewel(sign*.32,.685,.18,.078,brass,.446);
      }
      jewel(0,.23,.49,.114,brass,.45);
      jewel(0,.731,.19,.04,ivory,.42);
    } else if (lv.ch===6) {
      for (let k=0;k<3;k++) {
        sheet(4,8,(u,t)=>{
          const bow=Math.sin(pi*t), width=(.27-.022*k)*(1-.96*t);
          return [(k-1)*.25+lean*(.12*bow+.055*t)+(u-.5)*width,
            .038+.06*k+.76*t+.085*u*(1-t),.435+.06*bow*Math.sin(pi*u)-.12*t*t];
        },[dusk,coral,brass][k],i=>.72+i*.09);
      }
      // Crescent with tapered horns above the crossing sails.
      sheet(18,2,(u,t)=>{
        const angle=(-.21+1.42*u)*pi, r=.136+.042*t*Math.sin(pi*u);
        return [-lean*.18+r*Math.cos(angle),.22-r*Math.sin(angle),.497-.009*t];
      },ivory,()=>1);
    } else {
      for (let i=-2;i<=2;i++) {
        const x=i*.176, top=.045+Math.abs(i)*.055;
        const length=.88-.14*Math.abs(i)+lean*i*.017;
        sheet(4,2,(u,t)=>{
          const profile=t===0?.39:t===.5?1:.035;
          return [x+lean*.045*t+(u-.5)*.206*profile,top+length*(t===.5?.30:t),
            .416-.072*t+.078*profile*(1-Math.abs(2*u-1))];
        },i%2?moon:glass,i=>[.67,.97,.79,1.04][i]);
        jewel(x,top,.14,.054,ivory,.454);
      }
    }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geometry.computeVertexNormals();
    return geometry;
  };
})(window.THREE, window.W);
