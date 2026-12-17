const NS="http://www.w3.org/2000/svg";
const svg=document.getElementById('s'); const rc=rough.svg(svg);
let SEED=7; let INK="#1e2a5a", ACC="#c2410c", HALO=null, FONT="'Patrick Hand','Be Vietnam Pro',sans-serif";
function cfg(o){ if(o.ink)INK=o.ink; if(o.acc)ACC=o.acc; if('halo' in o)HALO=o.halo; }
const O=(o={})=>Object.assign({roughness:1.1,bowing:1.1,strokeWidth:3,stroke:INK,seed:SEED++,fillWeight:2,hachureGap:9},o);
let TARGET=svg;const add=n=>TARGET.appendChild(n);
// G(transform, fn): draw everything fn() adds inside one <g> (rotate/scale/translate)
function G(tf,fn){const g=document.createElementNS(NS,'g');g.setAttribute('transform',tf);TARGET.appendChild(g);const prev=TARGET;TARGET=g;fn();TARGET=prev;}
function rrect(x,y,w,h,o={},r=16){const d=`M${x+r} ${y} H${x+w-r} Q${x+w} ${y} ${x+w} ${y+r} V${y+h-r} Q${x+w} ${y+h} ${x+w-r} ${y+h} H${x+r} Q${x} ${y+h} ${x} ${y+h-r} V${y+r} Q${x} ${y} ${x+r} ${y} Z`;add(rc.path(d,O(o)));}
function line(x1,y1,x2,y2,o={}){add(rc.line(x1,y1,x2,y2,O(o)));}
function circle(cx,cy,d,o={}){add(rc.circle(cx,cy,d,O(o)));}
function ellipse(cx,cy,w,h,o={}){add(rc.ellipse(cx,cy,w,h,O(o)));}
function path(d,o={}){add(rc.path(d,O(o)));}
function text(x,y,s,size=34,o={}){const t=document.createElementNS(NS,'text');t.setAttribute('x',x);t.setAttribute('y',y);t.setAttribute('font-size',size);t.setAttribute('fill',o.fill||INK);t.setAttribute('text-anchor',o.anchor||'middle');t.setAttribute('font-family',o.mono?"'JetBrains Mono',monospace":(o.sans?"'Be Vietnam Pro',sans-serif":FONT));if(o.weight)t.setAttribute('font-weight',o.weight);if(o.bold){t.setAttribute('stroke',o.fill||INK);t.setAttribute('stroke-width',o.bold);t.setAttribute('stroke-linejoin','round');}if(HALO&&o.halo!==false&&!o.bold){t.setAttribute('stroke',HALO);t.setAttribute('stroke-width','9');t.setAttribute('paint-order','stroke');t.setAttribute('stroke-linejoin','round');}t.textContent=s;add(t);}
function arrow(x1,y1,x2,y2,o={}){const bend=o.bend||0,col=o.stroke||INK;const mx=(x1+x2)/2,my=(y1+y2)/2,dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy)||1;const cx=mx-dy/L*bend,cy=my+dx/L*bend;
  const pts=bend?[[x1,y1],[cx,cy],[x2,y2]]:[[x1,y1],[x2,y2]];
  add(rc.curve(pts,O({stroke:col,strokeWidth:o.sw||3,roughness:o.rough||0.9,strokeLineDash:o.dash||undefined})));
  const tx=x2-(bend?cx:x1),ty=y2-(bend?cy:y1),tl=Math.hypot(tx,ty)||1,ux=tx/tl,uy=ty/tl,hl=o.head||20,a=0.5;
  for(const s of[1,-1]){const c=Math.cos(a*s),n=Math.sin(a*s);const hx=x2-hl*(ux*c-uy*n),hy=y2-hl*(ux*n+uy*c);line(x2,y2,hx,hy,{stroke:col,strokeWidth:o.sw||3,roughness:0.6});}}
