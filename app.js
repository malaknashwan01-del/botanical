{
/* ================= helpers ================= */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const seg=(p,a,b)=>clamp((p-a)/(b-a));
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const S=window.SPECIMENS, byId={}; S.forEach(p=>byId[p.id]=p);
const img=(p,k)=>`img/${p.id}-${k}.webp`,timg=(p,k)=>`img/t/${p.id}-${k}.webp`,mimg=(p,k)=>`img/m/${p.id}-${k}.webp`;
const KINDS=[['whole','Whole plant'],['fresh','Before drying'],['sheet','Herbarium specimen']];
/* ================= labelled botanical drawings ================= */
const DRAW={
 breynia:{leaf:'oval',arr:'alternate',flower:'#c9d27a',petals:0,stem:'#8a3b2d',variegated:1},
 guava:{leaf:'elliptic',arr:'opposite',flower:'#ffffff',petals:5,stem:'#a0643a'},
 fig:{leaf:'palmate',arr:'alternate',flower:null,stem:'#8a8a80',fruit:'#6b3f5a'},
 citrus:{leaf:'lanceolate',arr:'alternate',flower:'#ffffff',petals:5,stem:'#4b6b2b',fruit:'#f28c1c'},
 coleus:{leaf:'ovate',arr:'opposite',flower:'#8b7fd6',petals:2,spike:1,stem:'#6b2a4a',leafColor:'#6b1f45',edge:'#9cc94a',serrate:1},
 tamarix:{leaf:'scale',arr:'alternate',flower:'#f2c6d4',petals:5,stem:'#6e6658',leafColor:'#7d9478'},
 rosemary:{leaf:'linear',arr:'opposite',flower:'#8fa6e0',petals:2,stem:'#5a4a35',leafColor:'#3f5f3a'},
 periwinkle:{leaf:'oblong',arr:'opposite',flower:'#e86fa8',petals:5,stem:'#4a6a33'},
 eucalyptus:{leaf:'lanceolate',arr:'alternate',flower:'#f5f2d8',petals:0,stem:'#c9b9a6',leafColor:'#7d9478'},
 basil:{leaf:'ovate',arr:'opposite',flower:'#f6e1ea',petals:2,spike:1,stem:'#5c7d32',leafColor:'#4e8a2e'},
 carissa:{leaf:'ovate',arr:'opposite',flower:'#ffffff',petals:5,stem:'#3d5a2a',leafColor:'#2f5a2a'},
 bougainvillea:{leaf:'ovate',arr:'alternate',flower:'#d81b6a',petals:3,stem:'#6b4a2b'}
};
const PROF={ovate:t=>Math.sin(Math.PI*Math.pow(t,.72))*.4,oval:t=>Math.sin(Math.PI*t)*.33,elliptic:t=>Math.sin(Math.PI*t)*.3,oblong:t=>Math.pow(Math.sin(Math.PI*t),.6)*.24,lanceolate:t=>Math.sin(Math.PI*Math.pow(t,.8))*.16,linear:t=>Math.pow(Math.sin(Math.PI*t),.35)*.055};
function outline(pr,L,teeth=0){const R=[],Lf=[];for(let i=0;i<=26;i++){const t=i/26;let w=pr(t)*L;if(teeth&&i%2&&i<26)w+=teeth*L;R.push(w.toFixed(1)+' '+(-t*L).toFixed(1));Lf.push((-w).toFixed(1)+' '+(-t*L).toFixed(1));}return 'M0 0L'+R.join('L')+'L'+Lf.reverse().join('L')+'Z';}
function leafSVG(d,L,fill,st){
  if(d.leaf==='palmate'){const a=[-68,-34,0,34,68],s=[.55,.82,1,.82,.55];return a.map((r,i)=>`<path d="${outline(PROF.ovate,L*s[i])}" transform="rotate(${r})" fill="${fill}" stroke="${st}"/><path d="M0 0V${-L*s[i]*.92}" transform="rotate(${r})" stroke="${st}" stroke-width=".9" opacity=".7"/>`).join('');}
  if(d.leaf==='scale'){let g=`<path d="M0 0V${-L}" stroke="${fill}" stroke-width="2.4"/>`;for(let i=1;i<10;i++){const y=-L*i/10,sd=i%2?1:-1;g+=`<path d="M0 ${y}l${sd*L*.18} ${-L*.14}" stroke="${fill}" stroke-width="1.6"/>`;}return g;}
  const pr=PROF[d.leaf]||PROF.ovate;let g='';
  if(d.edge)g+=`<path d="${outline(pr,L*1.04,d.serrate?.02:0)}" fill="${d.edge}"/>`;
  g+=`<path d="${outline(pr,L,d.serrate&&!d.edge?.02:0)}" fill="${fill}" stroke="${st}"${d.edge?' transform="scale(.86 .95)"':''}/>`;
  if(d.variegated)g+=`<path d="${outline(pr,L*.82)}" fill="#f3f1e6" opacity=".85" transform="translate(0 ${-L*.06}) scale(.7 1)"/>`;
  if(d.leaf!=='linear'){g+=`<path d="M0 0V${-L*.95}" stroke="${st}" stroke-width=".9" opacity=".8"/>`;for(let i=1;i<5;i++){const y=-L*i/5.5,w=pr(i/5.5)*L*.7;g+=`<path d="M0 ${y}l${w} ${-L*.1}M0 ${y}l${-w} ${-L*.1}" stroke="${st}" stroke-width=".6" opacity=".6"/>`;}}
  return g;
}
function flowerSVG(d,x,y,s=1){
  if(!d.flower)return '';
  if(d.spike){let g='';for(let i=0;i<7;i++){const yy=y+i*11*s,w=(6-i*.4)*s;g+=`<ellipse cx="${x-w}" cy="${yy}" rx="${4*s}" ry="${3*s}" fill="${d.flower}" stroke="#00000030"/><ellipse cx="${x+w}" cy="${yy}" rx="${4*s}" ry="${3*s}" fill="${d.flower}" stroke="#00000030"/>`;}return g;}
  const n=d.petals||0;
  if(n<2){let g='';for(let i=0;i<9;i++){const a=i*2.4,r=9*s*Math.sqrt(i/9);g+=`<circle cx="${x+Math.cos(a)*r}" cy="${y+Math.sin(a)*r}" r="${3.6*s}" fill="${d.flower}" stroke="#00000030"/>`;}return g;}
  if(n===2)return `<path d="M${x} ${y}c${-14*s} ${-4*s} ${-16*s} ${-20*s} ${-4*s} ${-22*s}c${6*s} 0 ${6*s} ${12*s} ${4*s} ${22*s}z" fill="${d.flower}" stroke="#00000030"/><path d="M${x} ${y}c${12*s} ${2*s} ${20*s} ${12*s} ${14*s} ${18*s}c${-6*s} ${4*s} ${-14*s} ${-6*s} ${-14*s} ${-18*s}z" fill="${d.flower}" stroke="#00000030"/>`;
  if(n===3){let g='';for(let i=0;i<3;i++)g+=`<path d="M${x} ${y}c${-12*s} ${-8*s} ${-12*s} ${-28*s} 0 ${-30*s}c${12*s} ${2*s} ${12*s} ${22*s} 0 ${30*s}z" fill="${d.flower}" stroke="#00000030" transform="rotate(${i*120} ${x} ${y})"/>`;return g+`<circle cx="${x}" cy="${y}" r="${3*s}" fill="#f6efd2"/>`;}
  let g='';for(let i=0;i<n;i++)g+=`<ellipse cx="${x}" cy="${y-9*s}" rx="${5.7*s}" ry="${9.3*s}" fill="${d.flower}" stroke="#00000035" transform="rotate(${i*360/n} ${x} ${y})"/>`;
  return g+`<circle cx="${x}" cy="${y}" r="${3.5*s}" fill="#f2d36b"/>`;
}
/* the plant drawing alone, in a 400×540 box; returns markup and anchor points of each part */
function plantDrawing(d){
  const cx=200,LF=d.leafColor||'#5d8a3a',ST='#2f4a24',SC=d.stem||'#4b6b2b',L=d.leaf==='linear'?62:d.leaf==='scale'?60:d.leaf==='palmate'?78:74,top=110;
  let g=`<path d="M${cx-60} 470h120" stroke="#cbbf9e" stroke-width="2" stroke-dasharray="4 5"/><path d="M${cx} 470q4 30 -2 66" stroke="#8a7350" stroke-width="3" fill="none"/>`+[[-26,20,488],[22,18,494],[-18,16,510],[16,14,516]].map(([a,b,y])=>`<path d="M${cx} ${y}q${a*.5} ${b*.3} ${a} ${b}" stroke="#8a7350" stroke-width="1.3" fill="none"/>`).join('');
  g+=`<path d="M${cx} 470C${cx-8} 380 ${cx+10} 260 ${cx} ${top+20}" stroke="${SC}" stroke-width="${d.leaf==='scale'?4:3.2}" fill="none" stroke-linecap="round"/>`;
  const nodes=d.leaf==='scale'?[420,360,300,240,180]:d.leaf==='linear'?[430,395,360,325,290,255,220,185]:[420,350,280,210];
  nodes.forEach((y,i)=>{const sc=1-i*.09;if(d.arr==='opposite')g+=`<g transform="translate(${cx} ${y}) rotate(58)">${leafSVG(d,L*sc,LF,ST)}</g><g transform="translate(${cx} ${y}) rotate(-58)">${leafSVG(d,L*sc,LF,ST)}</g>`;else{const s=i%2?-1:1;g+=`<g transform="translate(${cx} ${y}) rotate(${s*52})">${leafSVG(d,L*sc,LF,ST)}</g>`;}});
  if(d.fruit)g+=`<path d="M${cx} 300q-28 6 -36 26" stroke="${SC}" stroke-width="1.6" fill="none"/><circle cx="${cx-38}" cy="338" r="13" fill="${d.fruit}"/>`;
  g+=flowerSVG(d,cx,top+(d.spike?-6:4),1.15);
  const leafY=d.leaf==='linear'?325:280,lx=cx+Math.sin(58*Math.PI/180)*L*.55*(d.arr==='opposite'?1:1),ly=leafY-Math.cos(58*Math.PI/180)*L*.55;
  return {g,pts:{flower:[cx,d.flower?top+4:top+20],leaf:[lx,ly],stem:[cx+2,385],root:[cx,505],fruit:d.fruit?[cx-38,338]:null}};
}
const wrapT=(t,n=24)=>{const w=String(t).split(/\s+/),out=[];let l='';for(const x of w){if((l+' '+x).trim().length>n&&l){out.push(l);l=x;}else l=(l+' '+x).trim();}if(l)out.push(l);return out.slice(0,3);};
function labelledPlate(p){
  const d=DRAW[p.id]||DRAW.carissa,{g,pts}=plantDrawing(d),m=p.morph||{},c=p.chars||{};
  const labs=[];
  labs.push(['flower','Flower',c['Flower color']||'Not recorded on the slide']);
  if(pts.fruit&&/fruit/i.test(c['Parts collected']||''))labs.push(['fruit','Fruit','Collected with the specimen']);
  labs.push(['leaf','Leaf shape',m['Leaf shape']]);
  labs.push(['leaf','Leaf arrangement',m['Leaf arrangement']+(m['Leaf type']?' · '+m['Leaf type']:'')]);
  labs.push(['leaf','Venation',m['Venation']]);
  labs.push(['stem','Stem / growth form',m['Growth form']]);
  labs.push(['root','Root',/root/i.test(c['Parts collected']||'')?'Collected with roots':'Root system']);
  const n=labs.length,y0=70,y1=520;let out='';
  labs.forEach(([k,t,v],i)=>{const ty=y0+i*(y1-y0)/(n-1),[px,py]=pts[k];const lines=wrapT(v||'—');
    out+=`<path d="M${px} ${py}C${px+60} ${py} 280 ${ty} 300 ${ty}H306" stroke="#8b8a76" stroke-width=".8" fill="none"/><circle cx="${px}" cy="${py}" r="3" fill="#10291a"/><circle cx="306" cy="${ty}" r="2" fill="#10291a"/>`+
    `<text x="314" y="${ty+3}" font-family="JetBrains Mono,monospace" font-size="9.5" letter-spacing="1" fill="#4f8a12">${esc(t.toUpperCase())}</text>`+lines.map((l,j)=>`<text x="314" y="${ty+17+j*13}" font-family="Inter Tight,Arial" font-size="11.5" fill="#10291a">${esc(l)}</text>`).join('');});
  return `<svg viewBox="0 0 480 560" role="img" aria-label="Labelled drawing of ${esc(p.sci)}"><rect width="480" height="560" rx="10" fill="#fbf8ee"/><text x="20" y="30" font-family="Georgia,serif" font-style="italic" font-size="17" fill="#10291a">${esc(p.sci)}</text><text x="20" y="47" font-family="JetBrains Mono,monospace" font-size="9" letter-spacing="1.4" fill="#6a7a6f">${esc(p.family.split(' ')[0].toUpperCase())} · SCHEMATIC, NOT TO SCALE</text><g transform="translate(-40 14)">${g}</g>${out.replace(/(<path d="M)([\d.]+) ([\d.]+)C([\d.]+)/g,(m0,a,x,y,x2)=>`${a}${(+x-40).toFixed(1)} ${(+y+14).toFixed(1)}C${(+x2-40).toFixed(1)}`).replace(/<circle cx="([\d.]+)" cy="([\d.]+)" r="3"/g,(m0,x,y)=>`<circle cx="${(+x-40).toFixed(1)}" cy="${(+y+14).toFixed(1)}" r="3"`)}</svg>`;
}

/* ================= hero scenes (SVG fallback for the Mossline film) ================= */
function frond(x,y,s,r,c){let g=`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 0Q6 -40 2 -80" stroke="${c}" stroke-width="2.4" fill="none"/>`;for(let i=1;i<10;i++){const t=i/10,yy=-80*t,xx=6*Math.sin(t*2.6),l=16*(1-t*.75);g+=`<path d="M${xx} ${yy}q${l*.6} ${-l*.6} ${l} ${-l*.25}M${xx} ${yy}q${-l*.6} ${-l*.6} ${-l} ${-l*.25}" stroke="${c}" stroke-width="${3.6-t*2}" stroke-linecap="round" fill="none"/>`;}return g+'</g>';}
function tree(x,y,s,c1,c2){return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-4 0Q-2 -40 -10 -70M2 0Q4 -36 14 -64" stroke="#5b4a39" stroke-width="7" fill="none"/>${[[-30,-78,30],[0,-96,36],[30,-80,30],[-12,-118,28],[18,-112,26],[-40,-100,22],[40,-104,22]].map(([a,b,r],i)=>`<circle cx="${a}" cy="${b}" r="${r}" fill="${i%2?c1:c2}"/>`).join('')}</g>`;}
const SKY=`<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0f2ef"/><stop offset=".6" stop-color="#e2e6e3"/><stop offset="1" stop-color="#d6dbd8"/></linearGradient><radialGradient id="sun" cx=".5" cy=".28" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><linearGradient id="rk2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a39d91"/><stop offset=".5" stop-color="#6f695e"/><stop offset="1" stop-color="#37332d"/></linearGradient><linearGradient id="ms2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a6c95e"/><stop offset="1" stop-color="#4f7a2c"/></linearGradient><linearGradient id="gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#86ad4e"/><stop offset="1" stop-color="#2f5524"/></linearGradient></defs><rect width="1600" height="900" fill="url(#sk)"/><rect width="1600" height="900" fill="url(#sun)"/>`;
const BPAL=['#d81b6a','#e94b8f','#c2185b','#f06aa5','#f39c4a','#f7e3ec','#9c3fb3','#ff5f7e'];
function bush(cx,cy,rx,ry,n,seed,pal=BPAL,leafy=.35){let x0=seed,r=()=>(x0=(x0*16807)%2147483647)/2147483647,g='';
  for(let i=0;i<n;i++){const a=r()*Math.PI*2,d=Math.sqrt(r()),x=cx+Math.cos(a)*rx*d,y=cy+Math.sin(a)*ry*d;
    if(r()<leafy)g+=`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(6+r()*5).toFixed(1)}" ry="${(3.5+r()*2).toFixed(1)}" fill="${r()<.5?'#3f6b2a':'#5a8a36'}" transform="rotate(${(r()*180)|0} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
    else{const c=pal[(r()*pal.length)|0],rr=5+r()*7;g+=`<path d="M${x.toFixed(1)} ${(y-rr).toFixed(1)}q${(rr*.9).toFixed(1)} ${(rr*.4).toFixed(1)} ${(rr*.55).toFixed(1)} ${(rr*1.3).toFixed(1)}q${(-rr*.55).toFixed(1)} ${(rr*.35).toFixed(1)} ${(-rr*1.1).toFixed(1)} 0q${(-rr*.35).toFixed(1)} ${(-rr*.9).toFixed(1)} ${(rr*.55).toFixed(1)} ${(-rr*1.3).toFixed(1)}z" fill="${c}" stroke="#00000018"/>`;}}
  return g;}
function cascade(x,y,len,dir,seed){let g='',x0=seed,r=()=>(x0=(x0*16807)%2147483647)/2147483647;
  g+=`<path d="M${x} ${y}q${dir*20} ${len*.4} ${dir*6} ${len}" stroke="#5b4630" stroke-width="2.5" fill="none"/>`;
  for(let i=0;i<len/12;i++){const t=i*12/len,xx=x+dir*(20*Math.sin(t*Math.PI)*.8)+(r()-.5)*20,yy=y+t*len;g+=bush(xx,yy,16*(1-t*.5),10,4,seed+i*7);}
  return g;}
function sceneBack(){
  return SKY+`<image href="img/hero-alley.webp" x="0" y="0" width="1600" height="900" preserveAspectRatio="xMidYMid slice"/><defs><linearGradient id="mistTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef1ee" stop-opacity=".97"/><stop offset=".28" stop-color="#eef1ee" stop-opacity=".88"/><stop offset=".5" stop-color="#eef1ee" stop-opacity=".25"/><stop offset=".7" stop-color="#eef1ee" stop-opacity="0"/></linearGradient></defs><rect width="1600" height="900" fill="url(#mistTop)"/>`;
}
function sceneFront(){
  return `<image href="img/spray-full.webp" x="-200" y="30" width="720" height="480" preserveAspectRatio="xMinYMin meet"/><image href="img/spray-full.webp" x="-1800" y="30" width="720" height="480" preserveAspectRatio="xMinYMin meet" transform="scale(-1 1)"/>`;
}
function sceneLandPhoto(){
  return `<image href="img/hero-houses.webp" x="0" y="0" width="1600" height="900" preserveAspectRatio="xMidYMid slice"/><defs><linearGradient id="mistL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#eef1ee" stop-opacity=".55"/><stop offset=".4" stop-color="#eef1ee" stop-opacity="0"/></linearGradient></defs><rect width="1600" height="900" fill="url(#mistL)"/>`;
}
function sceneLand(){
  let g=SKY;
  g+=`<g opacity=".35"><use href="#rockB" x="260" y="150" width="150" height="152"/><use href="#rockA" x="1150" y="110" width="110" height="125"/></g>`;
  g+=`<path d="M0 470C200 440 420 450 600 470 820 446 1060 440 1600 470V900H0Z" fill="#c6d0c3"/>`;
  g+=`<path d="M0 520C160 480 330 470 470 430 520 418 580 420 640 440 820 480 1000 470 1200 456 1380 446 1500 470 1600 490V900H0Z" fill="#9fb48f"/>`;
  g+=`<g transform="translate(544 430)"><path d="M-4 0Q-6 -24 -18 -40M2 0Q4 -26 16 -44" stroke="#5b4a39" stroke-width="6" fill="none"/>${[[-26,-48,24],[0,-60,28],[26,-50,24],[-10,-74,20],[14,-72,20]].map(([a,b,r],i)=>`<circle cx="${a}" cy="${b}" r="${r}" fill="${i%2?'#8fa07a':'#738a62'}"/>`).join('')}</g>`;
  g+=`<path d="M1296 640Q1300 560 1298 520" stroke="#6b5a45" stroke-width="9" fill="none"/>`+tree(1298,560,1.15,'#5f8a3a','#4b7a2e')+`<circle cx="1280" cy="470" r="7" fill="#e3d36a"/><circle cx="1318" cy="488" r="7" fill="#d9c95a"/>`;
  g+=`<path d="M0 600C220 560 420 556 620 590 760 612 900 604 1060 580 1260 552 1440 566 1600 590V900H0Z" fill="url(#gr)"/>`;
  g+=`<g transform="translate(930 0)"><rect x="-26" y="640" width="52" height="18" rx="3" fill="#7d8478"/><path d="M0 640V300" stroke="#9aa196" stroke-width="7"/><path d="M-6 640V300" stroke="#cdd2ca" stroke-width="1.5"/><g transform="rotate(-16 0 296)"><rect x="-34" y="282" width="68" height="20" fill="#2f4152"/><path d="M-34 292h68M-12 282v20M12 282v20" stroke="#5b7490" stroke-width="1"/></g>`+bush(0,380,46,40,90,23)+bush(-10,470,40,50,80,31)+bush(8,560,34,50,60,37)+`</g>`;
  g+=`<g>${[[200,548],[226,540],[250,552],[212,560],[240,566],[186,566],[262,538]].map(([x,y])=>`<path d="M${x} ${y+30}Q${x-2} ${y+14} ${x} ${y}" stroke="#4d6b34" stroke-width="2" fill="none"/><g>${[0,72,144,216,288].map(a=>`<ellipse cx="${x}" cy="${y-6}" rx="5" ry="8" fill="#e86fa8" transform="rotate(${a} ${x} ${y})"/>`).join('')}<circle cx="${x}" cy="${y}" r="3" fill="#b0306a"/></g>`).join('')}</g>`;
  for(let i=0;i<9;i++)g+=frond(1060+i*12,690,1.5+(i%3)*.2,-50+i*12,['#5d7d5a','#4f6e4c','#7a9a74'][i%3]);
  for(let i=0;i<10;i++)g+=frond(20+i*22,920,2.4,-30+i*7,['#3f6b2a','#4f7d32'][i%2]);
  for(let i=0;i<10;i++)g+=frond(1420+i*20,930,2.6,-40+i*9,['#3f6b2a','#4f7d32'][i%2]);
  return g;
}


/* ================= scroll story ================= */
const story=$('#story'),stage=$('#stage'),cam=$('#cam'),camF=$('#camF'),cv=$('#cv'),video=$('#push'),plateImg=$('#plate'),cut=$('#cut');
const sBack=$('#backWrap'),sFront=$('#frontWrap'),sLand=$('#phLand'),flash=$('#flash');
const L0=$('#L0'),L1=$('#L1'),L2=$('#L2'),L3=$('#L3'),L4=$('#L4'),heroCopy=$('#heroCopy'),h1=$('#h1'),h1span=$('#h1ln span'),hud=$('#hud'),capEl=$('#cap'),hint=$('#hint'),heroCta=$('#heroCta'),fog=$('#fog');
const rocks=[$('#rk1'),$('#rk3')].map(el=>({el,x:+el.dataset.x,y:+el.dataset.y,d:+el.dataset.d}));
const vWords=$$('#vH span'),vChip=$('#vChip'),vP=$('#vP'),pols=$$('.pol');
const acct=$('#acct');{const hd=acct.querySelector('.acct-h'),ht=hd.textContent.trim();hd.remove();const body=acct.textContent.trim();acct.innerHTML=`<b class="acct-h">${ht.split(/\s+/).map(w=>`<span>${esc(w)}</span>`).join(' ')}</b>`+body.split(/\s+/).map(w=>`<span>${esc(w)}</span>`).join(' ');}const aWords=[...acct.querySelectorAll('span')];
const hsEls=$$('.hs'),cred=$('#cred'),ccard=$('#ccard'),cnum=$('#cnum'),feats=$$('#feats a'),progI=$('#progI'),spark=$('#spark');
/* sparkline = real cumulative collection dates */
{const dates=S.map(p=>new Date(p.date).toISOString().slice(0,10)).sort();const d0=new Date(dates[0]),d1=new Date(dates[dates.length-1]),span=(d1-d0)||1;
 const pts=dates.map((d,i)=>[((new Date(d)-d0)/span*214).toFixed(1),(62-(i+1)/dates.length*54).toFixed(1)]);
 spark.setAttribute('points','0,62 '+pts.map(q=>q.join(',')).join(' '));
 $('#sparkDots').innerHTML=pts.filter((_,i)=>i===5||i===8).map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="2.4" fill="#fff"/>`).join('')+`<circle cx="${pts[pts.length-1][0]}" cy="${pts[pts.length-1][1]}" r="3.4" fill="#7cb342"/>`;}
let spLen=0;try{spLen=spark.getTotalLength()}catch(e){spLen=300}spark.style.strokeDasharray=spLen;spark.style.strokeDashoffset=spLen;

let sp=0,mx=0,my=0,sx=0,sy=0,last=performance.now(),vid=false;
addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});

