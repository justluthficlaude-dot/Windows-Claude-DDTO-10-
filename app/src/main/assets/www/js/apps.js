'use strict';
/* ===== Notepad ===== */
function openNotepad(path){
  let cur=path||'',dirty=false;
  const win=createWindow({app:'notepad#'+(path||Date.now()),title:(path?baseName(path):'Tanpa judul')+' - Notepad',icon:IC.notepad,w:640,h:420,
    onClose:async()=>{if(!dirty)return true;const r=await modal({title:'Notepad',body:'Simpan perubahan?',buttons:[{t:'Simpan',v:'s',pri:true},{t:'Jangan simpan',v:'n'},{t:'Batal',v:false}]});
      if(r==='s')return save();return r==='n'},
    body(b,win){
      b.innerHTML='<div class="np"><div class="menu"><button data-a="save">Simpan</button><button data-a="saveas">Simpan sebagai...</button><button data-a="new">Baru</button></div><textarea spellcheck="false"></textarea></div>';
      const ta=$('textarea',b);
      if(path){const r=N.readText(path,2e6);if(r&&r.ok)ta.value=r.text;else toast((r&&r.err)||'Gagal membuka')}
      ta.oninput=()=>{dirty=true};
      $('[data-a=save]',b).onclick=()=>save();
      $('[data-a=saveas]',b).onclick=()=>save(true);
      $('[data-a=new]',b).onclick=()=>openNotepad();
      win.ta=ta;
    }});
  async function save(as){
    if(!cur||as){const n=await askText('Simpan sebagai',cur?cur:rootPath+'/Documents/Tanpa judul.txt');if(!n)return false;cur=n}
    const r=N.writeText(cur,win.ta.value);
    if(r&&r.ok){dirty=false;win.setTitle(baseName(cur)+' - Notepad');toast('Tersimpan');return true}
    toast((r&&r.err)||'Gagal menyimpan');return false;
  }
  return win;
}

/* ===== Foto ===== */
function openPhotos(path,list){
  list=list||(path?[path]:[]);let i=Math.max(0,list.indexOf(path));
  const win=createWindow({app:'photos#'+Date.now(),title:'Foto',icon:IC.photos,w:760,h:480,body(b,win){
    b.innerHTML='<div class="ph"><div class="stage"></div><div class="bar"><button data-a="p">◀</button><span class="nm"></span><button data-a="n">▶</button></div></div>';
    const stage=$('.stage',b);
    const show=()=>{
      stage.innerHTML='';
      if(!list.length){stage.innerHTML='<div style="color:#aaa;padding:20px;text-align:center">Buka gambar dari Penjelajah File.<br>Folder Gambar: '+esc(rootPath)+'/Pictures</div>';$('.nm',b).textContent='';return}
      const im=el('img');im.src=fileUrl(list[i]);im.alt='';stage.append(im);
      $('.nm',b).textContent=baseName(list[i])+'  ('+(i+1)+'/'+list.length+')';win.setTitle(baseName(list[i])+' - Foto');
    };
    $('[data-a=p]',b).onclick=()=>{if(list.length){i=(i-1+list.length)%list.length;show()}};
    $('[data-a=n]',b).onclick=()=>{if(list.length){i=(i+1)%list.length;show()}};
    show();
  }});
  return win;
}