function num(x,y,n,col){circle(x,y,40,{stroke:col||INK,strokeWidth:2.8,roughness:0.8});text(x,y+10,String(n),28,{fill:col||INK,halo:false});}
// icons
function iBrowser(cx,y,w=140,h=96,c=INK){const x=cx-w/2;rrect(x,y,w,h,{stroke:c,strokeWidth:2.8},8);line(x,y+24,x+w,y+24,{stroke:c,strokeWidth:2.6});for(let i=0;i<3;i++)circle(x+16+i*16,y+12,6,{stroke:c,fill:c,fillStyle:'solid',strokeWidth:1,roughness:0.5});rrect(x+16,y+40,w*0.46,h*0.4,{stroke:c,strokeWidth:2.4},3);line(x+w*0.62,y+48,x+w-16,y+48,{stroke:c,strokeWidth:2.4});line(x+w*0.62,y+62,x+w-16,y+62,{stroke:c,strokeWidth:2.4});}
function iDb(cx,y,w=88,h=104,c=INK){const x=cx-w/2,ry=14;path(`M${x} ${y+ry} V${y+h-ry} A${w/2} ${ry} 0 0 0 ${x+w} ${y+h-ry} V${y+ry}`,{stroke:c,strokeWidth:2.8});ellipse(cx,y+ry,w,ry*2,{stroke:c,strokeWidth:2.8});for(const k of[1,2])path(`M${x} ${y+ry+k*(h-2*ry)/3} A${w/2} ${ry} 0 0 0 ${x+w} ${y+ry+k*(h-2*ry)/3}`,{stroke:c,strokeWidth:2.6});}
function iLock(cx,y,s=1,c=INK,body){const w=64*s,h=50*s,x=cx-w/2;path(`M${cx-18*s} ${y+22*s} V${y+12*s} A${18*s} ${18*s} 0 0 1 ${cx+18*s} ${y+12*s} V${y+22*s}`,{stroke:c,strokeWidth:3.2});rrect(x,y+22*s,w,h,Object.assign({stroke:c,strokeWidth:2.8},body?{fill:body,fillStyle:'solid'}:{}),8);circle(cx,y+22*s+h*0.45,8*s,{stroke:c,fill:c,fillStyle:'solid',strokeWidth:1,roughness:0.4});}
function iServer(cx,y,w=116,c=INK){const x=cx-w/2;for(let k=0;k<2;k++){const yy=y+k*46;rrect(x,yy,w,38,{stroke:c,strokeWidth:2.8},6);circle(x+18,yy+19,7,{stroke:c,fill:c,fillStyle:'solid',strokeWidth:1,roughness:0.4});line(x+36,yy+19,x+w-14,yy+19,{stroke:c,strokeWidth:2.6});}}
function iTerm(cx,y,w=130,h=92,c=INK){const x=cx-w/2;rrect(x,y,w,h,{stroke:c,strokeWidth:2.8},8);line(x,y+22,x+w,y+22,{stroke:c,strokeWidth:2.6});path(`M${x+16} ${y+40} L${x+32} ${y+52} L${x+16} ${y+64}`,{stroke:c,strokeWidth:3});line(x+42,y+66,x+72,y+66,{stroke:c,strokeWidth:3});}
// table(x,y,colWidths,rowHeight,rows,{size,accent:[[r,c]],fill}) - hand-drawn grid, row 0 is the header
function table(x,y,cw,rh,rows,o={}){const W=cw.reduce((a,b)=>a+b,0),H=rh*rows.length,sz=o.size||32;
  rrect(x,y,W,rh,{fill:o.fill||"#e9eef5",fillStyle:"solid",stroke:"none"},10);
  rrect(x,y,W,H,{},10);
  for(let i=1;i<rows.length;i++)line(x,y+i*rh,x+W,y+i*rh,{strokeWidth:2.4,roughness:0.9});
  let cx=x;for(let c=0;c<cw.length-1;c++){cx+=cw[c];line(cx,y,cx,y+H,{strokeWidth:2.4,roughness:0.9});}
  const acc=(o.accent||[]).map(a=>a.join());
  rows.forEach((r,ri)=>{let px=x;r.forEach((t,ci)=>{const a=acc.includes([ri,ci].join());text(px+18,y+ri*rh+rh/2+11,t,ri==0?sz+4:sz,{anchor:"start",fill:a?ACC:INK,bold:(ri==0||ci==0||a)?0.8:undefined,halo:false});px+=cw[ci];});});}