/* --- video frame cache (Mossline film, used when its assets are reachable) --- */
const FPS=24;let NF=121,frames=[],cached=0,shown=-1,want=0,busy=false;
const A={video:"https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261106_025717_906b686d-9a9a-4dea-bab4-ae2454f8390e.mp4",
plate:"https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261106_031618_8ce6dca1-972d-429d-8d13-bf0691c37848.png&w=2400&q=88",
cut:"https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261106_031657_baaa3380-5ece-482a-a623-a1838fd7653c.png&w=2400&q=90",
sprite:"https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261106_025635_82593f6a-1cf7-41c1-94ac-96fb89ebfd1a.png&w=2400&q=85"};
const ctx=cv.getContext('2d');
function sizeCanvas(){const r=Math.min(devicePixelRatio||1,1.5);cv.width=Math.round(cv.clientWidth*r);cv.height=Math.round(cv.clientHeight*r);shown=-1;drawWant();}
function nearest(t){if(frames[t])return t;for(let k=1;k<NF;k++){if(frames[t-k])return t-k;if(frames[t+k])return t+k;}return -1;}
function drawWant(){
  if(!vid||busy)return;const i=nearest(want);if(i<0||i===shown)return;busy=true;
  createImageBitmap(frames[i]).then(bm=>{const cw=cv.width,ch=cv.height,bw=bm.width,bh=bm.height,s=Math.max(cw/bw,ch/bh);
    ctx.drawImage(bm,(cw-bw*s)/2,(ch-bh*s)/2,bw*s,bh*s);shown=i;bm.close();busy=false;if(nearest(want)!==shown)drawWant();}).catch(()=>{busy=false});
}
function fallbackToSVG(){vid=false;stage.classList.remove('vid');try{video.removeAttribute('src');video.load()}catch(e){}}
function initVideo(){
  const go=()=>{
    NF=Math.max(2,Math.round(video.duration*FPS));frames=new Array(NF);
    const g=document.createElement('canvas');g.width=1600;g.height=900;const gx=g.getContext('2d');
    const grab=(i,q,cb)=>{try{gx.drawImage(video,0,0,1600,900);g.toBlob(b=>{if(b&&!frames[i]){frames[i]=b;cached++;}if(i===want||i===0)drawWant();cb&&cb();},'image/jpeg',q);}catch(e){fallbackToSVG();}};
    grab(0,.9);
    if('requestVideoFrameCallback' in HTMLVideoElement.prototype){
      const cb=(now,meta)=>{const i=Math.min(NF-1,Math.round(meta.mediaTime*FPS));if(i>0&&!frames[i])grab(i,.86);if(!video.ended)video.requestVideoFrameCallback(cb);};
      video.requestVideoFrameCallback(cb);video.play().catch(()=>stepSeek(1));
    }else stepSeek(1);
    function stepSeek(i){if(i>=NF)return;video.addEventListener('seeked',()=>grab(i,.86,()=>stepSeek(i+1)),{once:true});video.currentTime=Math.min(i/FPS,video.duration-.01);}
  };
  if(video.readyState>=2)go();else video.addEventListener('loadeddata',go,{once:true});
  video.addEventListener('error',fallbackToSVG,{once:true});
}
plateImg.onload=()=>{vid=true;stage.classList.add('vid');cut.src=A.cut;$('#sp1').src=$('#sp3').src=A.sprite;video.preload='auto';video.src=A.video;sizeCanvas();initVideo();};
plateImg.onerror=()=>{};
/* remote Mossline film disabled: the hero now uses the group's own photographs */

