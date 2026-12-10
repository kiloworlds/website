/* ---------- paper 02: drawing. Data comes from paper-02.data.js (const D), written by tools/paper02_data.py ---------- */
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const css=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const INK=css('--ink'),RED=css('--red'),MUTE=css('--mute'),RULE=css('--rule'),HI=css('--paper-hi');
const fonts=document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve();
const NAMES=['Knight','Bull','Demon','Well-Rounded','Ranger'];
const IDX={Bull:0,Knight:1,Demon:2,'Well-Rounded':3,Ranger:4};
const fmt=n=>n.toLocaleString('en-US');
const pct=(a,b)=>100*a/b;
const seen=(el,fn,margin='0px')=>new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){o.disconnect();fn()}},{rootMargin:margin,threshold:margin==='0px'?.3:0}).observe(el);
const canvasFor=(box)=>{const c=box.querySelector('canvas'),g=c.getContext('2d'),W=box.clientWidth,H=box.clientHeight,dpr=Math.min(devicePixelRatio||1,2);c.width=Math.round(W*dpr);c.height=Math.round(H*dpr);g.setTransform(dpr,0,0,dpr,0,0);return {g,W,H}};

/* ---------- cover: the Knight agent's path through one whole run ---------- */
const cover=document.getElementById('cover');
if(cover){
  let prog=1;
  const paint=()=>{
    const {g,W,H}=canvasFor(cover),C=D.cover,s=Math.min((W-3)/C.W,(H-3)/C.H),ox=(W-C.W*s)/2,oy=(H-C.H*s)/2,p=C.p,n=p.length/3,upto=Math.floor(n*prog);
    g.clearRect(0,0,W,H);g.strokeStyle=INK;g.lineWidth=3;g.strokeRect(ox,oy,C.W*s,C.H*s);
    g.lineJoin='round';g.lineCap='round';
    for(const boss of [false,true]){
      g.beginPath();g.strokeStyle=boss?RED:INK;g.globalAlpha=boss?.9:.32;g.lineWidth=boss?1.4:.8;
      for(let i=1;i<upto;i++){
        const w0=p[3*i-1],w1=p[3*i+2];if((w1===20)!==boss||w0!==w1)continue;
        g.moveTo(ox+p[3*i-3]*s,oy+p[3*i-2]*s);g.lineTo(ox+p[3*i]*s,oy+p[3*i+1]*s);
      }
      g.stroke();
    }
    g.globalAlpha=1;
  };
  const play=()=>{if(still){prog=1;paint();return}const t0=performance.now();const f=t=>{prog=Math.min(1,(t-t0)/3200);prog=1-Math.pow(1-prog,2);paint();if(prog<1)requestAnimationFrame(f)};requestAnimationFrame(f)};
  let played=false;
  fonts.then(()=>{prog=still?1:0;paint();new ResizeObserver(()=>paint()).observe(cover);seen(cover,()=>{played=true;play()})});
}

