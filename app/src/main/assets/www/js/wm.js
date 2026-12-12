'use strict';
/* ===== Jendela ===== */
const wins=[];let zTop=10,cascade=0;
const desk=$('#desk'),wlayer=$('#wins');

function createWindow(o){
  const vw=desk.clientWidth,vh=desk.clientHeight;
  const w=Math.min(o.w||780,vw-12),h=Math.min(o.h||470,vh-12);
  const e=el('div','win');
  e.innerHTML=`<div class="tb"><span class="ti"></span><span class="tt"></span><button class="b min">${IC.min}</button><button class="b max">${IC.max}</button><button class="b cls">${IC.cls}</button></div><div class="body"></div><i class="rs r"></i><i class="rs b"></i><i class="rs c"></i>`;
  const win={id:o.app+'#'+(++zTop),app:o.app,el:e,title:o.title,icon:o.icon,max:false,min:false,rest:null,onClose:o.onClose,body:$('.body',e)};
  $('.ti',e).innerHTML=o.icon;$('.tt',e).textContent=o.title;
  const off=(cascade++%6)*26;
  Object.assign(e.style,{width:w+'px',height:h+'px',left:Math.max(0,Math.min(vw-w,(vw-w)/2-60+off))+'px',top:Math.max(0,Math.min(vh-h,16+off))+'px'});
  wlayer.append(e);wins.push(win);
  win.setTitle=t=>{win.title=t;$('.tt',e).textContent=t;renderTasks()};
  const mx=$('.max',e);
  win.toggleMax=()=>{
    SND.play('max');win.max=!win.max;e.classList.toggle('max',win.max);mx.innerHTML=win.max?IC.rest:IC.max;
    if(win.max)win.rest={l:e.style.left,t:e.style.top,w:e.style.width,h:e.style.height};
    else if(win.rest)Object.assign(e.style,{left:win.rest.l,top:win.rest.t,width:win.rest.w,height:win.rest.h});
  };
  $('.min',e).onclick=()=>minimize(win);
  mx.onclick=win.toggleMax;
  $('.cls',e).onclick=()=>closeWin(win);
  e.addEventListener('pointerdown',()=>focusWin(win),true);
  /* geser lewat judul */
  const tb=$('.tb',e);
  tb.addEventListener('pointerdown',ev=>{
    if(ev.target.closest('.b'))return;
    let sx=ev.clientX,sy=ev.clientY,ox=e.offsetLeft,oy=e.offsetTop;
    if(win.max){win.toggleMax();ox=Math.max(0,sx-e.offsetWidth/2);oy=0;e.style.left=ox+'px';e.style.top='0px'}
    try{tb.setPointerCapture(ev.pointerId)}catch{}
    const mv=m=>{e.style.left=Math.max(-e.offsetWidth+80,Math.min(desk.clientWidth-80,ox+m.clientX-sx))+'px';e.style.top=Math.max(0,Math.min(desk.clientHeight-31,oy+m.clientY-sy))+'px'};
    const up=()=>{tb.removeEventListener('pointermove',mv);tb.removeEventListener('pointerup',up);tb.removeEventListener('pointercancel',up)};
    tb.addEventListener('pointermove',mv);tb.addEventListener('pointerup',up);tb.addEventListener('pointercancel',up);
  });
  tb.addEventListener('dblclick',ev=>{if(!ev.target.closest('.b'))win.toggleMax()});
  /* ubah ukuran */
  for(const k of ['r','b','c']){
    const h=$('.rs.'+k,e);
    h.addEventListener('pointerdown',ev=>{
      ev.stopPropagation();try{h.setPointerCapture(ev.pointerId)}catch{}
      const sx=ev.clientX,sy=ev.clientY,sw=e.offsetWidth,sh=e.offsetHeight;
      const mv=m=>{if(k!=='b')e.style.width=Math.max(260,sw+m.clientX-sx)+'px';if(k!=='r')e.style.height=Math.max(160,sh+m.clientY-sy)+'px'};
      const up=()=>{h.removeEventListener('pointermove',mv);h.removeEventListener('pointerup',up);h.removeEventListener('pointercancel',up)};
      h.addEventListener('pointermove',mv);h.addEventListener('pointerup',up);h.addEventListener('pointercancel',up);
    });
  }
  if(o.max||vw<1000)win.toggleMax();SND.play('open');
  focusWin(win);
  if(o.body)o.body(win.body,win);
  return win;
}
function focusWin(win){
  if(win.min){win.min=false;win.el.classList.remove('min')}
  win.el.style.zIndex=++zTop;
  wins.forEach(x=>x.el.classList.toggle('active',x===win));
  renderTasks();
}
function minimize(win){SND.play('min');win.min=true;win.el.classList.add('min');win.el.classList.remove('active');const t=[...wins].reverse().find(x=>!x.min);if(t)focusWin(t);else renderTasks()}
async function closeWin(win){
  if(win.onClose&&(await win.onClose())===false)return;SND.play('close');
  win.el.remove();wins.splice(wins.indexOf(win),1);
  const t=[...wins].reverse().find(x=>!x.min);if(t)focusWin(t);else renderTasks();
}
function activeWin(){return wins.find(w=>w.el.classList.contains('active'))}