/* --- hero layout --- */
function layoutHero(){
  const W=stage.clientWidth,H=stage.clientHeight;
  if(W<821){heroCopy.style.top='';h1.style.fontSize='';return;}
  const bw=W*1.06,bh=H*1.12,k=Math.max(bw/1600,bh/900);
  const fernTop=-.09*H+(bh-900*k)/2+228*k+.06*H;
  let fs=Math.min(104,72*k);h1.style.fontSize=fs+'px';
  const lw=h1span.offsetWidth;if(lw>W*.86){fs*=W*.86/lw;h1.style.fontSize=fs+'px';}
  heroCopy.style.top=(fernTop+.5*fs-heroCopy.offsetHeight)+'px';
}
layoutHero();addEventListener('resize',()=>{layoutHero();if(vid)sizeCanvas();});document.fonts&&document.fonts.ready.then(layoutHero);

if($('#pgrid'))$('#pgrid').innerHTML=['carissa','bougainvillea','rosemary','guava','fig','periwinkle','basil','citrus','coleus','eucalyptus','tamarix','breynia'].map(id=>`<img src="img/t/${id}-whole.webp" srcset="img/t/${id}-whole.webp 360w, img/m/${id}-whole.webp 760w" sizes="(max-width:820px) 34vw, 25vw" alt="">`).join('');
const LAND=(()=>{const d=DRAW.periwinkle,{g,pts}=plantDrawing(d),X=511,Y=60,K=1.445;let grid='';for(let x=0;x<=1600;x+=80)grid+=`<path d="M${x} 0V900" stroke="#e8e2cf"/>`;for(let y=0;y<=900;y+=80)grid+=`<path d="M0 ${y}H1600" stroke="#e8e2cf"/>`;
  const P={};for(const k of['flower','leaf','stem','root'])P[k]=[X+pts[k][0]*K,Y+pts[k][1]*K];
  return {svg:`<rect width="1600" height="900" fill="#f7f3e6"/>${grid}<g transform="translate(${X} ${Y}) scale(${K})">${g}</g>`,P};})();