// ---- doodles: use 1-2 per figure, never the same kind in three figures in a row ----
function sparkle(cx,cy,r=12,c=ACC){const o={stroke:c,strokeWidth:2.8,roughness:0.6};line(cx-r,cy,cx+r,cy,o);line(cx,cy-r,cx,cy+r,o);line(cx-r*0.6,cy-r*0.6,cx+r*0.6,cy+r*0.6,{stroke:c,strokeWidth:2,roughness:0.5});line(cx+r*0.6,cy-r*0.6,cx-r*0.6,cy+r*0.6,{stroke:c,strokeWidth:2,roughness:0.5});}
function check(cx,cy,s=1,c=ACC){path(`M${cx-14*s} ${cy} L${cx-4*s} ${cy+11*s} L${cx+16*s} ${cy-14*s}`,{stroke:c,strokeWidth:4.4,roughness:0.7});}
function cross(cx,cy,s=1,c=INK){const o={stroke:c,strokeWidth:3.8,roughness:0.7};line(cx-11*s,cy-11*s,cx+11*s,cy+11*s,o);line(cx+11*s,cy-11*s,cx-11*s,cy+11*s,o);}
function strike(x1,y,x2,c="#8b94b5"){line(x1,y,x2,y-7,{stroke:c,strokeWidth:3.4,roughness:1.2});}
function marker(x,y,w,h,c="#fde7d6"){rrect(x,y,w,h,{fill:c,fillStyle:"solid",stroke:"none"},8);}
function sticky(x,y,w,h,lines,o={}){G(`rotate(${o.angle==null?-2:o.angle} ${x+w/2} ${y+h/2})`,()=>{path(`M${x} ${y} H${x+w} V${y+h-24} L${x+w-24} ${y+h} H${x} Z`,{fill:o.fill||"#fdeee3",fillStyle:"solid",stroke:o.stroke||INK,strokeWidth:2.4,roughness:0.9});path(`M${x+w-24} ${y+h} V${y+h-24} H${x+w}`,{stroke:o.stroke||INK,strokeWidth:2});lines.forEach((t,i)=>text(x+18,y+46+i*(o.lh||38),t,o.size||30,{anchor:"start",halo:false,fill:o.fill_text}));});}
function stamp(cx,cy,r,t,c=ACC,angle=-12){G(`rotate(${angle} ${cx} ${cy})`,()=>{circle(cx,cy,r*2,{stroke:c,strokeWidth:3.2});circle(cx,cy,r*2-14,{stroke:c,strokeWidth:1.6});text(cx,cy+10,t,28,{fill:c,bold:0.6,halo:false});});}
function ico(x,y,s,fn){G(`translate(${x} ${y}) scale(${s})`,fn);}
function iEye(cx,cy,w=70,c=INK,slash){path(`M${cx-w/2} ${cy} Q${cx} ${cy-w*0.5} ${cx+w/2} ${cy} Q${cx} ${cy+w*0.5} ${cx-w/2} ${cy}`,{stroke:c,strokeWidth:2.8});circle(cx,cy,w*0.3,{stroke:c,fill:c,fillStyle:"solid",strokeWidth:1,roughness:0.4});if(slash)line(cx-w*0.5,cy+w*0.4,cx+w*0.5,cy-w*0.4,{stroke:ACC,strokeWidth:4.4});}
function iShield(cx,y,w=58,h=66,c=INK){path(`M${cx} ${y} L${cx+w/2} ${y+10} V${y+h*0.5} Q${cx+w/2} ${y+h*0.85} ${cx} ${y+h} Q${cx-w/2} ${y+h*0.85} ${cx-w/2} ${y+h*0.5} V${y+10} Z`,{stroke:c,strokeWidth:2.8});check(cx,y+h*0.5,0.9,ACC);}
function iCloud(cx,cy,w=96,c=INK){path(`M${cx-w/2+8} ${cy+16} A14 14 0 0 1 ${cx-w/2+14} ${cy-8} A22 22 0 0 1 ${cx+6} ${cy-18} A18 18 0 0 1 ${cx+w/2-4} ${cy-2} A13 13 0 0 1 ${cx+w/2-10} ${cy+16} Z`,{stroke:c,strokeWidth:2.8});}
function iCube(cx,cy,s=44,c=INK){path(`M${cx} ${cy-s} L${cx+s*0.87} ${cy-s/2} V${cy+s/2} L${cx} ${cy+s} L${cx-s*0.87} ${cy+s/2} V${cy-s/2} Z`,{stroke:c,strokeWidth:2.8});line(cx,cy,cx,cy+s,{stroke:c,strokeWidth:2.4});line(cx,cy,cx+s*0.87,cy-s/2,{stroke:c,strokeWidth:2.4});line(cx,cy,cx-s*0.87,cy-s/2,{stroke:c,strokeWidth:2.4});}
function iClock(cx,cy,r=30,c=INK){circle(cx,cy,r*2,{stroke:c,strokeWidth:2.8});line(cx,cy,cx,cy-r*0.62,{stroke:c,strokeWidth:3});line(cx,cy,cx+r*0.46,cy+r*0.22,{stroke:c,strokeWidth:3});}
function iCalendar(cx,y,w=84,h=76,c=INK){const x=cx-w/2;rrect(x,y,w,h,{stroke:c,strokeWidth:2.8},8);line(x,y+24,x+w,y+24,{stroke:c,strokeWidth:2.6});line(x+w*0.28,y-8,x+w*0.28,y+10,{stroke:c,strokeWidth:3.2});line(x+w*0.72,y-8,x+w*0.72,y+10,{stroke:c,strokeWidth:3.2});for(let i=0;i<3;i++)for(let j=0;j<2;j++)circle(x+w*0.25+i*w*0.25,y+42+j*18,6,{stroke:c,fill:c,fillStyle:"solid",strokeWidth:1,roughness:0.3});}
function iFile(cx,y,w=58,h=74,c=INK){const x=cx-w/2;path(`M${x} ${y} H${x+w-16} L${x+w} ${y+16} V${y+h} H${x} Z`,{stroke:c,strokeWidth:2.8});line(x+10,y+34,x+w-10,y+34,{stroke:c,strokeWidth:2.4});line(x+10,y+48,x+w-10,y+48,{stroke:c,strokeWidth:2.4});line(x+10,y+62,x+w-24,y+62,{stroke:c,strokeWidth:2.4});}
function iGlobe(cx,cy,d=70,c=INK){circle(cx,cy,d,{stroke:c,strokeWidth:2.8});ellipse(cx,cy,d*0.46,d,{stroke:c,strokeWidth:2.4});line(cx-d/2,cy,cx+d/2,cy,{stroke:c,strokeWidth:2.4});}