/* ===== Pengaturan ===== */
function openSettings(page){
  const ex=wins.find(w=>w.app==='settings');if(ex){focusWin(ex);if(page&&ex.go)ex.go(page);return ex}
  const pages=[['sys','Sistem'],['net','Jaringan & Internet'],['pers','Personalisasi'],['apps','Aplikasi'],['store','Penyimpanan & Store'],['about','Tentang']];
  const win=createWindow({app:'settings',title:'Pengaturan',icon:IC.settings,w:860,h:500,body(b,win){
    b.innerHTML='<div class="set"><div class="sn"></div><div class="sc"></div></div>';
    const nav=$('.sn',b),sc=$('.sc',b);let cur=page||'sys',timer=0;
    const draw=()=>{
      clearInterval(timer);nav.innerHTML='';
      for(const [k,t] of pages){const x=el('button',cur===k?'on':'',esc(t));x.onclick=()=>{cur=k;draw()};nav.append(x)}
      sc.innerHTML='';
      ({sys,net,pers,apps,store,about})[cur]();
    };
    win.go=p=>{cur=p;draw()};
    function sys(){
      const si=N.storageInfo(),ver=N.appVersion(),perm=N.hasAllFiles();
      sc.innerHTML=`<h2>Sistem</h2><div class="card"><b>Penyimpanan internal</b><br>${si&&si.ok?`${fmtSize(si.free)} kosong dari ${fmtSize(si.total)}`:'-'}</div>
        <div class="card"><b>Akses file HP</b><br>${perm&&perm.granted?'Diizinkan. Penjelajah File bisa membuka semua folder.':'Belum diizinkan. Penjelajah File tidak bisa membuka folder.'}<br></div>`;
      if(!(perm&&perm.granted)){const bt=el('button','btn pri','Izinkan akses semua file');bt.onclick=()=>N.requestAllFiles();sc.lastChild.append(bt)}
      window.onNativeResume=()=>{if(cur==='sys'&&win.el.isConnected)draw();updateStatus()};
    }
    function net(){
      const render=()=>{
        const wi=N.wifiInfo();
        sc.innerHTML='<h2>Jaringan & Internet</h2>';
        if(!wi||!wi.ok){sc.append(el('div','card','Status tidak terbaca.'));return}
        sc.append(el('div','card',`<b>Wi-Fi</b><br>${wi.enabled?(wi.connected?`Tersambung ke <b>${esc(wi.ssid||'(nama disembunyikan)')}</b>`:'Aktif, belum tersambung'):'Mati'}<br>
          ${wi.connected?`Internet: ${wi.internet?'ada':'tidak ada'}<br>Kecepatan: ${wi.speed||'?'} Mbps<br>Alamat IP: ${esc(wi.ip||'-')}<br>Sinyal: ${'●'.repeat(wi.level||0)}${'○'.repeat(4-(wi.level||0))}`:''}`));
        const b=el('button','btn pri','Buka pengaturan Wi-Fi Android');b.onclick=()=>N.openWifiSettings();sc.append(b);
        if(!wi.locationGranted){const l=el('button','btn','Izinkan lokasi (untuk nama & daftar Wi-Fi)');l.onclick=()=>N.requestLocation();sc.append(l)}
        sc.append(el('p',null,'<small>Catatan: sejak Android 10 aplikasi tidak boleh menyambungkan Wi-Fi sendiri. Tombol di atas membuka panel Wi-Fi asli Android.</small>'));
      };
      render();timer=setInterval(render,4000);
    }
    function pers(){
      sc.innerHTML='<h2>Personalisasi</h2><h4>Latar belakang</h4><div class="sw" id="wp"></div><h4>Warna aksen</h4><div class="sw" id="ac"></div><h4>Taskbar</h4><div id="bar"></div>';
      const wp=$('#wp',sc);WALLS.forEach((w,k)=>{const x=el('button','wp'+(S.d.wall===k?' on':''));x.style.backgroundImage=w;x.onclick=()=>{S.d.wall=k;S.save();S.apply();pers()};wp.append(x)});
      const ac=$('#ac',sc);for(const c of ['#0078d7','#e3008c','#107c10','#d83b01','#8764b8','#00b7c3','#ffb900']){const x=el('button',S.d.accent===c?'on':'');x.style.background=c;x.onclick=()=>{S.d.accent=c;S.save();S.apply();pers()};ac.append(x)}
      const bar=$('#bar',sc);for(const [k,t] of [['dark','Gelap'],['light','Terang']]){const x=el('button','btn'+(S.d.bar===k?' pri':''),t);x.onclick=()=>{S.d.bar=k;S.save();S.apply();pers()};bar.append(x)}
    }
    function apps(){
      sc.innerHTML='<h2>Aplikasi</h2>';
      const mk=(ic,name,sub,rm)=>{const c=el('div','card','<div style="display:flex;gap:12px;align-items:center"><div style="width:32px;height:32px">'+ic+'</div><div style="flex:1"><b>'+esc(name)+'</b><br><small>'+esc(sub)+'</small></div></div>');
        if(rm){const b=el('button','btn','Copot');b.onclick=async()=>{if(await askYes('Copot',`Copot ${esc(name)}?`)){N.uninstallApp(rm);reloadPkgs();apps()}};c.append(b)}sc.append(c)};
      mk(IC.logo,'DDTOParts','Bawaan','');
      for(const a of pkgApps)mk(a.iconUrl?`<img src="${esc(a.iconUrl)}" style="width:32px;height:32px">`:IC.app,a.name||a.id,'Versi '+(a.version||'?')+' · paket .ddto',a.id);
      const g=el('button','btn pri','Cari aplikasi di DDTO Store');g.onclick=()=>launch('store');sc.append(g);
    }
    function store(){
      sc.innerHTML=`<h2>Penyimpanan & Store</h2><h4>Alamat katalog DDTO Store</h4><input type="text" id="cat"><br><button class="btn pri" id="sv">Simpan</button><button class="btn" id="rs">Kembalikan bawaan</button>
        <p><small>Taruh paket .ddto dan catalog.json di folder <b>store/</b> repo GitHub kamu. Alamat bawaan memakai repo justluthficlaude-dot/Windows-Claude-DDTO-10-.</small></p>`;
      const inp=$('#cat',sc);inp.value=S.d.catalog;
      $('#sv',sc).onclick=()=>{S.d.catalog=inp.value.trim();S.save();toast('Tersimpan')};
      $('#rs',sc).onclick=()=>{localStorage.removeItem('ddto10');S.load();S.d.catalog='https://raw.githubusercontent.com/justluthficlaude-dot/Windows-Claude-DDTO-10--/main/store/catalog.json';S.save();store()};
    }
    function about(){
      const v=N.appVersion();
      sc.innerHTML=`<h2>Tentang</h2><div class="card"><div style="width:64px;height:64px">${IC.logo}</div><b>Windows-Claude DDTO 10</b><br>Versi ${esc(v&&v.ok?v.version:'-')}<br>Perangkat: ${esc(v&&v.ok?v.device:'-')} · Android ${esc(v&&v.ok?v.android:'-')}</div>
        <div class="card">Antarmuka bergaya Windows 10 yang berjalan di Android. Aplikasi ".exe" di sini adalah mini-app paket .ddto buatan Claude, bukan file .exe Windows asli.</div>`;
    }
    draw();
  }});
  return win;
}