sLand.innerHTML=LAND.svg;
function placeHS(){const r=sLand.getBoundingClientRect(),st=stage.getBoundingClientRect(),k=Math.max(r.width/1600,r.height/900),ox=r.left-st.left+(r.width-1600*k)/2,oy=r.top-st.top+(r.height-900*k)/2;
  hsEls.forEach(e=>{const q=LAND.P[e.dataset.part];if(!q)return;e.style.left=(ox+q[0]*k-11)+'px';e.style.top=(oy+q[1]*k-11)+'px';});}
const vis=(el,on)=>{el.style.visibility=on?'visible':'hidden'};
function frame(now){
  requestAnimationFrame(frame);
  if(document.body.classList.contains('dview'))return;
  const dt=Math.min(64,now-last);last=now;
  const r=story.getBoundingClientRect();if(r.bottom<-50){navSolid(true);return;}
  const p=clamp(-r.top/(story.offsetHeight-innerHeight));
  sp+=(p-sp)*(1-Math.pow(.86,dt/16.7));if(Math.abs(p-sp)<.0002)sp=p;
  sx+=(mx-sx)*.06;sy+=(my-sy)*.06;
  navSolid(solEl.getBoundingClientRect().top<80);
  const vp=ease(seg(sp,.05,.70));want=Math.round(vp*(NF-1));if(vid)drawWant();
  const ct=`translate3d(${-sx*18}px,${-sy*12+(1-vp)*innerHeight*.06}px,0) scale(${1+.02*(1-vp)})`;cam.style.transform=ct;camF.style.transform=ct;
  if(vid){
    const ho=shown<0?0:(shown===0?seg(sp,.06,.105):1);
    plateImg.style.opacity=camF.style.opacity=1-ho;vis(plateImg,ho<1);vis(camF,ho<1);flash.style.opacity=0;
  }else{
    const z=1+ease(seg(vp,0,1))*.35,isl=1;
    sBack.style.transformOrigin='46% 66%';sBack.style.transform=`scale(${z})`;sFront.style.transform=`scale(${1+(z-1)*1.6})`;sBack.style.opacity=sFront.style.opacity=isl;
    camF.style.opacity=1;vis(camF,isl>0);vis(sBack,isl>0);
    const lo=0;sLand.style.opacity=lo;sLand.style.transform=`scale(${1.2-.2*ease(seg(vp,.4,1))})`;vis(sLand,lo>0);
    flash.style.opacity=Math.sin(Math.PI*seg(vp,.36,.66))*.9;
  }
  const h=seg(sp,.02,.1);
  heroCopy.style.transform=`translate3d(${-sx*10}px,${-h*80-sy*6}px,0) scale(${1+h*.12})`;heroCopy.style.filter=`blur(${h*14}px)`;heroCopy.style.opacity=1-h;
  hud.style.transform=`translate3d(${sx*26}px,${sy*18-h*40}px,0)`;hud.style.opacity=1-seg(sp,.02,.08);
  const ch=1-seg(sp,.01,.05);capEl.style.opacity=hint.style.opacity=heroCta.style.opacity=ch;heroCta.style.pointerEvents=ch<.5?'none':'auto';
  if(ch<.5)$('#sug').classList.remove('on');
  vis(L0,h<1);vis(L1,h<1);
  const fp=seg(sp,.02,.2),fe=fp*fp;
  rocks.forEach(o=>{o.el.style.transform=`translate3d(${o.x*fp*70+sx*-24*o.d}vw,${o.y*fp*60+sy*-16*o.d}vh,0) scale(${1+fe*1.6*o.d})`;o.el.style.filter=`blur(${fe*5*o.d}px)`;vis(o.el,fp<1);});
  const fg=ease(seg(sp,.38,.47));vis(fog,fg>0);fog.style.opacity=fg;fog.style.transform=`translate3d(${(fg-1)*18+sx*-10}vw,${sy*-6}px,0)`;
  const vIn=seg(sp,.16,.27),vOut=seg(sp,.34,.42);vis(L2,vIn>0&&vOut<1);
  if(vIn>0&&vOut<1){const vn=vWords.length;vWords.forEach((w,i)=>{const k=clamp(vIn*1.6-i*(vn>9?.6/vn:.08));w.style.transform=`translate3d(0,${(1-k)*30-vOut*60}px,0)`;w.style.filter=`blur(${(1-k)*12+vOut*14}px)`;w.style.opacity=k*(1-vOut);});
    const o=clamp(vIn*2-.6)*(1-vOut);[vChip,vP].forEach(e=>{e.style.opacity=o;e.style.transform=`translateY(${-vOut*50}px)`;});
    pols.forEach((e,i)=>{const k=ease(clamp(vIn*1.4-i*.12)),dx=(i<2?-1:1);e.style.opacity=k*(1-vOut);e.style.transform=`translate3d(${dx*(1-k)*-60+sx*dx*-20}px,${(1-k)*50-vOut*80+sy*-14}px,0) rotate(var(--r)) scale(${.9+.1*k+vOut*.15})`;e.style.filter=`blur(${vOut*10}px)`;});}
  const aIn=seg(sp,.45,.55),aOut=seg(sp,.63,.68);vis(L3,aIn>0&&aOut<1);
  if(aIn>0&&aOut<1){placeHS();const n=aWords.length;aWords.forEach((w,i)=>{const k=clamp(aIn*2.2-i/n*1.2);w.style.opacity=(.15+.85*k)*(1-aOut);w.style.filter=`blur(${(1-k)*6+aOut*10}px)`;});
    hsEls.forEach((e,i)=>{const k=seg(sp,.49+i*.02,.53+i*.02);e.style.transform=`translate3d(${sx*-30}px,${sy*-20}px,0) scale(${k*(1-aOut)})`;});}
  const sIn=seg(sp,.41,.51),cIn=ease(seg(sp,.42,.54));vis(L4,sIn>0||cIn>0);
  if(sIn>0||cIn>0){cred.style.opacity=sIn;cred.style.transform=`translateY(${(1-sIn)*30}px)`;cred.style.filter=`blur(${(1-sIn)*8}px)`;
    ccard.style.opacity=cIn;ccard.style.transform=`translate3d(${sx*-14}px,${(1-cIn)*60+sy*-10}px,0) rotateY(${sx*8}deg) rotateX(${-sy*8}deg)`;
    cnum.textContent=Math.round(12*seg(sp,.45,.6));spark.style.strokeDashoffset=spLen*(1-seg(sp,.46,.62));
    feats.forEach((a,i)=>{const k=ease(seg(sp,.45+i*.025,.51+i*.025));a.style.opacity=k;a.style.transform=`translateX(${(1-k)*40}px)`;});}
  progI.style.transform=`scaleX(${sp})`;
}
{const L=$('#phLand');const go=()=>{if(L.dataset.src){L.srcset=L.dataset.srcset;L.src=L.dataset.src;delete L.dataset.src;}};addEventListener('scroll',()=>{if(scrollY>innerHeight*.6)go();},{passive:true});addEventListener('load',()=>setTimeout(go,2500));}
requestAnimationFrame(frame);
hsEls.forEach(e=>e.querySelector('.dot').addEventListener('click',ev=>{ev.stopPropagation();const on=!e.classList.contains('on');hsEls.forEach(x=>x.classList.remove('on'));if(on)e.classList.add('on');}));
feats.forEach(a=>a.addEventListener('click',()=>{feats.forEach(x=>x.classList.remove('on'));a.classList.add('on');}));
const nav=$('#nav'),solEl=$('#sol');function navSolid(on){nav.classList.toggle('solid',on||document.body.classList.contains('dview'));}