/* ===== Aplikasi terdaftar ===== */
let pkgApps=[];
function appList(){
  const B=(id,name,icon,open)=>({id,name,icon,open,builtin:true});
  const base=[
    B('explorer',T('Penjelajah File'),IC.folder,()=>openExplorer()),
    B('studio','Claude Studios',IC.studio,()=>openStudio()),
    B('browser',T('Browser'),IC.globe,()=>{const w=wins.find(x=>x.app.startsWith('browser#'));w?focusWin(w):openBrowser()}),
    B('terminal',T('Terminal'),IC.term,()=>openTerminal()),
    B('ddtoparts','DDTOParts',IC.logo,()=>openFrame('ddtoparts','DDTOParts','apps/ddtoparts/index.html',IC.logo)),
    B('notepad','Notepad',IC.notepad,()=>openNotepad()),
    B('photos',T('Foto'),IC.photos,()=>openPhotos()),
    B('store','DDTO Store',IC.store,()=>openStore()),
    B('security',T('Keamanan DDTO'),IC.shield,()=>openSecurity()),
    B('taskmgr',T('Pengelola Tugas'),IC.pulse,()=>openTaskMgr()),
    B('trash',T('Tempat Sampah App'),IC.trash,()=>openTrash()),
    B('settings',T('Pengaturan'),IC.settings,()=>openSettings())
  ];
  const pk=pkgApps.filter(a=>!base.some(b=>b.id===a.id)).map(a=>{const ic=a.iconUrl?`<img src="${esc(a.iconUrl)}" alt="">`:IC.app;
    const app={id:a.id,name:a.name||a.id,pkg:true,entry:a.entry,icon:ic};
    app.open=()=>{const w=wins.find(x=>x.app===a.id);if(w){focusWin(w);return}guardOpen(app,()=>openFrame(a.id,a.name||a.id,a.url,ic))};return app});
  return base.concat(pk);
}
function launch(id){closeStart();closeFly();const a=appList().find(x=>x.id===id);if(a)a.open()}
function reloadPkgs(){const r=N.listApps();pkgApps=r&&r.ok?r.apps:[];renderStart();renderTasks();renderDesktop&&renderDesktop()}
function openFrame(id,title,url,icon){
  const ex=wins.find(w=>w.app===id);if(ex){focusWin(ex);return ex}
  return createWindow({app:id,title,icon:icon||IC.app,w:900,h:520,max:true,body:(b)=>{const f=el('iframe');f.src=url;f.allow='fullscreen';b.append(f)}});
}

/* ===== Taskbar ===== */
$('#startbtn').innerHTML=IC.logo;$('#searchic').innerHTML=IC.search;
const PINNED=['explorer','browser','studio','settings'];
function renderTasks(){
  const box=$('#tasks');box.innerHTML='';
  const apps=appList(),shown=new Set();
  const mk=(app,win)=>{
    const b=el('button','tbb',app.icon);b.title=app.name;
    if(win){b.classList.add('run');if(win.el.classList.contains('active'))b.classList.add('act')}
    b.onclick=()=>{closeStart();closeFly();
      if(!win)return app.open();
      if(win.min)focusWin(win);else if(win.el.classList.contains('active'))minimize(win);else focusWin(win)};
    box.append(b);
  };
  for(const id of PINNED){const a=apps.find(x=>x.id===id);if(!a)continue;shown.add(id);
    const w=wins.filter(x=>x.app===id);if(w.length)w.forEach(x=>mk(a,x));else mk(a,null)}
  for(const w of wins){if(shown.has(w.app))continue;
    const a=apps.find(x=>x.id===w.app)||{name:w.title,icon:w.icon,open(){}};mk(a,w)}
}
$('#showdesk').onclick=()=>{const any=wins.some(w=>!w.min);wins.forEach(w=>{w.min=any;w.el.classList.toggle('min',any);w.el.classList.remove('active')});if(!any&&wins.length)focusWin(wins[wins.length-1]);renderTasks()};