/* ===== DDTO Store ===== */
function openStore(){
  const ex=wins.find(w=>w.app==='store');if(ex){focusWin(ex);return ex}
  return createWindow({app:'store',title:'DDTO Store',icon:IC.store,w:760,h:480,body(b){
    b.innerHTML='<div class="st"><h2 style="font-weight:300;margin:0 0 4px">DDTO Store</h2><div class="msg" style="color:#555;margin-bottom:8px"></div><div class="lst"></div></div>';
    const msg=$('.msg',b),lst=$('.lst',b);
    const installed=()=>Object.fromEntries(pkgApps.map(a=>[a.id,a]));
    async function load(){
      lst.innerHTML='';msg.textContent='Memuat katalog dari '+S.d.catalog;
      try{
        const dest=cacheDir+'/catalog.json';
        await DL.start(S.d.catalog,dest);
        const r=N.readText(dest,1e6);if(!r.ok)throw new Error(r.err);
        const cat=JSON.parse(r.text);
        msg.textContent=(cat.apps||[]).length+' aplikasi tersedia';
        const inst=installed();
        for(const a of cat.apps||[]){
          const cur=inst[a.id],hasUpd=cur&&String(cur.version)!==String(a.version);
          const c=el('div','app',IC.app+`<div class="inf"><b>${esc(a.name)}</b> <small style="display:inline">v${esc(a.version||'?')}</small><small>${esc(a.description||'')}</small><div class="prog" style="display:none"><i></i></div></div>`);
          const btn=el('button','btn pri',cur?(hasUpd?'Perbarui':'Pasang ulang'):'Pasang');
          btn.onclick=async()=>{
            btn.disabled=true;const pg=$('.prog',c),bar=$('i',pg);pg.style.display='block';
            try{
              const url=new URL(a.package,S.d.catalog).href,f=cacheDir+'/'+a.id+'.ddto';
              await DL.start(url,f,(g,t)=>{bar.style.width=(t>0?g/t*100:50)+'%'});
              const r=N.installPackage(f);if(!r.ok)throw new Error(r.err);
              reloadPkgs();toast('Terpasang: '+a.name);btn.textContent='Pasang ulang';
            }catch(e){toast('Gagal: '+e.message)}
            pg.style.display='none';btn.disabled=false;
          };
          c.append(btn);
          if(cur){const o=el('button','btn','Buka');o.onclick=()=>launch(a.id);c.append(o)}
          lst.append(c);
        }
      }catch(e){
        msg.innerHTML='Tidak bisa memuat katalog: '+esc(e.message)+'<br>Periksa koneksi Wi-Fi dan alamat katalog di Pengaturan.';
        const r=el('button','btn','Coba lagi');r.onclick=load;const s=el('button','btn','Buka Pengaturan Store');s.onclick=()=>openSettings('store');lst.append(r,s);
      }
    }
    load();
  }});
}