/* ================= menus & members ================= */
const specLinks=S.map(p=>`<a href="#plant-${p.id}"><i class="sci" style="font-style:italic">${esc(p.sci)}</i></a>`).join('');
$('#ddSpec').innerHTML=specLinks;$('#ddSpec').style.maxHeight='70vh';$('#ddSpec').style.overflow='auto';$('#sheetSpec').innerHTML=S.map(p=>`<a href="#plant-${p.id}"><i>${esc(p.sci)}</i><small>${esc(p.common)}</small></a>`).join('');
$('#cgrid').innerHTML=S.map(p=>`<a href="#plant-${p.id}" title="${esc(p.sci)}"><img src="img/t/${p.id}-sheet.webp" alt="${esc(p.sci)} — herbarium specimen" loading="lazy"></a>`).join('');
$('#mlist').innerHTML=S.map(p=>`<a href="#plant-${p.id}" lang="ar" title="${esc(p.sci)}">${esc(p.ar)}</a>`).join('');

/* ================= search & grid ================= */
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ًͯ-ْـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي');
const flat=o=>o?Object.values(o).join(' '):'';
S.forEach(p=>{p._n=norm([p.sci,p.sciAlt,p.common,p.arCommon,p.synonym,p.ar,p.student,p.id].join(' '));p._x=norm([p.family,p.habit,flat(p.morph),flat(p.habitat),flat(p.chars),p.place,p.uses.join(' ')].join(' '));});
function search(q){const t=norm(q).split(/\s+/).filter(Boolean);if(!t.length)return S.slice();
  return S.map(p=>{let sc=0;for(const k of t){if(p._n.includes(k))sc+=10;else if(p._x.includes(k))sc+=1;else return null;}return [p,sc];}).filter(Boolean).sort((a,b)=>b[1]-a[1]).map(r=>r[0]);}