/* ---------- SVG charts ---------- */
const frame=(s,{l=34,r=8,t=20,b=26}={})=>{const W=s.clientWidth,H=s.clientHeight;return {W,H,l,r,t,b,iw:W-l-r,ih:H-t-b,narrow:W<480}};
const hline=(f,y,label)=>`<line x1="${f.l}" x2="${f.W-f.r}" y1="${y}" y2="${y}" stroke="var(--rule)"/><text x="${f.l-6}" y="${y+4}" text-anchor="end" fill="var(--mute)" stroke="none">${label}</text>`;
const charts={
  /* Fig. 3: each saved agent on the same 2,500 untouched runs */
  progress(s){
    const f=frame(s,{l:40,r:s.clientWidth<480?78:104,t:26,b:30});
    const X=h=>f.l+h/42*f.iw,Y=v=>f.t+f.ih-v/100*f.ih,P=D.progress;let o='';
    for(const v of [0,25,50,75,100])o+=hline(f,Y(v),v+'%');
    for(const h of [0,12,24,36,42])o+=`<text x="${X(h)}" y="${f.H-8}" text-anchor="middle" fill="var(--mute)" stroke="none">${h===0?'0 h':h+' h'}</text>`;
    const line=(vals,stroke,w,op)=>`<polyline points="${vals.map((v,i)=>`${X(P[i][1])},${Y(v)}`).join(' ')}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-opacity="${op}" stroke-linejoin="round"/>`;
    for(const c of [0,1,2,3])o+=line(P.map(m=>pct(m[2][c],500)),'var(--mute)',1.5,.55);
    o+=line(P.map(m=>pct(m[2][4],500)),'var(--red)',2,1);
    const all=P.map(m=>pct(m[2].reduce((a,b)=>a+b,0),2500));
    o+=line(all,'var(--ink)',2.5,1);
    P.forEach((m,i)=>{const tip=`${i+1}. ${m[0]}, hour ${m[1]}: ${fmt(m[2].reduce((a,b)=>a+b,0))} of 2,500 won (${all[i].toFixed(1)}%). ${m[2].map((w,c)=>['Bull','Knight','Demon','Well-Rounded','Ranger'][c]+' '+w).join(', ')}`;
      o+=`<g><circle cx="${X(m[1])}" cy="${Y(all[i])}" r="4.5" fill="var(--ink)" stroke="var(--paper)" stroke-width="2"/><circle cx="${X(m[1])}" cy="${Y(all[i])}" r="13" fill="transparent" stroke="none"><title>${tip}</title></circle></g>`;
      if(!f.narrow||i%2===0||i===P.length-1)o+=`<text x="${X(m[1])}" y="${Y(all[i])-10}" text-anchor="middle" fill="var(--ink)">${i+1}</text>`;});
    const last=P.length-1,ra=pct(P[last][2][4],500);
    o+=`<text x="${X(42)+8}" y="${Y(all[last])+4}" fill="var(--ink)">ALL ${all[last].toFixed(0)}%</text>`;
    o+=`<text x="${X(42)+8}" y="${Y(ra)+4}" fill="var(--ink)">RANGER ${ra.toFixed(0)}%</text>`;
    return o;
  },
  /* Fig. 5: lost runs by the wave they ended on */
  deaths(s){
    const f=frame(s,{l:30,r:6,t:34,b:26}),band=f.iw/20,X=w=>f.l+(w-1)*band+band/2;
    const other={},rng={};for(let w=1;w<=20;w++){rng[w]=D.deaths.Ranger[w]||0;other[w]=['Bull','Knight','Demon','Well-Rounded'].reduce((a,n)=>a+(D.deaths[n][w]||0),0)}
    const max=Math.max(...Object.keys(rng).map(w=>rng[w]+other[w])),top=Math.ceil(max/10)*10,Y=v=>f.t+f.ih-v/top*f.ih,bw=Math.max(5,band*.62);
    let o='';
    for(const [a,b] of [[11,12],[14,15],[17,18]])o+=`<rect x="${X(a)-band/2}" y="${f.t-18}" width="${band*2}" height="${f.ih+18}" fill="var(--rule)" fill-opacity=".28"/>`;
    o+=`<rect x="${X(20)-band/2}" y="${f.t-18}" width="${band}" height="${f.ih+18}" fill="var(--rule)" fill-opacity=".28"/>`;
    for(let v=0;v<=top;v+=top>40?20:10)o+=hline(f,Y(v),v);
    if(!f.narrow)o+=`<text x="${X(14.5)}" y="${f.t-6}" text-anchor="middle" fill="var(--ink)">ELITE OR HORDE WAVES</text>`;
    o+=`<text x="${X(20)}" y="${f.t-6}" text-anchor="middle" fill="var(--ink)">${f.narrow?'BOSS':'BOSSES'}</text>`;
    for(let w=1;w<=20;w++){
      const a=other[w],r=rng[w];
      if(a)o+=`<rect x="${X(w)-bw/2}" y="${Y(a)}" width="${bw}" height="${Y(0)-Y(a)}" fill="var(--mute)" fill-opacity=".6"><title>Wave ${w}: ${a} lost by the other four</title></rect>`;
      if(r)o+=`<rect x="${X(w)-bw/2}" y="${Y(a+r)}" width="${bw}" height="${Y(a)-Y(a+r)-(a?1.5:0)}" fill="var(--red)"><title>Wave ${w}: ${r} lost by the Ranger</title></rect>`;
      if(!f.narrow||w%5===0||w===1||w===11)o+=`<text x="${X(w)}" y="${f.H-6}" text-anchor="middle" fill="var(--mute)" stroke="none">${w}</text>`;
    }
    return o;
  }
};
const drawChart=s=>{if(!s.clientWidth)return;s.innerHTML=`<svg viewBox="0 0 ${s.clientWidth} ${s.clientHeight}" aria-hidden="true">${charts[s.dataset.chart](s)}</svg>`;};