/* ===== Start ===== */
const startEl=$('#start');
function closeStart(){startEl.classList.remove('open');$('#searchin').value=''}
function renderStart(filter=''){
  const rail=$('#rail');rail.innerHTML='';
  const rb=(ic,t,fn)=>{const b=el('button',null,ic);b.title=t;b.onclick=fn;rail.append(b)};
  rb(IC.docs,T('Dokumen'),()=>{closeStart();openExplorer(rootPath+'/Documents')});
  rb(IC.pics,T('Gambar'),()=>{closeStart();openExplorer(rootPath+'/Pictures')});
  rb(IC.gear,T('Pengaturan'),()=>launch('settings'));
  rb(IC.power,T('Daya'),e=>{const r=e.currentTarget.getBoundingClientRect();showMenu(r.right,r.top-20,[{t:T('Kunci'),fn:()=>powerAction('lock')},{t:T('Keluar'),fn:()=>powerAction('signout')},null,...powerMenuItems()])});
  const list=$('#alist');list.innerHTML='';
  const apps=appList().filter(a=>a.name.toLowerCase().includes(filter.toLowerCase())).sort((a,b)=>a.name.localeCompare(b.name));
  let last='';
  for(const a of apps){
    const L=a.name[0].toUpperCase();if(L!==last){list.append(el('h4',null,L));last=L}
    const b=el('button','ai',a.icon+'<span>'+esc(a.name)+'</span>');b.onclick=()=>launch(a.id);list.append(b);
  }
  if(!apps.length)list.append(el('h4',null,'Tidak ada hasil'));
  const t=$('#tiles');t.innerHTML='';
  const grp=(name,tiles)=>{t.append(el('h3',null,name));const g=el('div','tgrid');
    for(const [id,wide] of tiles){const a=appList().find(x=>x.id===id);if(!a)continue;
      const b=el('button','tile'+(wide?' w':''),a.icon+'<span>'+esc(a.name)+'</span>');b.onclick=()=>launch(id);g.append(b)}
    t.append(g)};
  grp(T('Produktivitas'),[['studio',true],['ddtoparts'],['explorer'],['notepad'],['terminal']]);
  grp(T('Jelajahi'),[['browser',true],['store'],['security'],['settings']]);
  const wt=el('button','tile w','<span style="font-size:11px;opacity:.9">Wi-Fi</span><b id="tileWifi" style="font-size:15px;font-weight:600">-</b>');
  wt.style.background='#2d7d46';wt.onclick=()=>{closeStart();openFly('wifi')};t.append(wt);
}
function openStart(){closeFly();renderStart();startEl.classList.add('open')}
$('#startbtn').onclick=()=>startEl.classList.contains('open')?closeStart():openStart();
$('#searchin').addEventListener('focus',()=>{closeFly();renderStart($('#searchin').value);startEl.classList.add('open')});
$('#searchin').addEventListener('input',e=>{renderStart(e.target.value);startEl.classList.add('open')});
$('#searchin').addEventListener('keydown',e=>{if(e.key==='Enter'){const f=$('#alist .ai');if(f)f.click();e.target.blur()}});
document.addEventListener('pointerdown',e=>{
  if(startEl.classList.contains('open')&&!startEl.contains(e.target)&&!e.target.closest('#startbtn,#search'))closeStart();
  if(flyEl.classList.contains('open')&&!flyEl.contains(e.target)&&!e.target.closest('#tray'))closeFly();
},true);