const state={q:'',f:'all'},libQ=$('#libQ'),grid=$('#grid');
const F=[['all','All'],['Tree','Trees'],['Shrub','Shrubs'],['Herb','Herbs']];
$('#filters').innerHTML=F.map(([k,l])=>`<button class="fbtn" data-f="${k}" aria-pressed="${k==='all'}">${l} <small>${k==='all'?S.length:S.filter(p=>p.habit===k).length}</small></button>`).join('');
function setF(f){state.f=f;$$('#filters .fbtn').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===f));renderGrid();}
$('#filters').addEventListener('click',e=>{const b=e.target.closest('.fbtn');if(b)setF(b.dataset.f);});
$$('.dd [data-f]').forEach(a=>a.addEventListener('click',()=>setF(a.dataset.f)));
libQ.addEventListener('input',()=>{state.q=libQ.value;renderGrid();});
const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target);}}),{rootMargin:'0px 0px -6% 0px'});
const observe=r=>r.querySelectorAll('.sc,.reveal').forEach((el,i)=>{el.style.transitionDelay=(i%3)*70+'ms';io.observe(el);});
function card(p){return `<article class="sc"><div class="who" lang="ar">${esc(p.ar)}</div>
 <a class="trio" href="#plant-${p.id}" aria-label="${esc(p.sci)}">${KINDS.map(([k,l])=>`<figure><img src="${timg(p,k)}" alt="${esc(p.sci)} — ${l}" loading="lazy" decoding="async" width="120" height="160"><figcaption>${l}</figcaption></figure>`).join('')}</a>
 <h3>${esc(p.sci)}</h3><div class="meta"><span><b>${esc(p.common)}</b> · ${esc(p.family)}</span><span>${esc(p.date)}</span></div>
 <a class="btn" href="#plant-${p.id}">Explore plant <b>›</b></a></article>`;}