/* ---------- rows: dumbbells and bars, as in report 01 ---------- */
const axis=(ticks)=>`<div class="row axis"><span></span><div class="ticks">${ticks.map(([p,l])=>`<span style="left:${p}%">${l}</span>`).join('')}</div><span></span></div>`;
const dumb=(label,a,b,ca,cb,value,tip)=>`<div class="row"${tip?` title="${tip}"`:''}><span>${label}</span><div class="track line"><span class="seg" style="left:${Math.min(a,b)}%;width:${Math.abs(a-b)}%"></span><i class="dot" style="left:${a}%;background:${ca}"></i><i class="dot" style="left:${b}%;background:${cb}"></i></div><span class="v">${value}</span></div>`;
const bar=(label,v,hot,value,tip)=>`<div class="row"${tip?` title="${tip}"`:''}><span>${label}</span><div class="track"><div class="fill${hot?' e':''}" style="left:0;width:${v}%"></div></div><span class="v">${value}</span></div>`;

/* Fig. 6: a lost run's build entering the wave it was lost on, as a share of winning builds at that wave */
const cmp=document.getElementById('compare');
if(cmp)try{
  const S=v=>Math.min(100,v/1.5);let h='';
  for(const name of NAMES){
    for(const r of D.compare[name]){if(r[5]===null)continue;
      const lab=`${name}, ${r[0]==='dps'?'damage':'max HP'}`;
      h+=dumb(lab,S(100),S(100*r[5]),'var(--ink)','var(--red)',`${Math.round(100*r[5])}%`,`${lab}: lost runs entered their last wave with a median ${fmt(r[1])} against ${fmt(r[2])} for winning runs at the same wave; ${r[3]} of ${r[4]} lost runs were below the winners' median`);}
  }
  cmp.innerHTML=h+axis([[0,'0%'],[100/1.5,'100%'],[100,'150%']]);
}catch(e){console.error(e)}

/* Fig. 7: what each agent buys */
const buys=document.getElementById('buys');
if(buys)try{
  const nice=s=>s==='smg'?'SMG':s.replace(/_/g,' ').replace(/^./,c=>c.toUpperCase());
  buys.innerHTML=NAMES.map(name=>{const B=D.buys[name];
    return `<div class="buy"><b>${name}</b><div class="rows">${B.weapons.slice(0,2).map(([k,v])=>bar(nice(k),pct(v,B.n),name==='Ranger','' +Math.round(pct(v,B.n))+'%',`${nice(k)}: bought in ${v} of ${B.n} runs`)).join('')}${B.items.slice(0,5).map(([k,v])=>bar(nice(k),pct(v,B.n),name==='Ranger',Math.round(pct(v,B.n))+'%',`${nice(k)}: bought in ${v} of ${B.n} runs`)).join('')}</div></div>`}).join('');
}catch(e){console.error(e)}