/* ===== Flyout: Wi-Fi, kalender, pusat tindakan ===== */
const flyEl=$('#fly');let flyKind='',flyTimer=0;
function closeFly(){flyEl.classList.remove('open');flyKind='';clearInterval(flyTimer)}
function openFly(kind){
  if(flyKind===kind){closeFly();return}
  closeStart();flyKind=kind;flyEl.classList.add('open');clearInterval(flyTimer);
  const draw={wifi:drawWifi,cal:drawCal,ac:drawAc}[kind];draw();
  if(kind==='wifi')flyTimer=setInterval(()=>{if(flyKind==='wifi')drawWifi();else clearInterval(flyTimer)},4000);
}
const lvl=n=>Math.max(0,Math.min(4,n));
function drawWifi(){
  const wi=N.wifiInfo(),sc=N.wifiScan();
  flyEl.innerHTML='<div class="fh">Wi-Fi</div>';
  if(!wi||!wi.ok){flyEl.append(el('div','fh','Tidak bisa membaca status Wi-Fi.'));return}
  const list=sc&&sc.ok?sc.list.slice().sort((a,b)=>b.level-a.level):[];
  if(wi.connected){
    const row=el('button','fitem',IC.wifi(lvl(wi.level))+`<div><b>${esc(wi.ssid||'Wi-Fi tersambung')}</b><small>Tersambung${wi.internet?', ada Internet':', tanpa Internet'} · ${wi.speed||'?'} Mbps · ${esc(wi.ip||'')}</small></div>`);
    row.style.background='#ffffff14';row.onclick=()=>N.openWifiSettings();flyEl.append(row);
  }else flyEl.append(el('div','fh',wi.enabled?'<span style="color:#ccc;font-size:13px">Wi-Fi aktif, belum tersambung</span>':'<span style="color:#ccc;font-size:13px">Wi-Fi mati</span>'));
  if(!wi.locationGranted){
    const b=el('button','fbtn','Izinkan lokasi agar nama & daftar Wi-Fi tampil');b.onclick=()=>{N.requestLocation()};flyEl.append(b);
  }
  for(const n of list){if(wi.connected&&n.ssid===wi.ssid)continue;
    const b=el('button','fitem',IC.wifi(lvl(n.level))+`<div>${esc(n.ssid)}<small>${n.secure?'Aman':'Terbuka'}</small></div>`);b.onclick=()=>N.openWifiSettings();flyEl.append(b)}
  const hint=el('div','fh','<span style="color:#aaa;font-size:11px">Android tidak mengizinkan aplikasi menyambungkan Wi-Fi sendiri. Ketuk jaringan untuk membuka panel Wi-Fi asli.</span>');flyEl.append(hint);
  const s=el('button','fbtn','Pengaturan jaringan Android');s.onclick=()=>N.openWifiSettings();flyEl.append(s);
}
function drawCal(){
  const d=new Date(),y=d.getFullYear(),m=d.getMonth(),first=new Date(y,m,1).getDay(),days=new Date(y,m+1,0).getDate();
  const mn=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  let h=`<div class="bigclock">${p2(d.getHours())}.${p2(d.getMinutes())}</div><div class="fh">${['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'][d.getDay()]}, ${d.getDate()} ${mn[m]} ${y}</div><div class="cal"><table><tr>${['Mg','Sn','Sl','Rb','Km','Jm','Sb'].map(x=>'<th>'+x+'</th>').join('')}</tr><tr>`;
  for(let i=0;i<first;i++)h+='<td></td>';
  for(let i=1;i<=days;i++){if((first+i-1)%7===0&&i>1)h+='</tr><tr>';h+=`<td class="${i===d.getDate()?'today':''}">${i}</td>`}
  flyEl.innerHTML=h+'</tr></table></div>';
}
function drawAc(){
  const wi=N.wifiInfo();
  flyEl.innerHTML='<div class="fh">Pusat tindakan</div>';
  const qa=el('div','qa');
  const q=(ic,t,on,fn)=>{const b=el('button',on?'on':'',ic+'<span>'+t+'</span>');b.onclick=fn;qa.append(b)};
  q(IC.wifi(4),wi&&wi.connected?esc(wi.ssid||'Wi-Fi'):'Wi-Fi',wi&&wi.connected,()=>{closeFly();openFly('wifi')});
  q(IC.gear,'Semua pengaturan',false,()=>launch('settings'));
  q(IC.folder.replace('<svg','<svg style="width:20px;height:20px"'),'File',false,()=>launch('explorer'));
  q(IC.settings.replace('<svg','<svg style="width:20px;height:20px"'),S.d.bar==='dark'?'Taskbar gelap':'Taskbar terang',true,()=>{S.d.bar=S.d.bar==='dark'?'light':'dark';S.save();S.apply();drawAc()});
  q(IC.power,T('Kunci'),false,()=>powerAction('lock'));
  q(IC.power,T('Mulai ulang'),false,()=>powerAction('restart'));
  q(IC.power,T('Matikan'),false,()=>powerAction('shutdown'));
  q(IC.studio,'Mouse',typeof vOn!=='undefined'&&vOn,()=>{setMouse(!vOn);closeFly()});
  flyEl.append(qa);
}
$('#trayWifi').onclick=()=>openFly('wifi');$('#clock').onclick=()=>openFly('cal');$('#trayAc').onclick=()=>openFly('ac');
$('#trayAc').innerHTML=IC.ac;

/* ===== Tray: jam, Wi-Fi, baterai ===== */
function updateTray(){
  const d=new Date();
  $('#clock').innerHTML=`${S.d.clock24===false?d.toLocaleTimeString(locale(),{hour:'numeric',minute:'2-digit'}):p2(d.getHours())+'.'+p2(d.getMinutes())}<br>${p2(d.getDate())}/${p2(d.getMonth()+1)}/${d.getFullYear()}`;
}
function updateStatus(){
  const wi=N.wifiInfo();
  if(wi&&wi.ok){
    $('#trayWifi').innerHTML=wi.connected?IC.wifi(lvl(wi.level)):IC.nowifi;
    $('#trayWifi').title=wi.connected?('Tersambung: '+(wi.ssid||'Wi-Fi')):'Tidak tersambung';
    const tw=$('#tileWifi');if(tw)tw.textContent=wi.connected?(wi.ssid||'Tersambung'):'Tidak tersambung';
  }
  const b=N.batteryInfo();
  if(b&&b.ok){$('#trayBat').innerHTML=IC.bat(b.level);$('#trayBat').title='Baterai '+b.level+'%'+(b.charging?' (mengisi)':'')}
}
