'use strict';
/* ===== Sistem: Pengaturan, Keamanan DDTO, Pengelola Tugas, Tempat Penghapusan App, Pembaruan (OTA) ===== */
const OTA_BASE='https://github.com/justluthficlaude-dot/Windows-Claude-DDTO-10-/releases/download/latest/';
const verCmp=(a,b)=>{const x=String(a).split('.').map(Number),y=String(b).split('.').map(Number);for(let i=0;i<3;i++){const d=(x[i]||0)-(y[i]||0);if(d)return d>0?1:-1}return 0};
const nl=s=>String(s).replace(/\n/g,'<br>');

/* ---------- Riwayat keamanan ---------- */
const SEC={
  key:'ddto10sec',
  list(){try{return JSON.parse(localStorage.getItem(SEC.key)||'[]')}catch{return[]}},
  log(kind,msg){const l=SEC.list();l.unshift({t:Date.now(),k:kind,m:msg});try{localStorage.setItem(SEC.key,JSON.stringify(l.slice(0,150)))}catch{}},
  clear(){try{localStorage.removeItem(SEC.key)}catch{}}
};
/* Jendela peringatan: bunyi + judul merah. Jujur: ini peringatan, bukan sandbox. */
function secWarn(title,body,buttons,level){
  SND.play(level==='info'?'ding':'critical',true);
  const b=el('div',null,`<div style="display:flex;gap:12px"><div style="font-size:34px;line-height:1">${level==='info'?'ℹ️':'⚠️'}</div><div>${body}</div></div>`);
  return modal({title:'DDTO Security — '+title,body:b,buttons:buttons||[{t:'OK',v:true,pri:true}]});
}
/* pindai isi mini-app (hanya membaca teks, tidak menjalankan) */
const RISKS=[
  [/\bAndroid\s*\.\s*(execStart|delete|writeText|installPackage|installApp|uninstallApp|move|rename|copy)\b|window\.parent|top\.Android/,'Memanggil fungsi sistem langsung (file / perintah)','high'],
  [/\beval\s*\(|new\s+Function\s*\(/,'Menjalankan kode dinamis (eval)','mid'],
  [/\bfetch\s*\(|XMLHttpRequest|WebSocket|navigator\.sendBeacon/,'Mengakses internet','mid'],
  [/document\.cookie|localStorage|indexedDB/,'Menyimpan data di perangkat','low'],
  [/getUserMedia|geolocation|clipboard/,'Meminta kamera, mikrofon, lokasi atau papan klip','mid'],
  [/<script[^>]+src=["']https?:/i,'Memuat skrip dari internet','mid']
];
function scanApp(id,entry){
  const r=N.readAppFile(id,entry||'index.html');if(!r||!r.ok)return {found:[],level:'low',read:false};
  const found=RISKS.filter(x=>x[0].test(r.text)).map(x=>({m:x[1],l:x[2]}));
  const level=found.some(f=>f.l==='high')?'high':found.some(f=>f.l==='mid')?'mid':'low';
  return {found,level,read:true};
}
/* dipanggil sebelum mini-app dijalankan pertama kali */
async function guardOpen(app,go){
  const ap=S.d.approved||(S.d.approved={});
  if(ap[app.id]||app.builtin){go();return}
  const sc=scanApp(app.id,app.entry);
  const lines=sc.found.length?'<ul style="margin:6px 0 0 18px;padding:0">'+sc.found.map(f=>`<li>${esc(f.m)}</li>`).join('')+'</ul>':'<div>Tidak ditemukan perilaku yang mencolok.</div>';
  const lv={high:'TINGGI',mid:'SEDANG',low:'RENDAH'}[sc.level];
  const ok=await secWarn('Aplikasi baru',`<b>${esc(app.name||app.id)}</b> belum pernah dijalankan.<br>Tingkat perhatian: <b>${lv}</b><br>${lines}<br><small style="color:#666">Pemindaian hanya membaca kode, bukan jaminan keamanan. Jalankan hanya paket dari sumber yang kamu percaya.</small>`,
    [{t:'Jalankan',v:true,pri:true},{t:'Batal',v:false}],sc.level==='low'?'info':'warn');
  SEC.log(ok?'allow':'block',(ok?'Diizinkan: ':'Dibatalkan: ')+(app.name||app.id)+' ('+lv+')');
  if(ok){ap[app.id]=1;S.save();go()}
}

/* ---------- Tempat Penghapusan App ---------- */
const trashDir=()=>filesDir+'/trash';
function trashList(){
  const r=N.listDir(trashDir());if(!r||!r.ok)return[];
  return r.items.filter(i=>i.d).map(i=>{
    const m=N.readText(trashDir()+'/'+i.n+'/manifest.json',2e5);let man={};try{man=JSON.parse(m.text)}catch{}
    return {id:i.n,name:man.name||i.n,version:man.version||'?',when:i.m};
  });
}
async function removeApp(a){
  if(!await askYes(T('Copot'),`${T('Copot')} <b>${esc(a.name||a.id)}</b>? <small>(${T('Tempat Sampah App')})</small>`))return false;
  N.mkdir(trashDir());N.delete(trashDir()+'/'+a.id);
  const r=N.move(filesDir+'/apps/'+a.id,trashDir()+'/'+a.id);
  if(!r||!r.ok){toast((r&&r.err)||'Gagal');return false}
  wins.filter(w=>w.app===a.id).forEach(closeWin);
  if(S.d.approved)delete S.d.approved[a.id];S.save();
  SEC.log('info','Dihapus ke tempat sampah: '+(a.name||a.id));reloadPkgs();toast(T('Tempat Sampah App'));return true;
}
function openTrash(){
  const ex=wins.find(w=>w.app==='trash');if(ex){focusWin(ex);return ex}
  return createWindow({app:'trash',title:T('Tempat Sampah App'),icon:IC.trash,w:620,h:420,body(b,win){
    const draw=()=>{
      const l=trashList();b.innerHTML='<div class="st"><h2 style="font-weight:300;margin:0 0 8px">'+T('Tempat Sampah App')+'</h2></div>';const box=$('.st',b);
      if(!l.length)box.append(el('p',null,'<small>Kosong. Aplikasi yang dicopot dari Pengaturan akan masuk ke sini dan bisa dipulihkan.</small>'));
      for(const a of l){
        const row=el('div','app','<div style="width:40px">'+IC.app+'</div><div class="inf"><b>'+esc(a.name)+'</b><small>v'+esc(a.version)+'</small></div>');
        const rs=el('button','btn',T('Pulihkan')),dl=el('button','btn',T('Hapus permanen'));
        rs.onclick=()=>{N.delete(filesDir+'/apps/'+a.id);const r=N.move(trashDir()+'/'+a.id,filesDir+'/apps/'+a.id);if(r&&r.ok){toast(T('Pulihkan'));reloadPkgs();draw()}else toast((r&&r.err)||'Gagal')};
        dl.onclick=async()=>{if(await askYes(T('Hapus permanen'),esc(a.name)+'?')){N.delete(trashDir()+'/'+a.id);draw()}};
        row.append(rs,dl);box.append(row);
      }
      if(l.length){const e=el('button','btn',T('Kosongkan'));e.onclick=async()=>{if(await askYes(T('Kosongkan'),'?')){N.delete(trashDir());draw()}};box.append(e)}
    };draw();
  }});
}

/* ---------- Pembaruan sistem (OTA) ---------- */
let otaInfo=null,otaBusy=false;
async function fetchOta(){
  const dest=cacheDir+'/ota.json';N.delete(dest);
  await DL.start(OTA_BASE+'ota.json?t='+Date.now(),dest);
  const r=N.readText(dest,1e5);if(!r||!r.ok)throw new Error('Tidak bisa membaca ota.json');
  return JSON.parse(r.text);
}
async function checkUpdate(manual){
  if(otaBusy)return null;
  try{
    otaInfo=await fetchOta();
    const nv=verCmp(otaInfo.version,SYS_VER)>0,apk=otaInfo.apkCode>(N.appVersion().code||0);
    otaInfo.hasUi=nv;otaInfo.hasApk=apk;otaInfo.checked=Date.now();
    if((nv||apk)&&!manual){SND.play('notify');toast('Pembaruan DDTO 10 tersedia — buka Pengaturan > Pembaruan');SEC.log('info','Pembaruan tersedia: '+otaInfo.version)}
    return otaInfo;
  }catch(e){if(manual)toast('Gagal memeriksa: '+e.message);return null}
}
async function installUpdate(onprog){
  if(!otaInfo)return;otaBusy=true;
  try{
    if(otaInfo.hasApk){
      const dest=cacheDir+'/DDTO10-update.apk';N.delete(dest);
      await DL.start(otaInfo.apk,dest,onprog);
      SEC.log('info','Mengunduh APK '+otaInfo.version);
      const r=N.installApk(dest);if(r&&!r.ok)throw new Error(r.err||'Gagal membuka pemasang');return;
    }
    const dest=cacheDir+'/www.zip';N.delete(dest);
    await DL.start(otaInfo.www,dest,onprog);
    const r=N.applyOta(dest,otaInfo.version,otaInfo.needApk||0);
    if(!r||!r.ok)throw new Error((r&&r.err)||'Gagal memasang');
    SND.play('success');SEC.log('info','Sistem diperbarui ke '+otaInfo.version);
    toast('Berhasil. Memulai ulang...');setTimeout(()=>N.reloadShell(),900);
  }catch(e){SND.play('error');toast('Gagal: '+e.message)}finally{otaBusy=false}
}

/* ---------- Pengaturan ---------- */
function openSettings(page){
  const ex=wins.find(w=>w.app==='settings');if(ex){focusWin(ex);if(page&&ex.go)ex.go(page);return ex}
  const pages=[['sys','Sistem'],['pers','Personalisasi'],['sound','Suara'],['acct','Akun'],['dev','Mouse & Keyboard'],['time','Waktu & Bahasa'],['apps','Aplikasi'],['net','Jaringan & Internet'],['ai','Claude Studios'],['upd','Pembaruan & Keamanan'],['about','Tentang']];
  const aliasP={store:'apps',security:'upd'};
  const win=createWindow({app:'settings',title:T('Pengaturan'),icon:IC.settings,w:900,h:520,body(b,win){
    b.innerHTML='<div class="set"><div class="sn"></div><div class="sc"></div></div>';
    const nav=$('.sn',b),sc=$('.sc',b);let cur=aliasP[page]||page||'sys',timer=0;
    const P={sys,pers,sound,acct,dev,time,apps,net,ai,upd,about};
    const draw=()=>{clearInterval(timer);nav.innerHTML='';
      for(const [k,t] of pages){const x=el('button',cur===k?'on':'',esc(t));x.onclick=()=>{cur=k;draw()};nav.append(x)}
      sc.innerHTML='';P[cur]()};
    win.go=p=>{cur=aliasP[p]||p;draw()};
    const row=(label,ctl)=>{const r=el('div','srow','<span>'+label+'</span>');r.append(ctl);sc.append(r);return r};
    const toggle=(on,fn)=>{const t=el('button','tg'+(on?' on':''),'<i></i>');t.onclick=()=>{t.classList.toggle('on');fn(t.classList.contains('on'))};return t};
    const sel=(opts,val,fn)=>{const s=el('select');for(const [k,v] of opts){const o=el('option',null,esc(v));o.value=k;if(String(k)===String(val))o.selected=true;s.append(o)}s.onchange=()=>fn(s.value);return s};
    function sys(){
      const si=N.storageInfo(),perm=N.hasAllFiles();
      sc.innerHTML=`<h2>${T('Sistem')}</h2><div class="card"><b>${T('Penyimpanan internal')}</b><br>${si&&si.ok?`${fmtSize(si.free)} / ${fmtSize(si.total)}`:'-'}</div>
        <div class="card"><b>${T('Izinkan akses semua file')}</b><br>${perm&&perm.granted?'✓':'✗'}</div>`;
      if(!(perm&&perm.granted)){const bt=el('button','btn pri',T('Izinkan akses semua file'));bt.onclick=()=>N.requestAllFiles();sc.lastChild.append(bt)}
      const bt=el('div',null);for(const [k,t] of [['restart','Mulai ulang'],['lock','Kunci'],['shutdown','Matikan']]){const x=el('button','btn',T(t));x.onclick=()=>powerAction(k);bt.append(x)}sc.append(bt);
      window.onNativeResume=()=>{if(cur==='sys'&&win.el.isConnected)draw();updateStatus()};
    }
    function pers(){
      sc.innerHTML=`<h2>${T('Personalisasi')}</h2><h4>${T('Latar belakang')}</h4><div class="sw" id="wp"></div>`;
      const wp=$('#wp',sc);WALLS.forEach((w,k)=>{const x=el('button','wp'+(!S.d.wallCustom&&S.d.wall===k?' on':''));x.style.backgroundImage=w;x.onclick=()=>{S.d.wallCustom=false;S.d.wall=k;S.save();S.apply();pers()};wp.append(x)});
      if(S.wallData()){const x=el('button','wp'+(S.d.wallCustom?' on':''));x.style.backgroundImage=`url('${S.wallData()}')`;x.onclick=()=>{S.d.wallCustom=true;S.save();S.apply();pers()};wp.append(x)}
      const pb=el('button','btn pri',T('Pilih foto dari HP'));pb.onclick=async()=>{if(await pickWallpaper())pers()};sc.append(pb);
      if(S.wallData()){const rb=el('button','btn',T('Kembalikan latar bawaan'));rb.onclick=()=>{S.clearWall();S.save();S.apply();pers()};sc.append(rb);
        row('Mode',sel([['cover',T('Isi')],['fit',T('Pas')],['fill',T('Regangkan')],['center',T('Tengah')],['tile',T('Ubin')]],S.d.wallFit,v=>{S.d.wallFit=v;S.save();S.apply()}))}
      sc.append(el('h4',null,T('Warna aksen')));const ac=el('div','sw');
      for(const c of AV_COLORS.concat(['#00cc6a','#ff4343','#744da9'])){const x=el('button',S.d.accent===c?'on':'');x.style.background=c;x.onclick=()=>{S.d.accent=c;S.save();S.apply();pers()};ac.append(x)}
      const cu=el('input');cu.type='color';cu.value=S.d.accent;cu.style.cssText='width:34px;height:34px;padding:0;border:0';cu.oninput=()=>{S.d.accent=cu.value;S.save();S.apply()};ac.append(cu);sc.append(ac);
      sc.append(el('h4',null,T('Taskbar')));
      row(T('Taskbar'),sel([['dark',T('Gelap')],['light',T('Terang')]],S.d.bar,v=>{S.d.bar=v;S.save();S.apply()}));
    }
    function sound(){
      sc.innerHTML=`<h2>${T('Suara')}</h2>`;
      row(T('Suara sistem aktif'),toggle(S.d.sndOn,v=>{S.d.sndOn=v;S.save()}));
      row(T('Suara klik & jendela'),toggle(S.d.sndUi,v=>{S.d.sndUi=v;S.save()}));
      const v=el('input');v.type='range';v.min=0;v.max=100;v.value=S.d.vol;v.oninput=()=>{S.d.vol=+v.value;S.save()};v.onchange=()=>SND.play('ding',true);row(T('Volume sistem'),v);
      row(T('Skema suara'),sel(Object.entries(SND.schemes),S.d.sndScheme,x=>{S.d.sndScheme=x;S.save();SND.play('logon',true)}));
      sc.append(el('h4',null,T('Uji suara')));
      for(const n of SND.names){
        const off=(S.d.sndOff||[]).includes(n),r=el('div','srow','<span>'+esc(SND.LABEL[n]||n)+'</span>');
        const pl=el('button','btn','▶');pl.onclick=()=>SND.play(n,true);
        const tg=toggle(!off,on=>{const a=new Set(S.d.sndOff||[]);on?a.delete(n):a.add(n);S.d.sndOff=[...a];S.save()});
        r.append(pl,tg);sc.append(r);
      }
    }
    function acct(){
      const a=ACC.get()||{name:'?',color:AV_COLORS[0]};
      sc.innerHTML=`<h2>${T('Akun')}</h2><div class="card" style="display:flex;gap:14px;align-items:center">${avatar(a,64)}<div><b>${esc(a.name)}</b><br><small>${a.hash?'🔒 Password aktif':'Tanpa password'}</small></div></div>`;
      const bn=el('button','btn',T('Ganti nama'));bn.onclick=async()=>{const n=await askText(T('Nama akun'),a.name);if(n&&n.trim()){a.name=n.trim().slice(0,24);ACC.set(a);acct()}};
      const bp=el('button','btn pri',a.hash?T('Ganti password'):'Buat password');
      bp.onclick=async()=>{
        if(a.hash){const o=await askPw('Password lama');if(o==null)return;if(await hashPw(o,a.salt)!==a.hash){toast(T('Password salah.'));SEC.log('warn','Password lama salah saat ganti password');return}}
        const n1=await askPw('Password baru');if(!n1)return;const n2=await askPw(T('Ulangi password'));if(n1!==n2){toast(T('Password tidak sama.'));return}
        a.salt=newSalt();a.hash=await hashPw(n1,a.salt);ACC.set(a);SEC.log('info','Password diubah');SND.play('success');acct();
      };
      sc.append(bn,bp);
      if(a.hash){const br=el('button','btn',T('Hapus password'));br.onclick=async()=>{const o=await askPw(T('Password'));if(o==null)return;if(await hashPw(o,a.salt)!==a.hash){toast(T('Password salah.'));return}a.hash='';ACC.set(a);SEC.log('warn','Password dihapus');acct()};sc.append(br)}
      row(T('Kunci otomatis'),sel([[0,T('Tidak pernah')],[1,'1 min'],[5,'5 min'],[15,'15 min'],[60,'60 min']],S.d.autoLock,v=>{S.d.autoLock=+v;S.save()}));
      const rs=el('button','btn',T('Setel ulang akun'));rs.onclick=async()=>{if(await askYes(T('Setel ulang akun'),T('Akun dan password DDTO 10 akan dihapus lalu kamu membuat akun baru. File di HP tidak ikut terhapus. Lanjutkan?'))){const o=a.hash?await askPw(T('Password')):'';if(a.hash&&(o==null||await hashPw(o,a.salt)!==a.hash)){toast(T('Password salah.'));return}ACC.clear();SEC.log('warn','Akun disetel ulang');N.reloadShell()}};sc.append(rs);
    }
    function dev(){
      sc.innerHTML='<h2>Mouse & Keyboard</h2>';
      row('Mouse virtual (kursor + touchpad)',toggle(S.d.vMouse!==false,v=>{setMouse(v);dev()}));
      row('Blokir sentuhan langsung ke layar',toggle(S.d.blockTouch!==false,v=>{S.d.blockTouch=v;S.save();refreshTouchBtn()}));
      row('Keyboard virtual menggantikan keyboard HP',toggle(S.d.useVkb!==false,v=>{S.d.useVkb=v;S.save();applyInputMode(document)}));
      row('Munculkan keyboard otomatis saat mengetik',toggle(S.d.autoKb!==false,v=>{S.d.autoKb=v;S.save()}));
      const sp=el('input');sp.type='range';sp.min=.8;sp.max=4;sp.step=.1;sp.value=S.d.mouseSpeed||1.8;sp.oninput=()=>{S.d.mouseSpeed=+sp.value;S.save()};row('Kecepatan kursor',sp);
      const kb=el('button','btn pri','Tampilkan keyboard');kb.onclick=()=>showKb(true);sc.append(kb);
      sc.append(el('p',null,'<small>Dengan blokir sentuhan aktif, layar hanya bisa dikendalikan lewat touchpad virtual (tombol "Sentuh" di touchpad bisa mengaktifkannya kembali). Browser asli memakai tampilan bawaan Android sehingga tetap menerima sentuhan langsung.</small>'));
    }
    function time(){
      sc.innerHTML=`<h2>${T('Waktu & Bahasa')}</h2>`;
      row(T('Bahasa tampilan'),sel(Object.entries(LANGS),S.d.lang,v=>{setLang(v);renderStart();renderTasks();draw()}));
      row(T('Jam 24 jam'),toggle(S.d.clock24,v=>{S.d.clock24=v;S.save();updateTray()}));
      sc.append(el('div','card',new Date().toLocaleString(locale())));
    }
    function apps(){
      sc.innerHTML=`<h2>${T('Aplikasi & fitur')}</h2>`;
      const mk=(ic,name,sub,a)=>{const c=el('div','card','<div style="display:flex;gap:12px;align-items:center"><div style="width:32px;height:32px">'+ic+'</div><div style="flex:1"><b>'+esc(name)+'</b><br><small>'+esc(sub)+'</small></div></div>');
        if(a){const x=el('button','btn',T('Copot'));x.onclick=async()=>{if(await removeApp(a))apps()};c.firstChild.append(x)}sc.append(c)};
      for(const a of appList().filter(x=>x.builtin))mk(a.icon,a.name,'Bawaan sistem',null);
      for(const a of pkgApps)mk(a.iconUrl?`<img src="${esc(a.iconUrl)}" style="width:32px;height:32px">`:IC.app,a.name||a.id,'v'+(a.version||'?')+' · .ddto',a);
      const g=el('button','btn pri','DDTO Store');g.onclick=()=>launch('store');const t=el('button','btn',T('Tempat Sampah App')+' ('+trashList().length+')');t.onclick=openTrash;sc.append(g,t);
      sc.append(el('h4',null,'Katalog Store'));const inp=el('input');inp.type='text';inp.value=S.d.catalog;sc.append(inp);
      const sv=el('button','btn','OK');sv.onclick=()=>{S.d.catalog=inp.value.trim()||CAT_URL;S.save();toast(T('Tersimpan'))};sc.append(sv);
    }
    function net(){
      const render=()=>{
        const wi=N.wifiInfo();sc.innerHTML=`<h2>${T('Jaringan & Internet')}</h2>`;
        if(!wi||!wi.ok){sc.append(el('div','card','-'));return}
        sc.append(el('div','card',`<b>Wi-Fi</b><br>${wi.connected?`${T('Tersambung')}: <b>${esc(wi.ssid||'Wi-Fi')}</b><br>Internet: ${wi.internet?'✓':'✗'}<br>${wi.speed||'?'} Mbps · ${esc(wi.ip||'')}`:(wi.enabled?'Wi-Fi aktif':'Wi-Fi mati')}`));
        const b=el('button','btn pri',T('Pengaturan jaringan Android'));b.onclick=()=>N.openWifiSettings();sc.append(b);
        if(!wi.locationGranted){const l=el('button','btn','Izinkan lokasi (nama Wi-Fi)');l.onclick=()=>N.requestLocation();sc.append(l)}
        sc.append(el('p',null,'<small>Sejak Android 10, aplikasi tidak boleh menyambungkan Wi-Fi sendiri. Tombol di atas membuka panel Wi-Fi asli.</small>'));
      };render();timer=setInterval(render,4000);
    }
    function ai(){
      sc.innerHTML='<h2>Claude Studios</h2>';
      row('Mode',sel([['free',T('Mode gratis')],['api',T('Mode otomatis (API key)')]],S.d.aiMode,v=>{S.d.aiMode=v;S.save();ai()}));
      if(S.d.aiMode==='api'){
        row('Model',sel([['claude-sonnet-5-5','Claude Sonnet 5.5'],['claude-opus-5-5','Claude Opus 5.5'],['claude-haiku-5-5','Claude Haiku 5.5']],S.d.aiModel,v=>{S.d.aiModel=v;S.save()}));
        sc.append(el('h4',null,'API key Anthropic'));const k=el('input');k.type='password';k.value=S.d.aiKey||'';k.placeholder='sk-ant-...';sc.append(k);
        const sv=el('button','btn pri','OK');sv.onclick=()=>{S.d.aiKey=k.value.trim();S.save();toast(T('Tersimpan'))};sc.append(sv);
        sc.append(el('p',null,'<small>Key disimpan hanya di HP ini dan dikirim langsung ke api.anthropic.com. Pemakaian API dikenai biaya per penggunaan oleh Anthropic. Siapa pun yang memegang HP yang tidak terkunci bisa melihatnya — aktifkan password akun.</small>'));
      }else sc.append(el('p',null,'<small>Mode gratis: Claude Studios menyusun prompt, kamu menempelkannya ke Claude (claude.ai), lalu menempel hasilnya kembali.</small>'));
    }
    function upd(){
      sc.innerHTML=`<h2>${T('Pembaruan & Keamanan')}</h2>`;
      const c=el('div','card',`<b>DDTO 10</b> ${T('Versi ')}${SYS_VER}<br><span id="us">—</span><div class="bar" id="ub" style="display:none"><i></i></div>`);sc.append(c);
      const us=$('#us',c),ub=$('#ub',c);
      const show=()=>{if(!otaInfo){us.textContent='';return}
        us.textContent=otaInfo.hasApk?`APK baru ${otaInfo.version} tersedia (perlu dipasang ulang)`:otaInfo.hasUi?`Pembaruan ${otaInfo.version} tersedia`:'Sistem sudah terbaru ✓'};
      const cb=el('button','btn pri',T('Periksa pembaruan'));
      cb.onclick=async()=>{us.textContent='…';await checkUpdate(true);show();if(otaInfo&&(otaInfo.hasUi||otaInfo.hasApk)){ib.style.display=''}};
      const ib=el('button','btn pri',T('Perbarui'));ib.style.display=otaInfo&&(otaInfo.hasUi||otaInfo.hasApk)?'':'none';
      ib.onclick=()=>{ub.style.display='';installUpdate((g,t)=>{$('i',ub).style.width=(t?Math.round(g/t*100):50)+'%'})};
      sc.append(cb,ib);show();
      row(T('Update otomatis'),toggle(S.d.autoUpdate,v=>{S.d.autoUpdate=v;S.save()}));
      const sk=el('button','btn',T('Keamanan DDTO'));sk.onclick=openSecurity;sc.append(sk);
      const st=N.otaState();if(st&&st.active){const rb=el('button','btn','Kembali ke tampilan bawaan APK');rb.onclick=async()=>{if(await askYes('Pembaruan','Hapus pembaruan yang terpasang dan pakai tampilan bawaan APK?')){N.clearOta();N.reloadShell()}};sc.append(rb)}
    }
    function about(){
      const v=N.appVersion();
      sc.innerHTML=`<h2>${T('Tentang sistem')}</h2><div class="card"><div style="width:64px;height:64px">${IC.logo}</div><b>Windows-Claude DDTO 10</b><br>${T('Versi ')}${SYS_VER} · APK ${esc(v&&v.ok?v.version:'-')}<br>${esc(v&&v.ok?v.device:'-')} · Android ${esc(v&&v.ok?v.android:'-')}</div>
        <div class="card">Antarmuka bergaya Windows 10 untuk Android. Aplikasi ".exe" di sini adalah mini-app paket .ddto, bukan file .exe Windows asli. Logo dan ikon buatan sendiri.</div>`;
    }
    draw();
  }});
  return win;
}
function askPw(title){
  return new Promise(res=>{
    const m=$('#modal');m.innerHTML='';const d=el('div','dlg');d.append(el('h3',null,esc(title)));
    const bd=el('div','dbody');const i=el('input');i.type='password';i.autocomplete='off';bd.append(i);d.append(bd);
    const bt=el('div','dbtn');const ok=el('button','pri','OK'),no=el('button',null,T('Batal'));
    const done=v=>{m.classList.remove('open');m.innerHTML='';res(v)};
    ok.onclick=()=>done(i.value);no.onclick=()=>done(null);i.onkeydown=e=>{if(e.key==='Enter')done(i.value);if(e.key==='Escape')done(null)};
    bt.append(ok,no);d.append(bt);m.append(d);m.classList.add('open');i.focus();
  });
}

/* ---------- Keamanan DDTO ---------- */
function openSecurity(){
  const ex=wins.find(w=>w.app==='security');if(ex){focusWin(ex);return ex}
  return createWindow({app:'security',title:T('Keamanan DDTO'),icon:IC.shield,w:720,h:480,body(b,win){
    const draw=()=>{
      const a=ACC.get()||{},perm=N.hasAllFiles(),wi=N.wifiInfo();
      const good=(ok,t,sub)=>`<div class="sec ${ok?'ok':'bad'}"><b>${ok?'✓':'!'}</b><div><b>${t}</b><br><small>${sub}</small></div></div>`;
      b.innerHTML=`<div class="st"><h2 style="font-weight:300;margin:0 0 8px">${T('Keamanan DDTO')}</h2>
        <h4>${T('Perlindungan akun')}</h4>
        ${good(!!a.hash,a.hash?'Password aktif':'Akun tanpa password',a.hash?'Layar kunci melindungi sistem ini.':'Siapa pun yang membuka HP ini bisa memakai DDTO 10.')}
        ${good(S.d.autoLock>0,'Kunci otomatis',S.d.autoLock>0?S.d.autoLock+' menit setelah ditinggalkan':'Mati')}
        ${good(!(S.d.aiKey&&!a.hash),'API key Claude',S.d.aiKey?(a.hash?'Tersimpan, dilindungi password akun':'Tersimpan tanpa password akun — berisiko'):'Tidak ada')}
        <h4>${T('Izin aplikasi')}</h4>
        ${good(!(perm&&perm.granted),'Akses semua file',perm&&perm.granted?'Diberikan (dibutuhkan Penjelajah File). Mini-app dapat memakainya.':'Tidak diberikan')}
        ${good(true,'Jaringan',wi&&wi.connected?'Online':'Offline')}
        <h4>Pemindai paket .ddto</h4><div id="scan"></div>
        <h4>${T('Riwayat keamanan')}</h4><div id="log"></div></div>`;
      const sn=$('#scan',b);
      if(!pkgApps.length)sn.append(el('small',null,'Belum ada mini-app terpasang.'));
      for(const p of pkgApps){const sc=scanApp(p.id,p.entry);const lv={high:'TINGGI',mid:'SEDANG',low:'RENDAH'}[sc.level];
        sn.append(el('div','sec '+(sc.level==='low'?'ok':'bad'),`<b>${sc.level==='low'?'✓':'!'}</b><div><b>${esc(p.name||p.id)}</b> — ${lv}<br><small>${sc.found.length?esc(sc.found.map(f=>f.m).join('; ')):'Tidak ada yang mencolok'}</small></div>`))}
      const lg=$('#log',b),l=SEC.list();
      if(!l.length)lg.append(el('small',null,'Kosong.'));
      for(const e of l.slice(0,40))lg.append(el('div','logr',`<span>${new Date(e.t).toLocaleString(locale())}</span> ${esc(e.m)}`));
      if(l.length){const c=el('button','btn',T('Kosongkan'));c.onclick=()=>{SEC.clear();draw()};lg.append(c)}
      b.append(el('div','st-note','<small>Catatan jujur: peringatan dan pemindaian ini membantu kamu memutuskan, tetapi mini-app belum diisolasi penuh dari sistem. Pasang hanya paket yang kamu percaya.</small>'));
    };draw();
  }});
}

/* ---------- Pengelola Tugas ---------- */
function openTaskMgr(){
  const ex=wins.find(w=>w.app==='taskmgr');if(ex){focusWin(ex);return ex}
  return createWindow({app:'taskmgr',title:T('Pengelola Tugas'),icon:IC.pulse,w:560,h:400,body(b,win){
    b.innerHTML='<div class="tm"><div class="tmh"><span>'+T('Nama')+'</span><span>'+T('Jenis')+'</span></div><div class="tml"></div><div class="tmf"><button class="btn pri">'+T('Akhiri tugas')+'</button><span class="tmi"></span></div></div>';
    let selId='';const l=$('.tml',b),inf=$('.tmi',b);
    const draw=()=>{
      l.innerHTML='';
      for(const w of wins){const r=el('div','tmr'+(w.id===selId?' sel':''),`<span>${esc(w.title)}</span><span>${w.min?'Diminimalkan':'Berjalan'}</span>`);r.onclick=()=>{selId=w.id;draw()};l.append(r)}
      const bt=N.batteryInfo(),mem=performance&&performance.memory?fmtSize(performance.memory.usedJSHeapSize):'';
      inf.textContent=`${wins.length} · ${bt&&bt.ok?bt.level+'%':''} ${mem}`;
    };
    $('.btn',b).onclick=()=>{const w=wins.find(x=>x.id===selId);if(w){closeWin(w);selId=''}};
    draw();const t=setInterval(()=>{if(!win.el.isConnected)clearInterval(t);else draw()},1500);
  }});
}
