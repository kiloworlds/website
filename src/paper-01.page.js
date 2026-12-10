
/* ---------- drawing: everything below belongs to the page, not to the data ---------- */
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const css=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const INK=css('--ink'),RED=css('--red'),MUTE=css('--mute');
const fonts=document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve();
const drawChart=s=>{if(!s.clientWidth)return;s.innerHTML=`<svg viewBox="0 0 ${s.clientWidth} ${s.clientHeight}" aria-hidden="true">${charts[s.dataset.chart](s)}</svg>`;};
const figs=[...document.querySelectorAll('.chart.wall')];

/* Fig. 2: every one of the 1,536 runs as a line; a run stops at the wave it ended on */
const strands=document.getElementById('strands'),scv=strands.querySelector('canvas'),sg=scv.getContext('2d');
let sP=null,sprog=1,splayed=false,sseen=false;
const buildStrands=()=>{
  const W=strands.clientWidth,H=strands.clientHeight;if(!W)return;
  const dpr=Math.min(devicePixelRatio||1,2);scv.width=Math.round(W*dpr);scv.height=Math.round(H*dpr);sg.setTransform(dpr,0,0,dpr,0,0);
  let seed=198623411;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
  const ends=[];for(const [w,c] of Object.entries(now))for(let i=0;i<c;i++)ends.push(+w);
  while(ends.length<1536)ends.push(21);
  const l=2,r=2,t=10,b=30,iw=W-l-r,ih=H-t-b,X=w=>l+(w-1)/19.4*iw;
  const won=new Path2D(),lost=new Path2D(),dots=[];
  ends.forEach(end=>{
    const mid=t+ih/2,lane=t+ih*(.06+.88*rnd());let drift=0;const pts=[];
    const last=Math.min(end,20.6);
    for(let w=1;w<=last+1e-9;w+=1){drift+=(rnd()-.5)*ih*.035;const f=Math.min(1,(w-1)/4);let y=mid+(lane-mid)*(f*f*(3-2*f))+drift*f;y=Math.max(t+3,Math.min(t+ih-3,y));pts.push([X(w),y]);}
    const y=pts[pts.length-1][1];
    if(end<21)pts.push([X(end-.5+rnd()*.45),y+(rnd()-.5)*ih*.03]);else pts.push([W-r,y]);
    const path=end>=21?won:lost;path.moveTo(pts[0][0],pts[0][1]);
    for(let k=1;k<pts.length;k++){const p0=pts[k-1],p1=pts[k],mx=(p0[0]+p1[0])/2;path.bezierCurveTo(mx,p0[1],mx,p1[1],p1[0],p1[1]);}
    if(end<21)dots.push(pts[pts.length-1]);
  });
  sP={W,H,won,lost,dots,X,b};
};
const paintStrands=()=>{
  if(!sP)return;const {W,H,won,lost,dots,X,b}=sP,small=W<520;
  sg.clearRect(0,0,W,H);sg.save();sg.beginPath();sg.rect(0,0,W*sprog,H-b+2);sg.clip();
  sg.strokeStyle=INK;sg.lineWidth=small?.5:.7;sg.globalAlpha=small?.1:.14;sg.stroke(won);sg.globalAlpha=small?.34:.48;sg.stroke(lost);sg.globalAlpha=1;sg.restore();
  sg.fillStyle=RED;for(const p of dots){if(p[0]>W*sprog)continue;sg.beginPath();sg.arc(p[0],p[1],small?1.5:2.1,0,7);sg.fill()}
  sg.strokeStyle=MUTE;sg.fillStyle=MUTE;sg.lineWidth=1;sg.font='500 11px "IBM Plex Mono", ui-monospace, monospace';sg.textBaseline='alphabetic';
  for(const w of [1,5,10,15,20]){sg.beginPath();sg.moveTo(X(w),H-b+6);sg.lineTo(X(w),H-b+12);sg.stroke();
    sg.textAlign=w===1?'start':w===20?'end':'center';sg.fillText(w===1?'WAVE 01':w===20?'BOSS 20':String(w).padStart(2,'0'),X(w),H-4);}
};
const playStrands=()=>{splayed=true;if(still){sprog=1;paintStrands();return}const t0=performance.now();const f=tnow=>{const t=Math.min(1,(tnow-t0)/2400);sprog=1-Math.pow(1-t,2);paintStrands();if(t<1)requestAnimationFrame(f)};requestAnimationFrame(f)};
let lastW=0;
const ro=new ResizeObserver(es=>es.forEach(e=>{if(e.target===strands){if(Math.abs(strands.clientWidth-lastW)>2){lastW=strands.clientWidth;buildStrands();if(sseen&&!splayed)playStrands();else paintStrands()}}else drawChart(e.target);}));
fonts.then(()=>{ro.observe(strands);figs.forEach(f=>ro.observe(f));
  new IntersectionObserver(es=>{sseen=es[0].isIntersecting;if(sseen&&sP&&!splayed)playStrands()},{threshold:.35}).observe(strands)});

/* contents: mark the section being read */
const tocLinks=[...document.querySelectorAll('.toc a')],marks=tocLinks.map(a=>document.getElementById(a.getAttribute('href').slice(1)));
const spy=()=>{let cur=0;marks.forEach((m,i)=>{if(m.getBoundingClientRect().top<140)cur=i});tocLinks.forEach((a,i)=>a.classList.toggle('on',i===cur))};
addEventListener('scroll',spy,{passive:true});spy();

/* tables that stack on phones carry their column heads as labels */
for(const c of document.querySelectorAll('.stack td')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}