function renderGrid(){
  let r=search(state.q);if(state.f!=='all')r=r.filter(p=>p.habit===state.f);
  $('#count').textContent=`${r.length} of ${S.length} specimens`+(state.q.trim()?` · “${state.q.trim()}”`:'');
  grid.innerHTML=r.length?r.map(card).join(''):`<div class="empty"><h3>No specimen found</h3><p>Nothing matches “${esc(state.q)}”. Try a scientific name such as <b>Ficus</b>, a family such as <b>Lamiaceae</b>, a student's name, or an Arabic name such as <b>ريحان</b>.</p><button class="btn" style="margin:16px auto 0" id="clr">Show all specimens <b>›</b></button></div>`;
  const c=$('#clr');c&&c.addEventListener('click',()=>{libQ.value=state.q='';setF('all');});
  observe(grid);
}
renderGrid();

/* hero search suggestions */
const heroQ=$('#heroQ'),sug=$('#sug');let sugIdx=-1,sugList=[];
function renderSug(){const q=heroQ.value.trim();if(!q){sug.classList.remove('on');return;}
  sugList=search(q).slice(0,6);sugIdx=-1;
  sug.innerHTML=sugList.length?sugList.map(p=>`<a href="#plant-${p.id}" role="option"><img src="${timg(p,'whole')}" alt="" loading="lazy"><span><b class="sci" style="font-style:italic;font-weight:400">${esc(p.sci)}</b><small>${esc(p.common)} · ${esc(p.ar)}</small></span></a>`).join(''):`<div class="none">No specimen matches “${esc(q)}”. Try <b>Lamiaceae</b>, <b>fig</b> or <b>جهنمية</b>.</div>`;
  sug.classList.add('on');}
heroQ.addEventListener('input',renderSug);
heroQ.addEventListener('keydown',e=>{const a=[...sug.querySelectorAll('a')];if(!a.length)return;if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();sugIdx=(sugIdx+(e.key==='ArrowDown'?1:-1)+a.length)%a.length;a.forEach((x,i)=>x.classList.toggle('act',i===sugIdx));}if(e.key==='Escape')sug.classList.remove('on');});
$('#heroForm').addEventListener('submit',e=>{e.preventDefault();sug.classList.remove('on');if(sugIdx>=0&&sugList[sugIdx]){location.hash='plant-'+sugList[sugIdx].id;return;}libQ.value=state.q=heroQ.value;renderGrid();goSection('specimens');});
document.addEventListener('click',e=>{if(!e.target.closest('#heroForm'))sug.classList.remove('on');});
$$('#feats [data-focus]').forEach(a=>a.addEventListener('click',()=>setTimeout(()=>libQ.focus({preventScroll:true}),400)));

/* stats */
{let done=false;const st=$$('#stats b');st[2].dataset.to=new Set(S.map(p=>p.family.split(' ')[0])).size;
 const chk=()=>{if(done||document.body.classList.contains('dview'))return;if($('#sol').getBoundingClientRect().top<innerHeight*.6){done=true;const t0=performance.now();const tick=n=>{const k=ease(clamp((n-t0)/1600));st.forEach(b=>b.textContent=Math.round(+b.dataset.to*k));if(k<1)requestAnimationFrame(tick);};requestAnimationFrame(tick);}};addEventListener('scroll',chk,{passive:true});chk();}