/* Fig. 2: Ranger shopping runs, judged on the set used to pick the starting agent */
const att=document.getElementById('attempts');
if(att){
  const A=[[74.0,86.5],[81.5,85.75],[86.5,77.5],[85.8,79.5],[85.8,84.3],[85.8,81.5],[83.3,76.5],[85.8,79.5],[81.5,77.0],[81.8,79.0]];
  const S=v=>(v-70)/20*100;
  att.innerHTML=A.map((a,i)=>dumb(`Run ${i+1}`,S(a[0]),S(a[1]),'var(--mute)',a[1]>a[0]?'var(--ink)':'var(--red)',`${a[0]} → ${a[1]}`)).join('')+axis([[0,'70%'],[50,'80%'],[100,'90%']]);
}

/* Fig. 1: one purchase, the same six weapons */
const trap=document.getElementById('trap');
if(trap){
  const T=[['Run A, before',29993],['Run A, after',2005],['Run B, before',10909],['Run B, after',1370]];
  trap.innerHTML=T.map(([l,v])=>bar(l,v/30000*100,/after/.test(l),fmt(v))).join('')+axis([[0,'0'],[50,'15,000'],[100,'30,000']]);
}

/* ---------- Fig. 4: every run as a line, one lane per character ---------- */
const lanes=document.getElementById('lanes');
let lP=null,lprog=1;
const buildLanes=()=>{
  const {g,W,H}=canvasFor(lanes);let seed=7741;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
  const lw=W<520?70:104,l=lw,r=4,t=6,b=26,iw=W-l-r,lh=(H-t-b)/5,X=w=>l+(w-1)/19.4*iw;
  const won=new Path2D(),lost=new Path2D(),dots=[];
  NAMES.forEach((name,k)=>{
    const top=t+k*lh;
    for(const end of D.ends[name]){
      const mid=top+lh/2,lane=top+lh*(.12+.76*rnd());let drift=0;const pts=[];const last=Math.min(end,20.6);
      for(let w=1;w<=last+1e-9;w++){drift+=(rnd()-.5)*lh*.05;const f=Math.min(1,(w-1)/4);let y=mid+(lane-mid)*(f*f*(3-2*f))+drift*f;y=Math.max(top+3,Math.min(top+lh-3,y));pts.push([X(w),y])}
      const y=pts[pts.length-1][1];
      if(end<21)pts.push([X(end-.5+rnd()*.45),y]);else pts.push([W-r,y]);
      const path=end>=21?won:lost;path.moveTo(pts[0][0],pts[0][1]);
      for(let i=1;i<pts.length;i++){const p0=pts[i-1],p1=pts[i],mx=(p0[0]+p1[0])/2;path.bezierCurveTo(mx,p0[1],mx,p1[1],p1[0],p1[1])}
      if(end<21)dots.push(pts[pts.length-1]);
    }
  });
  lP={g,W,H,won,lost,dots,X,b,t,lh,l};
};
const paintLanes=()=>{
  if(!lP)return;const {g,W,H,won,lost,dots,X,b,t,lh,l}=lP,small=W<520;
  g.clearRect(0,0,W,H);
  g.font=`600 ${small?10.5:12}px "IBM Plex Mono", ui-monospace, monospace`;g.fillStyle=INK;g.textBaseline='middle';g.textAlign='start';
  NAMES.forEach((n,k)=>{g.fillText(small&&n==='Well-Rounded'?'Well-Rnd.':n,0,t+k*lh+lh/2);if(k){g.strokeStyle=RULE;g.lineWidth=1;g.beginPath();g.moveTo(0,t+k*lh);g.lineTo(W,t+k*lh);g.stroke()}});
  g.save();g.beginPath();g.rect(l,0,(W-l)*lprog,H-b+2);g.clip();
  g.strokeStyle=INK;g.lineWidth=small?.45:.6;g.globalAlpha=small?.06:.08;g.stroke(won);g.globalAlpha=.5;g.stroke(lost);g.globalAlpha=1;g.restore();
  g.fillStyle=RED;for(const p of dots){if(p[0]>l+(W-l)*lprog)continue;g.beginPath();g.arc(p[0],p[1],small?1.6:2.2,0,7);g.fill()}
  g.strokeStyle=MUTE;g.fillStyle=MUTE;g.font='500 11px "IBM Plex Mono", ui-monospace, monospace';g.textBaseline='alphabetic';
  for(const w of [1,5,10,15,20]){g.beginPath();g.moveTo(X(w),H-b+6);g.lineTo(X(w),H-b+12);g.stroke();g.textAlign=w===1?'start':w===20?'end':'center';g.fillText(w===1?'WAVE 01':w===20?'BOSS 20':String(w).padStart(2,'0'),X(w),H-4)}
};
let lanesPlayed=false;
const playLanes=()=>{lanesPlayed=true;if(still){lprog=1;paintLanes();return}const t0=performance.now();const f=tn=>{const tt=Math.min(1,(tn-t0)/2600);lprog=1-Math.pow(1-tt,2);paintLanes();if(tt<1)requestAnimationFrame(f)};requestAnimationFrame(f)};

