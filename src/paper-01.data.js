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