/* ================= specimen page ================= */
const dl=o=>o?`<dl>${Object.entries(o).map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`:'';
let cur=null,lbI=0;
function renderDetail(p){
  cur=p;const i=S.indexOf(p),prev=S[(i-1+S.length)%S.length],next=S[(i+1)%S.length];
  $('#detail').innerHTML=`<div class="wrap">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="#top">Home</a>›<a href="#specimens">Herbarium documentation</a>›<span>Specimen ${i+1} of ${S.length}</span></nav>
  <div class="dhead"><div><span class="chip">${esc(p.family)}</span><h1 style="margin-top:14px">${esc(p.sci)}</h1>
   <div class="sub">${esc(p.common)} · <span lang="ar">${esc(p.arCommon)}</span>${p.sciAlt?` · also <i>${esc(p.sciAlt)}</i>`:''}${p.synonym?` · synonym <i>${esc(p.synonym)}</i>`:''}</div></div>
   <div class="byline"><small>${p.coordinator?'Group coordinator':'Collected by'}</small><b lang="ar">${esc(p.ar)}</b><small>${esc(p.student)}</small></div></div>
  <div class="photos">${KINDS.map(([k,l],j)=>`<button data-i="${j}" aria-label="Enlarge: ${l}"><img src="${mimg(p,k)}" decoding="async" alt="${esc(p.sci)} — ${l}"><span>${l}</span><i>⤢</i></button>`).join('')}</div>
  <section class="dplate"><div>${labelledPlate(p)}</div><div><h2>Labelled drawing</h2><p>A simple schematic of ${esc(p.common)} built from the specimen's documentation on the slides.</p><ol><li><b>Flower:</b> ${esc((p.chars||{})['Flower color']||'Not recorded on the slide')}</li><li><b>Leaf:</b> ${esc(p.morph['Leaf shape']||'')}</li><li><b>Arrangement:</b> ${esc(p.morph['Leaf arrangement']||'')}</li><li><b>Venation:</b> ${esc(p.morph['Venation']||'')}</li><li><b>Stem / growth form:</b> ${esc(p.morph['Growth form']||'')}</li></ol></div></section>
  <div class="slides">
   <section class="slide"><h2>Herbarium specimen</h2>
    <h3>Collection information</h3>${dl({'Student name':p.student,'Collector':p.collector,'Place of collection':p.place,'Date of collection':p.date})}
    <h3>Environmental conditions</h3>${dl(p.env)}
    <h3>Plant characteristics</h3>${dl(p.chars)}
   </section>
   <section class="slide"><h2>Plant documentation</h2>
    <h3>Botanical identification</h3>${dl(Object.assign({'Plant family':p.family,'Botanical name':p.sci},p.sciAlt?{'Also known as':p.sciAlt}:{},p.synonym?{'Synonym':p.synonym}:{},{'Common name':p.common}))}
    <h3>Morphological characteristics</h3>${dl(p.morph)}
    <h3>Habitat &amp; medicinal uses</h3>${dl(p.habitat)}
    <h3>Medicinal uses</h3><ul>${p.uses.map(u=>`<li>${esc(u)}</li>`).join('')}</ul>
    ${p.warn?`<div class="warn"><b>Safety</b>${esc(p.warn)}</div>`:''}
    ${p.note?`<div class="idnote"><b>Identification note</b>${esc(p.note)}</div>`:''}
   </section>
  </div>
  <nav class="pn" aria-label="More specimens"><a href="#plant-${prev.id}"><small>← Previous specimen</small><b>${esc(prev.sci)}</b></a><a href="#plant-${next.id}"><small>Next specimen →</small><b>${esc(next.sci)}</b></a></nav></div>`;
  $$('.photos button').forEach(b=>b.addEventListener('click',()=>openLb(+b.dataset.i)));
}
const lb=$('#lb');
function openLb(i){lbI=(i+3)%3;$('#lbImg').src=img(cur,KINDS[lbI][0]);$('#lbImg').alt=cur.sci+' — '+KINDS[lbI][1];$('#lbCap').textContent=`${cur.sci} · ${KINDS[lbI][1]} (${lbI+1}/3)`;lb.classList.add('on');$('#lbX').focus();}
const closeLb=()=>lb.classList.remove('on');
$('#lbX').addEventListener('click',closeLb);$('#lbP').addEventListener('click',()=>openLb(lbI-1));$('#lbN').addEventListener('click',()=>openLb(lbI+1));
lb.addEventListener('click',e=>{if(e.target===lb)closeLb();});
addEventListener('keydown',e=>{if(!lb.classList.contains('on'))return;if(e.key==='Escape')closeLb();if(e.key==='ArrowRight')openLb(lbI+1);if(e.key==='ArrowLeft')openLb(lbI-1);});

/* ================= router ================= */
const DEF_TITLE=document.title;
function goSection(id){const el=document.getElementById(id);if(el)requestAnimationFrame(()=>el.scrollIntoView());}
function route(){
  closeLb();const h=decodeURIComponent(location.hash.slice(1));
  if(h.startsWith('plant-')&&byId[h.slice(6)]){const p=byId[h.slice(6)];renderDetail(p);document.body.classList.add('dview');navSolid(true);scrollTo(0,0);document.title=`${p.sci} — Botanical World`;return;}
  const was=document.body.classList.contains('dview');document.body.classList.remove('dview');document.title=DEF_TITLE;
  if(!h||h==='top'){scrollTo(0,0);return;}
  if(document.getElementById(h))goSection(h);else if(was)scrollTo(0,0);
}
addEventListener('hashchange',route);route();
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const h=a.getAttribute('href').slice(1);if(h&&('#'+h)===location.hash&&!h.startsWith('plant-')){e.preventDefault();route();}closeSheet();});
const sheet=$('#sheet'),burger=$('#burger');
function closeSheet(){sheet.classList.remove('open');burger.setAttribute('aria-expanded','false');sheet.setAttribute('aria-hidden','true');}
burger.addEventListener('click',()=>{sheet.classList.add('open');burger.setAttribute('aria-expanded','true');sheet.setAttribute('aria-hidden','false');});
$('#sheetX').addEventListener('click',closeSheet);sheet.addEventListener('click',e=>{if(e.target===sheet)closeSheet();});
observe(document);
}