/* ---------- Fig. 8: replays ---------- */
const rp=document.getElementById('replay');
if(rp){
  const stage=rp.querySelector('.rp-stage'),tabs=rp.querySelector('.rp-tabs'),btn=rp.querySelector('.rp-play'),seek=rp.querySelector('.rp-seek'),hud=rp.querySelector('.rp-hud'),info=rp.querySelector('.rp-build');
  let clips=null,ci=0,fi=0,playing=false,acc=0,last=0,trail=[];
  const clock=tl=>{const s=Math.max(0,Math.round(tl/10));return `0:${String(s).padStart(2,'0')}`.replace(/^0:(\d\d\d)/,(m,x)=>Math.floor(x/60)+':'+String(x%60).padStart(2,'0'))};
  const draw=()=>{
    const C=clips[ci],F=C.frames[fi],{g,W,H}=canvasFor(stage);
    const s=Math.min(W/C.W,H/C.H),ox=(W-C.W*s)/2,oy=(H-C.H*s)/2,P=(x,y)=>[ox+x*s,oy+y*s];
    g.fillStyle=HI;g.fillRect(ox,oy,C.W*s,C.H*s);g.strokeStyle=INK;g.lineWidth=2;g.strokeRect(ox,oy,C.W*s,C.H*s);
    const q=F[8];g.strokeStyle=MUTE;g.lineWidth=1.2;for(let i=0;i<q.length;i+=2){const [x,y]=P(q[i],q[i+1]);g.beginPath();g.arc(x,y,Math.max(1.8,2.4*s*2),0,7);g.stroke()}
    const e=F[6];g.fillStyle=INK;for(let i=0;i<e.length;i+=2){const [x,y]=P(e[i],e[i+1]);g.beginPath();g.arc(x,y,Math.max(2,3.2*s*2),0,7);g.fill()}
    const el=F[7];for(let i=0;i<el.length;i+=3){const [x,y]=P(el[i],el[i+1]),boss=el[i+2]>=2,r=Math.max(5,(boss?13:8)*s*2);g.fillStyle=INK;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.strokeStyle=HI;g.lineWidth=2;g.beginPath();g.arc(x,y,r*.55,0,7);g.stroke()}
    g.strokeStyle=RED;g.lineWidth=2;g.lineCap='round';g.lineJoin='round';
    const tr=C.frames.slice(Math.max(0,fi-30),fi+1);
    for(let k=1;k<tr.length;k++){g.globalAlpha=k/tr.length*.7;g.beginPath();const a=P(tr[k-1][1],tr[k-1][2]),b=P(tr[k][1],tr[k][2]);g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()}
    g.globalAlpha=1;const [px,py]=P(F[1],F[2]);g.fillStyle=RED;g.beginPath();g.arc(px,py,Math.max(5,7*s*2),0,7);g.fill();g.strokeStyle=INK;g.lineWidth=2;g.stroke();
    const end=fi===C.frames.length-1;
    if(end){g.font=`400 ${Math.round(Math.min(64,W/9))}px Anton, Impact, sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=C.won?INK:RED;g.globalAlpha=.9;g.fillText(C.won?'WAVE WON':'RUN LOST',W/2,H/2);g.globalAlpha=1}
    const hp=Math.max(0,F[3]);
    hud.innerHTML=`<span><b>Wave</b>${C.wave}</span><span><b>Time left</b>${clock(F[0])}</span><span><b>HP</b>${hp} / ${F[4]}</span><span><b>Enemies</b>${e.length/2+el.length/3}</span><span><b>Kills</b>${fmt(F[5])}</span>`;
    seek.value=fi;
  };
  const setClip=i=>{ci=i;fi=0;playing=false;btn.textContent='Play';seek.max=clips[ci].frames.length-1;
    [...tabs.children].forEach((b,k)=>b.setAttribute('aria-selected',k===i));
    const B=clips[ci].build;info.innerHTML=`<b>Build entering the wave</b> ${B.w.map(w=>w.replace(/^weapon_/,'').replace(/_(\d)$/,' $1').replace(/_/g,' ')).join(', ')} · max HP ${B.hp} · armor ${B.armor} · dodge ${B.dodge}% · speed ${B.speed}% · ${fmt(Math.round(B.dps))} damage per second`;draw()};
  const tick=t=>{if(!playing)return;acc+=Math.min(100,t-last);last=t;const step=1000/clips[ci].fps;while(acc>=step){acc-=step;if(fi<clips[ci].frames.length-1)fi++;else{playing=false;btn.textContent='Replay'}}draw();if(playing)requestAnimationFrame(tick)};
  const play=()=>{if(fi>=clips[ci].frames.length-1)fi=0;playing=true;btn.textContent='Pause';acc=0;last=performance.now();requestAnimationFrame(tick)};
  btn.addEventListener('click',()=>{if(!clips)return;if(playing){playing=false;btn.textContent='Play'}else play()});
  seek.addEventListener('input',()=>{if(!clips)return;fi=+seek.value;draw()});
  const load=()=>fetch(rp.dataset.src).then(r=>r.json()).then(j=>{
    clips=j.clips;tabs.innerHTML=clips.map((c,i)=>`<button type="button" role="tab" aria-selected="${i===0}">${c.label}</button>`).join('');
    [...tabs.children].forEach((b,i)=>b.addEventListener('click',()=>{setClip(i);if(!still)play()}));
    setClip(0);new ResizeObserver(()=>draw()).observe(stage);
    seen(stage,()=>{if(!still)play()});
  }).catch(()=>{hud.textContent='The replays could not be loaded.'});
  seen(rp,load,'600px');
}

/* ---------- wiring ---------- */
const figs=[...document.querySelectorAll('.chart.wall')];
let lastLW=0;
const ro=new ResizeObserver(es=>es.forEach(e=>{if(e.target===lanes){if(Math.abs(lanes.clientWidth-lastLW)>2){lastLW=lanes.clientWidth;buildLanes();paintLanes()}}else drawChart(e.target)}));
fonts.then(()=>{figs.forEach(f=>ro.observe(f));if(lanes){lprog=still?1:0;ro.observe(lanes);seen(lanes,playLanes)}});

/* contents: mark the section being read */
const tocLinks=[...document.querySelectorAll('.toc a')],marks=tocLinks.map(a=>document.getElementById(a.getAttribute('href').slice(1)));
const spy=()=>{let cur=0;marks.forEach((m,i)=>{if(m.getBoundingClientRect().top<140)cur=i});tocLinks.forEach((a,i)=>a.classList.toggle('on',i===cur))};
addEventListener('scroll',spy,{passive:true});spy();

/* tables that stack on phones carry their column heads as labels */
for(const c of document.querySelectorAll('.stack td')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}
