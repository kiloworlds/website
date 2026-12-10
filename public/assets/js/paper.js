{
/* name, other three wins, games, Hermit first-agent wins, Hermit final wins, Hermit games, all-character runs over by wave 7, all-character games */
const starters=[["Fireball",51,54,6,8,18,6,72],["Frost Shard",61,75,3,14,25,16,100],["Arc Lightning",46,57,8,9,19,14,76],["Void Orb",54,57,13,12,19,4,76],["Poison Cloud",40,42,7,5,14,5,56],["Magic Missile",43,57,2,1,19,24,76],["Summon Wisp",46,51,5,12,17,6,68],["Blood Nova",34,51,0,3,17,25,68],["Stone Spear",62,69,2,11,23,10,92],["Ember Lance",59,63,4,11,21,5,84],["Flame Ring",35,42,3,10,14,5,56],["Venom Needle",39,48,1,6,16,15,64],["Miasma Trail",36,45,2,3,15,14,60],["Rime Pulse",33,48,0,4,16,23,64],["Frostfall",33,39,8,9,13,5,52],["Spark Dart",52,63,1,7,21,18,84],["Thunderstrike",55,63,4,8,21,12,84],["Gravity Bolt",28,57,2,6,19,39,76],["Boulder",54,60,2,13,20,4,80],["Sanguine Spear",58,63,2,5,21,13,84],["Prism Beam",38,48,6,6,16,8,64]];
const pct=(a,b)=>100*a/b;
const axis=`<div class="row axis"><span></span><div class="ticks"><span style="left:0">0%</span><span style="left:50%">50%</span><span style="left:100%">100%</span></div><span></span></div>`;
const dumb=(label,a,b,ca,cb,value)=>`<div class="row"><span>${label}</span><div class="track line"><span class="seg" style="left:${Math.min(a,b)}%;width:${Math.abs(a-b)}%"></span><i class="dot" style="left:${a}%;background:${ca}"></i><i class="dot" style="left:${b}%;background:${cb}"></i></div><span class="v">${value}</span></div>`;
const bar=(label,v,hot,value)=>`<div class="row"><span>${label}</span><div class="track"><div class="fill${hot?' e':''}" style="left:0;width:${v}%"></div></div><span class="v">${value}</span></div>`;
const byHermit=[...starters].sort((x,y)=>pct(y[4],y[5])-pct(x[4],x[5]));
document.getElementById('starters').innerHTML=byHermit.map(s=>dumb(s[0],pct(s[1],s[2]),pct(s[4],s[5]),'var(--ink)','var(--end)',`${s[4]} / ${s[5]}`)).join('')+axis;
document.getElementById('early-bars').innerHTML=[...starters].sort((x,y)=>pct(y[6],y[7])-pct(x[6],x[7])).map(s=>bar(s[0],pct(s[6],s[7]),s[0]==='Gravity Bolt',`${s[6]} / ${s[7]}`)).join('')+axis;

/* live check: label, wins in simulation, wins in the real game, runs; the first row is the December 5 check, before the rebuild */
const live=[["Dec 5 check",38,10,48],["All four",94,77,128],["Spellbroker",30,29,32],["Bloodbound",27,24,32],["Rooted Sage",25,19,32],["Hermit",12,5,32]];
document.getElementById('live').innerHTML=live.map((r,k)=>dumb(r[0],pct(r[1],r[3]),pct(r[2],r[3]),'var(--ink)','var(--end)',`${r[1]} · ${r[2]}`).replace('<div class="row">',k===1?'<div class="row" style="border-top:1px solid var(--rule);padding-top:9px;font-weight:700">':'<div class="row">')).join('')+axis;

/* runs that ended on each wave, final agents, 1,536 runs per version */
const before={2:6,3:48,4:48,5:56,6:48,7:101,8:2,9:32,11:8,13:4,15:16,16:1,17:1,19:4,20:52};
const now={2:6,3:48,4:48,5:56,6:53,7:60,9:36,11:10,12:1,13:8,14:1,15:19,16:1,17:4,18:1,19:3,20:61};
const hermit={3:12,4:21,5:21,6:32,7:35,9:31,11:9,12:1,13:8,14:1,15:11,16:1,17:3,18:1,19:3,20:31};

const frame=(s,max,grid)=>{
  const W=s.clientWidth,H=s.clientHeight,narrow=W<480,l=30,r=6,t=34,b=26,iw=W-l-r,ih=H-t-b,band=iw/20;
  const X=w=>l+(w-1)*band+band/2,Y=v=>t+ih-(v/max)*ih;
  let o='';for(const v of grid)o+=`<line x1="${l}" x2="${W-r}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--rule)"/><text x="${l-6}" y="${Y(v)+4}" text-anchor="end" fill="var(--mute)" stroke="none">${v}</text>`;
  return {W,H,narrow,band,X,Y,o};
};
const charts={
  case(s){
    const f=frame(s,115,[0,40,80]),bw=Math.max(2.5,f.band*.34);let o=f.o;
    for(let w=1;w<=20;w++){
      const a=before[w]||0,c=now[w]||0,key=w===7||w===20;
      if(a)o+=`<rect x="${f.X(w)-bw-.5}" y="${f.Y(a)}" width="${bw}" height="${f.Y(0)-f.Y(a)}" fill="var(--end)" fill-opacity="${w===7?1:.8}"><title>Wave ${w}, before: ${a}</title></rect>`;
      if(c)o+=`<rect x="${f.X(w)+.5}" y="${f.Y(c)}" width="${bw}" height="${f.Y(0)-f.Y(c)}" fill="var(--done)" fill-opacity="${w===7?1:.8}"><title>Wave ${w}, after: ${c}</title></rect>`;
      if(!f.narrow||w%5===0||w===1||key)o+=`<text x="${f.X(w)}" y="${f.H-6}" text-anchor="middle" fill="${key?'var(--ink)':'var(--mute)'}" stroke="none">${w}</text>`;
    }
    o+=`<text x="${f.X(7)+bw+6}" y="${f.Y(101)+12}" fill="var(--ink)">${f.narrow?'101 → 60':'WAVE 7: 101 → 60'}</text>`;
    o+=`<text x="${f.X(20)+bw}" y="${f.Y(61)-8}" text-anchor="end" fill="var(--ink)">${f.narrow?'52 → 61':'BOSS: 52 → 61'}</text>`;
    return o;
  },
  losses(s){
    const f=frame(s,75,[0,20,40,60]),bw=Math.max(5,f.band*.62);let o=f.o;
    for(let w=1;w<=20;w++){
      const h=hermit[w]||0,a=(now[w]||0)-h,key=w===7||w===20;
      if(a)o+=`<rect x="${f.X(w)-bw/2}" y="${f.Y(a)}" width="${bw}" height="${f.Y(0)-f.Y(a)}" fill="var(--mute)" fill-opacity=".6"><title>Wave ${w}: ${a} lost by the other three</title></rect>`;
      if(h)o+=`<rect x="${f.X(w)-bw/2}" y="${f.Y(a+h)}" width="${bw}" height="${f.Y(a)-f.Y(a+h)}" fill="var(--end)"><title>Wave ${w}: ${h} lost by the Hermit</title></rect>`;
      if(!f.narrow||w%5===0||w===1||key)o+=`<text x="${f.X(w)}" y="${f.H-6}" text-anchor="middle" fill="${key?'var(--ink)':'var(--mute)'}" stroke="none">${w}</text>`;
    }
    o+=`<text x="${f.X(5)}" y="${f.Y(60)-10}" text-anchor="middle" fill="var(--ink)">${f.narrow?'2–7: 271':'WAVES 2–7: 271'}</text>`;
    o+=`<text x="${f.X(20)+bw/2}" y="${f.Y(61)-8}" text-anchor="end" fill="var(--ink)">BOSS: 61</text>`;
    return o;
  }
};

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
}
