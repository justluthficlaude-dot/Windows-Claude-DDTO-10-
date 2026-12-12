'use strict';
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
function el(tag,cls,html){const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tick=ms=>new Promise(r=>setTimeout(r,ms));

/* ---- jembatan ke Android: selalu mengembalikan objek {ok,...} ---- */
const N=new Proxy({},{get:(_,k)=>(...a)=>{
  let r;try{r=window.Android[k](...a)}catch(e){return {ok:false,err:String(e)}}
  if(typeof r!=='string')return r;
  try{return JSON.parse(r)}catch{return r}
}});
function fileUrl(p){return window.__fileUrl?window.__fileUrl(p):'file://'+p.split('/').map(encodeURIComponent).join('/')}

/* ---- unduhan ---- */
const DL={cb:{},start(url,dest,onprog){
  const id='d'+Date.now()+Math.random().toString(36).slice(2,6);
  return new Promise((res,rej)=>{DL.cb[id]={onprog,res,rej};N.download(url,dest,id)});
}};
window.__dl=(id,got,total,done,err)=>{
  const c=DL.cb[id];if(!c)return;
  if(err){delete DL.cb[id];c.rej(new Error(err));return}
  c.onprog&&c.onprog(got,total);
  if(done){delete DL.cb[id];c.res()}
};

/* ---- ikon (SVG kecil buatan sendiri) ---- */
const LOGO=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><linearGradient id="lgx" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#19c2ff"/><stop offset="1" stop-color="#5b3dff"/></linearGradient></defs><rect width="512" height="512" rx="116" fill="url(#lgx)"/><rect x="64" y="86" width="384" height="300" rx="28" fill="#fff"/><path d="M64 114a28 28 0 0 1 28-28h328a28 28 0 0 1 28 28v30H64z" fill="#0b2a6f"/><circle cx="102" cy="115" r="8" fill="#ff5f8f"/><circle cx="130" cy="115" r="8" fill="#ffd166"/><circle cx="158" cy="115" r="8" fill="#5be3a1"/><rect x="100" y="172" width="150" height="88" rx="14" fill="#19c2ff"/><rect x="266" y="172" width="150" height="88" rx="14" fill="#5b3dff" transform="rotate(3 341 216)"/><rect x="100" y="276" width="150" height="88" rx="14" fill="#ff5f8f" transform="rotate(-3 175 320)"/><rect x="266" y="280" width="150" height="88" rx="14" fill="#ffd166"/><circle cx="400" cy="394" r="68" fill="#0b2a6f" stroke="#fff" stroke-width="12"/><text x="400" y="418" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="68" text-anchor="middle" fill="#fff">10</text></svg>`;
const IC={
  logo:LOGO,
  kb:'<svg viewBox="0 0 32 32"><rect x="2" y="8" width="28" height="17" rx="2" fill="#fff" stroke="#6a7686"/><g fill="#6a7686"><rect x="5" y="11" width="3" height="3"/><rect x="10" y="11" width="3" height="3"/><rect x="15" y="11" width="3" height="3"/><rect x="20" y="11" width="3" height="3"/><rect x="25" y="11" width="3" height="3"/><rect x="8" y="20" width="16" height="3"/></g></svg>',
  mouse:'<svg viewBox="0 0 32 32"><path d="M9 3l0 22 6-5 4 9 4-1.8-4-8.6 8-.6z" fill="#fff" stroke="#222" stroke-width="1.6"/></svg>',
  trash:'<svg viewBox="0 0 32 32"><path d="M8 9h16l-1.5 18h-13z" fill="#cfd8e3" stroke="#6a7686"/><rect x="6" y="6" width="20" height="3" fill="#8794a5"/><rect x="13" y="3" width="6" height="3" fill="#8794a5"/></svg>',
  shield:'<svg viewBox="0 0 32 32"><path d="M16 3l11 4v8c0 7-5 11-11 14C10 26 5 22 5 15V7z" fill="#2ea043"/><path d="M11 16l4 4 7-8" stroke="#fff" stroke-width="3" fill="none"/></svg>',
  pulse:'<svg viewBox="0 0 32 32"><rect x="3" y="5" width="26" height="22" fill="#fff" stroke="#6a7686"/><path d="M5 18h6l3-8 4 14 3-6h6" stroke="#0078d7" stroke-width="2" fill="none"/></svg>',
  term:'<svg viewBox="0 0 32 32"><rect x="2" y="5" width="28" height="22" rx="2" fill="#0c0c0c" stroke="#777"/><path d="M7 12l5 4-5 4" stroke="#fff" stroke-width="2" fill="none"/><path d="M15 21h9" stroke="#fff" stroke-width="2"/></svg>',
  globe:'<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="13" fill="#2b8be0"/><path d="M3 16h26M16 3c-6 6-6 20 0 26M16 3c6 6 6 20 0 26" stroke="#fff" stroke-width="1.6" fill="none"/></svg>',
  studio:'<svg viewBox="0 0 32 32"><rect x="2" y="2" width="28" height="28" rx="7" fill="#d97757"/><path d="M16 7l2.2 6.8L25 16l-6.8 2.2L16 25l-2.2-6.8L7 16l6.8-2.2z" fill="#fff"/></svg>',
  folder:'<svg viewBox="0 0 32 32"><path d="M2 6h10l3 3h15v18H2z" fill="#e8b830"/><path d="M2 11h28v16H2z" fill="#fbd45c"/></svg>',
  file:(c='#6b7280')=>`<svg viewBox="0 0 32 32"><path d="M7 2h13l6 6v22H7z" fill="#fff" stroke="#8a8a8a"/><path d="M20 2v6h6" fill="#ddd" stroke="#8a8a8a"/><rect x="9" y="19" width="14" height="6" rx="1" fill="${c}"/></svg>`,
  image:'<svg viewBox="0 0 32 32"><rect x="3" y="5" width="26" height="22" fill="#fff" stroke="#7a7a7a"/><path d="M5 25l7-9 5 6 4-4 6 7z" fill="#3aa655"/><circle cx="22" cy="11" r="3" fill="#f5b400"/></svg>',
  pc:'<svg viewBox="0 0 32 32"><rect x="3" y="5" width="26" height="17" rx="1" fill="#3a8ee6" stroke="#1d5fa8"/><rect x="12" y="23" width="8" height="3" fill="#888"/><rect x="8" y="26" width="16" height="2" fill="#666"/></svg>',
  drive:'<svg viewBox="0 0 32 32"><rect x="3" y="10" width="26" height="14" rx="2" fill="#cfd4da" stroke="#8a9199"/><rect x="6" y="19" width="14" height="2" fill="#4a5058"/><circle cx="25" cy="20" r="1.5" fill="#3ab54a"/></svg>',
  notepad:'<svg viewBox="0 0 32 32"><rect x="6" y="3" width="20" height="26" rx="2" fill="#fff" stroke="#5aa0e0"/><rect x="6" y="3" width="20" height="5" fill="#5aa0e0"/><path d="M10 14h12M10 18h12M10 22h8" stroke="#8aa" stroke-width="1.4"/></svg>',
  photos:'<svg viewBox="0 0 32 32"><rect x="2" y="4" width="28" height="24" rx="2" fill="#2a6fd6"/><path d="M4 26l8-10 6 7 4-4 6 7z" fill="#9fd0ff"/><circle cx="23" cy="11" r="3" fill="#ffe27a"/></svg>',
  settings:'<svg viewBox="0 0 32 32"><g fill="#8a95a3"><circle cx="16" cy="16" r="9"/><rect x="14" y="2" width="4" height="6"/><rect x="14" y="24" width="4" height="6"/><rect x="2" y="14" width="6" height="4"/><rect x="24" y="14" width="6" height="4"/><rect x="14" y="2" width="4" height="6" transform="rotate(45 16 16)"/><rect x="14" y="24" width="4" height="6" transform="rotate(45 16 16)"/><rect x="14" y="2" width="4" height="6" transform="rotate(-45 16 16)"/><rect x="14" y="24" width="4" height="6" transform="rotate(-45 16 16)"/></g><circle cx="16" cy="16" r="4" fill="#fff"/></svg>',
  store:'<svg viewBox="0 0 32 32"><path d="M5 11h22l-2 16H7z" fill="#0f7bd6"/><path d="M11 11a5 5 0 0 1 10 0" fill="none" stroke="#0f7bd6" stroke-width="2.2"/><g fill="#fff"><rect x="11" y="15" width="4.5" height="4.5"/><rect x="16.5" y="15" width="4.5" height="4.5"/><rect x="11" y="20.5" width="4.5" height="4.5"/><rect x="16.5" y="20.5" width="4.5" height="4.5"/></g></svg>',
  app:'<svg viewBox="0 0 32 32"><rect x="3" y="5" width="26" height="22" rx="2" fill="#fff" stroke="#6a7686"/><rect x="3" y="5" width="26" height="5" fill="#3a8ee6"/></svg>',
  search:'<svg viewBox="0 0 16 16"><circle cx="6.5" cy="6.5" r="4.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10 10l5 5" stroke="currentColor" stroke-width="1.6"/></svg>',
  wifi:(l=4)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 9a15 15 0 0 1 20 0" opacity="${l>=4?1:.3}"/><path d="M5 12.5a10.5 10.5 0 0 1 14 0" opacity="${l>=3?1:.3}"/><path d="M8.2 16a6 6 0 0 1 7.6 0" opacity="${l>=2?1:.3}"/><circle cx="12" cy="19.5" r="1.2" fill="currentColor" opacity="${l>=1?1:.3}"/></svg>`,
  nowifi:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 9a15 15 0 0 1 20 0M5 12.5a10.5 10.5 0 0 1 14 0M8.2 16a6 6 0 0 1 7.6 0" opacity=".35"/><path d="M4 4l16 16"/></svg>',
  bat:p=>`<svg viewBox="0 0 24 24"><rect x="2" y="7" width="18" height="10" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.5"/><rect x="21" y="10" width="2" height="4" fill="currentColor"/><rect x="3.5" y="8.5" width="${Math.max(1,15*p/100)}" height="7" fill="currentColor"/></svg>`,
  ac:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 4h18v13h-7l-4 4v-4H3z"/></svg>',
  power:'<svg viewBox="0 0 24 24"><path d="M12 3v9M6.5 6.5a8 8 0 1 0 11 0"/></svg>',
  menu:'<svg viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18"/></svg>',
  user:'<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
  docs:'<svg viewBox="0 0 24 24"><path d="M6 3h8l4 4v14H6zM14 3v4h4"/></svg>',
  pics:'<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14"/><path d="M4 18l5-6 4 4 3-3 4 5"/></svg>',
  gear:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/></svg>',
  min:'<svg viewBox="0 0 10 10"><path d="M0 5.5h10"/></svg>',
  max:'<svg viewBox="0 0 10 10"><rect x=".5" y=".5" width="9" height="9"/></svg>',
  rest:'<svg viewBox="0 0 10 10"><rect x=".5" y="2.5" width="7" height="7"/><path d="M2.5 2.5v-2h7v7h-2"/></svg>',
  cls:'<svg viewBox="0 0 10 10"><path d="M0 0l10 10M10 0L0 10"/></svg>',
  cut:'<svg viewBox="0 0 24 24" fill="none" stroke="#333" stroke-width="1.6"><circle cx="6" cy="18" r="3"/><circle cx="18" cy="18" r="3"/><path d="M8 16L18 3M16 16L6 3"/></svg>',
  copy:'<svg viewBox="0 0 24 24" fill="none" stroke="#333" stroke-width="1.6"><rect x="8" y="8" width="12" height="13"/><path d="M5 16V3h11"/></svg>',
  paste:'<svg viewBox="0 0 24 24" fill="none" stroke="#333" stroke-width="1.6"><rect x="4" y="5" width="16" height="17"/><rect x="8" y="2" width="8" height="5" fill="#fff"/></svg>',
  del:'<svg viewBox="0 0 24 24" fill="none" stroke="#c42b1c" stroke-width="1.8"><path d="M5 5l14 14M19 5L5 19"/></svg>',
  ren:'<svg viewBox="0 0 24 24" fill="none" stroke="#333" stroke-width="1.6"><path d="M3 18l3-1L19 4l-2-2L4 15z"/></svg>',
  newf:'<svg viewBox="0 0 24 24"><path d="M2 6h8l2 2h10v12H2z" fill="#fbd45c" stroke="#c9981a"/><path d="M17 11v6M14 14h6" stroke="#2a8a2a" stroke-width="2"/></svg>',
  info:'<svg viewBox="0 0 24 24" fill="none" stroke="#333" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7v1"/></svg>',
  all:'<svg viewBox="0 0 24 24" fill="none" stroke="#333" stroke-width="1.6"><rect x="4" y="4" width="16" height="16"/><path d="M8 12l3 3 5-6"/></svg>',
  list:'<svg viewBox="0 0 24 24" fill="none" stroke="#333" stroke-width="1.6"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
  grid:'<svg viewBox="0 0 24 24" fill="none" stroke="#333" stroke-width="1.6"><rect x="4" y="4" width="7" height="7"/><rect x="13" y="4" width="7" height="7"/><rect x="4" y="13" width="7" height="7"/><rect x="13" y="13" width="7" height="7"/></svg>',
  share:'<svg viewBox="0 0 24 24" fill="none" stroke="#333" stroke-width="1.6"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.5 10.5l7-4M8.5 13.5l7 4"/></svg>',
  refresh:'<svg viewBox="0 0 24 24" fill="none" stroke="#333" stroke-width="1.8"><path d="M20 12a8 8 0 1 1-3-6.2M20 4v5h-5"/></svg>'
};
const EXT_COL={zip:'#d4a017',rar:'#d4a017','7z':'#d4a017',txt:'#6b7280',md:'#6b7280',json:'#d97706',pdf:'#dc2626',apk:'#3ddc84',ddto:'#7c3aed',mp3:'#db2777',wav:'#db2777',mp4:'#0ea5e9',mkv:'#0ea5e9',doc:'#2563eb',docx:'#2563eb',xls:'#16a34a',xlsx:'#16a34a',html:'#ea580c',js:'#ca8a04',png:'#16a34a',jpg:'#16a34a'};
const IMG_EXT=['png','jpg','jpeg','gif','webp','bmp','svg'],TXT_EXT=['txt','md','json','csv','log','xml','html','htm','js','css','py','java','kt','ini','yml','yaml'];
const extOf=n=>{const i=n.lastIndexOf('.');return i>0?n.slice(i+1).toLowerCase():''};
const iconFor=(n,d)=>d?IC.folder:IMG_EXT.includes(extOf(n))?IC.image:IC.file(EXT_COL[extOf(n)]);

/* ---- format ---- */
function fmtSize(b){if(b<1024)return b+' B';const u=['KB','MB','GB','TB'];let i=-1;do{b/=1024;i++}while(b>=1024&&i<3);return (b<10?b.toFixed(1):Math.round(b))+' '+u[i]}
const p2=n=>String(n).padStart(2,'0');
function fmtDate(ms){const d=new Date(ms);return `${p2(d.getDate())}/${p2(d.getMonth()+1)}/${d.getFullYear()} ${p2(d.getHours())}.${p2(d.getMinutes())}`}
const baseName=p=>p.slice(p.lastIndexOf('/')+1);
const dirName=p=>p.slice(0,p.lastIndexOf('/'));
const joinP=(a,b)=>a.replace(/\/$/,'')+'/'+b;

/* ---- pengaturan tersimpan ---- */
const WALLS=[
  'radial-gradient(ellipse at 70% 30%,#5fd0ff 0,transparent 38%),radial-gradient(ellipse at 20% 80%,#1a4bd6 0,transparent 55%),linear-gradient(135deg,#041a4a,#0a3fa8 55%,#1c7fd6)',
  'radial-gradient(ellipse at 30% 25%,#ff8ac0 0,transparent 40%),radial-gradient(ellipse at 80% 80%,#6a3dff 0,transparent 55%),linear-gradient(135deg,#1b0b3a,#4a1d7a)',
  'radial-gradient(ellipse at 60% 30%,#7bf0c0 0,transparent 40%),linear-gradient(135deg,#052a2a,#0b6b5a 60%,#18a58a)'
];
const WP_KEY='ddto10wall';
const CAT_URL='https://github.com/justluthficlaude-dot/Windows-Claude-DDTO-10-/raw/main/store/catalog.json';
const S={d:{accent:'#0078d7',bar:'dark',wall:0,wallCustom:false,wallFit:'cover',lang:'id',sndOn:true,sndUi:false,sndOff:[],vol:70,sndScheme:'klasik',autoLock:5,autoUpdate:true,clock24:true,vMouse:true,blockTouch:true,useVkb:true,autoKb:true,mouseSpeed:1.8,aiMode:'free',aiModel:'claude-sonnet-5-5',aiKey:'',catalog:CAT_URL},
  load(){try{Object.assign(S.d,JSON.parse(localStorage.getItem('ddto10')||'{}'))}catch{}},
  save(){try{localStorage.setItem('ddto10',JSON.stringify(S.d))}catch{}},
  wallData(){try{return localStorage.getItem(WP_KEY)||''}catch{return''}},
  setWall(u){localStorage.setItem(WP_KEY,u)},
  clearWall(){S.d.wallCustom=false;try{localStorage.removeItem(WP_KEY)}catch{}},
  apply(){
    const r=document.documentElement,d=$('#desk'),c=S.d.wallCustom&&S.wallData();
    r.style.setProperty('--accent',S.d.accent);document.body.dataset.bar=S.d.bar;
    d.style.backgroundImage=c?`url('${c}')`:(WALLS[S.d.wall]||WALLS[0]);
    const f=S.d.wallFit;d.style.backgroundSize=!c?'cover':f==='fill'?'100% 100%':f==='fit'?'contain':f==='center'?'auto':f==='tile'?'auto':'cover';
    d.style.backgroundRepeat=c&&f==='tile'?'repeat':'no-repeat';d.style.backgroundColor='#06122e';
  }};
function openUrl(u){try{location.assign(u)}catch{window.open(u)}}

/* ---- toast, modal, menu ---- */
let toastT;
function toast(m){const t=$('#toast');t.textContent=m;t.style.display='block';clearTimeout(toastT);toastT=setTimeout(()=>t.style.display='none',3500)}
function modal({title,body,buttons=[{t:'OK',v:true,pri:true}],input}){
  return new Promise(res=>{
    const m=$('#modal');m.innerHTML='';
    const d=el('div','dlg');d.append(el('h3',null,esc(title||'')));
    const b=el('div','dbody');if(typeof body==='string')b.innerHTML=body;else if(body)b.append(body);
    let inp=null;if(input!=null){inp=el('input');inp.type='text';inp.value=input;b.append(inp)}
    d.append(b);const bt=el('div','dbtn');
    const close=v=>{m.classList.remove('open');m.innerHTML='';res(v)};
    for(const x of buttons){const k=el('button',x.pri?'pri':'',esc(x.t));k.onclick=()=>close(inp&&x.v===true?inp.value:x.v);bt.append(k)}
    d.append(bt);m.append(d);m.classList.add('open');
    if(inp){inp.focus();inp.select();inp.onkeydown=e=>{if(e.key==='Enter')close(inp.value);if(e.key==='Escape')close(false)}}
  });
}
const askText=(title,val)=>modal({title,input:val||'',buttons:[{t:'OK',v:true,pri:true},{t:'Batal',v:false}]});
const askYes=(title,text)=>modal({title,body:text,buttons:[{t:'Ya',v:true,pri:true},{t:'Tidak',v:false}]});
const info=(title,html)=>modal({title,body:html});

let cmEl=null;
function hideMenu(){if(cmEl){cmEl.remove();cmEl=null}}
function showMenu(x,y,items){
  hideMenu();const m=el('div','cm');
  for(const it of items){
    if(!it){m.append(el('hr'));continue}
    const b=el('button',null,esc(it.t));b.disabled=!!it.dis;
    b.onclick=()=>{hideMenu();it.fn&&it.fn()};m.append(b);
  }
  document.body.append(m);cmEl=m;
  m.style.left=Math.max(2,Math.min(x,innerWidth-m.offsetWidth-2))+'px';
  m.style.top=Math.max(2,Math.min(y,innerHeight-m.offsetHeight-44))+'px';
}
document.addEventListener('pointerdown',e=>{if(cmEl&&!cmEl.contains(e.target))hideMenu()},true);

/* tahan lama = klik kanan (untuk layar sentuh) */
function longPress(node,fn){
  let t,sx,sy;
  node.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;sx=e.clientX;sy=e.clientY;clearTimeout(t);t=setTimeout(()=>fn({clientX:sx,clientY:sy,target:e.target,preventDefault(){}}),520)});
  const c=()=>clearTimeout(t);
  node.addEventListener('pointerup',c);node.addEventListener('pointercancel',c);
  node.addEventListener('pointermove',e=>{if(Math.hypot(e.clientX-sx,e.clientY-sy)>8)c()});
}
