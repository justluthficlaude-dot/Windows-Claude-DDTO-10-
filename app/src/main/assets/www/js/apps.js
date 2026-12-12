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
        const r=el('button','btn','Coba lagi');r.onclick=load;const s=el('button','btn','Buka Pengaturan Store');s.onclick=()=>openSettings('apps');lst.append(r,s);
      }
    }
    load();
  }});
}
