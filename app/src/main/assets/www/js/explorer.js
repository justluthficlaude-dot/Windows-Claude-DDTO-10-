'use strict';
/* ===== Penjelajah File ===== */
let rootPath='/storage/emulated/0',extraRoots=[],filesDir='',cacheDir='';
const clip={mode:'',paths:[]};
function loadRoots(){
  const r=N.storageRoot();
  if(r&&r.ok){rootPath=r.path;extraRoots=r.extra||[];filesDir=r.files;cacheDir=r.cache}
}
const QUICK=()=>[['Unduhan','/Download'],['Dokumen','/Documents'],['Gambar','/Pictures'],['Kamera','/DCIM'],['Musik','/Music'],['Video','/Movies']];

function openExplorer(startPath){
  const st={path:startPath===undefined?'':startPath,hist:[],hi:-1,sel:new Set(),view:'details',items:[],filter:'',sort:'n',asc:true,checks:false,tab:'Beranda',ribbon:innerHeight>520,err:''};
  let last={name:'',t:0};
  const win=createWindow({app:'explorer',title:'Penjelajah File',icon:IC.folder,w:880,h:520,body(root,win){
    root.innerHTML=`<div class="ex" tabindex="0">
      <div class="rtabs"></div><div class="rbar"></div>
      <div class="nav"><button class="nb" data-a="back" title="Kembali">←</button><button class="nb" data-a="fwd" title="Maju">→</button><button class="nb" data-a="up" title="Naik satu tingkat">↑</button>
        <div class="addr"><div class="crumbs"></div></div><input class="srch" placeholder="Cari"></div>
      <div class="exm"><div class="npane"></div><div class="content"></div></div>
      <div class="sbar"><span class="cnt"></span><span class="sc"></span></div></div>`;
    const ex=$('.ex',root),content=$('.content',root);
    const crumbs=$('.crumbs',root),addr=$('.addr',root);

    const label=p=>p===rootPath?'Penyimpanan internal':(extraRoots.find(x=>x.path===p)||{}).name||baseName(p);
    const isRoot=p=>p===rootPath||extraRoots.some(x=>x.path===p);
    const rootOf=p=>[rootPath,...extraRoots.map(x=>x.path)].find(r=>p===r||p.startsWith(r+'/'));

    function go(p,push=true){
      if(push){st.hist=st.hist.slice(0,st.hi+1);st.hist.push(p);st.hi=st.hist.length-1}
      st.path=p;st.sel.clear();st.filter='';$('.srch',root).value='';load();
    }
    function load(){
      st.err='';st.items=[];
      if(st.path){
        const r=N.listDir(st.path);
        if(r&&r.ok)st.items=r.items;else st.err=(r&&r.err)||'Tidak bisa membuka folder';
      }
      render();
    }
    function sorted(){
      const f=st.filter.toLowerCase();
      let a=st.items.filter(i=>!f||i.n.toLowerCase().includes(f));
      const key={n:i=>i.n.toLowerCase(),m:i=>i.m,t:i=>i.d?'':extOf(i.n),s:i=>i.s}[st.sort];
      a.sort((x,y)=>{if(x.d!==y.d)return x.d?-1:1;const A=key(x),B=key(y);return (A<B?-1:A>B?1:0)*(st.asc?1:-1)});
      return a;
    }
    const full=n=>joinP(st.path,n);
    const selItems=()=>st.items.filter(i=>st.sel.has(i.n));

    function openItem(i){
      const p=full(i.n),e=extOf(i.n);
      if(i.d)return go(p);
      if(IMG_EXT.includes(e))return openPhotos(p,sorted().filter(x=>!x.d&&IMG_EXT.includes(extOf(x.n))).map(x=>full(x.n)));
      if(TXT_EXT.includes(e))return openNotepad(p);
      if(e==='ddto')return installFrom(p);
      N.openExternal(p);
    }
    async function installFrom(p){
      const r=N.installPackage(p);
      if(r&&r.ok){reloadPkgs();toast('Terpasang: '+(r.app.name||r.app.id));}else info('Gagal memasang',esc((r&&r.err)||'Paket tidak valid'));
    }
    async function doDelete(){
      const s=selItems();if(!s.length)return;
      if(!await askYes('Hapus',s.length===1?`Hapus "${esc(s[0].n)}" secara permanen?`:`Hapus ${s.length} item secara permanen?`))return;
      for(const i of s)N.delete(full(i.n));load();
    }
    async function doRename(){
      const s=selItems();if(s.length!==1)return;
      const n=await askText('Ganti nama',s[0].n);if(!n||n===s[0].n)return;
      const r=N.rename(full(s[0].n),full(n.replace(/\//g,'_')));if(!r.ok)toast(r.err);load();
    }
    async function newFolder(){
      const n=await askText('Folder baru','Folder baru');if(!n)return;
      const r=N.mkdir(full(n.replace(/\//g,'_')));if(!r.ok)toast(r.err);load();
    }
    async function newText(){
      const n=await askText('Dokumen teks baru','Dokumen teks baru.txt');if(!n)return;
      N.writeText(full(n.replace(/\//g,'_')),'');load();
    }
    function setClip(mode){const s=selItems();if(!s.length)return;clip.mode=mode;clip.paths=s.map(i=>full(i.n));toast((mode==='cut'?'Dipotong: ':'Disalin: ')+s.length+' item');render()}
    function paste(){
      if(!clip.paths.length||!st.path)return;
      const names=new Set(st.items.map(i=>i.n));
      for(const src of clip.paths){
        let n=baseName(src);
        if(clip.mode==='copy'||names.has(n)){
          if(names.has(n)){const d=n.lastIndexOf('.'),b=d>0?n.slice(0,d):n,x=d>0?n.slice(d):'';let k=1;do{n=`${b} - Salinan${k>1?' ('+k+')':''}${x}`;k++}while(names.has(n))}
        }
        const dst=full(n);names.add(n);
        if(dst===src||dst.startsWith(src+'/'))continue;
        const r=clip.mode==='cut'?N.move(src,dst):N.copy(src,dst);if(!r.ok)toast(r.err);
      }
      if(clip.mode==='cut')clip.paths=[];load();
    }
    function props(){
      const s=selItems();
      if(!s.length)return info('Properti',`<b>${esc(label(st.path)||'PC ini')}</b><br>Lokasi: ${esc(st.path||'-')}<br>${st.items.length} item`);
      if(s.length>1)return info('Properti',`${s.length} item dipilih<br>Total ukuran file: ${fmtSize(s.reduce((a,i)=>a+i.s,0))}`);
      const i=s[0];info('Properti: '+i.n,`Jenis: ${i.d?'Folder':'File '+(extOf(i.n)||'').toUpperCase()}<br>Lokasi: ${esc(st.path)}<br>${i.d?'':'Ukuran: '+fmtSize(i.s)+'<br>'}Diubah: ${fmtDate(i.m)}`);
    }
    function selectAll(){st.sel=new Set(sorted().map(i=>i.n));render()}

    /* ---- ribbon ---- */
    function ribbon(){
      const tabs=$('.rtabs',root),bar=$('.rbar',root);tabs.innerHTML='';
      const f=el('button','f','File');f.onclick=()=>{st.tab='File';st.ribbon=true;ribbon()};tabs.append(f);
      for(const t of ['Beranda','Bagikan','Tampilan']){
        const b=el('button',st.tab===t&&st.ribbon?'on':'',t);
        b.onclick=()=>{if(st.tab===t)st.ribbon=!st.ribbon;else{st.tab=t;st.ribbon=true}ribbon()};tabs.append(b);
      }
      bar.classList.toggle('hide',!st.ribbon);bar.innerHTML='';
      const hasSel=st.sel.size>0,one=st.sel.size===1,can=!!st.path;
      const B=(ic,t,fn,dis,on)=>{const b=el('button','rb'+(on?' on':''),ic+'<span>'+t+'</span>');b.disabled=!!dis;b.onclick=fn;bar.append(b)};
      const sep=()=>bar.append(el('i','rsep'));
      if(st.tab==='File'){
        B(IC.folder,'Jendela baru',()=>openExplorer(st.path));B(IC.del,'Tutup',()=>closeWin(win));
      }else if(st.tab==='Bagikan'){
        B(IC.share,'Bagikan / buka dengan...',()=>{const s=selItems()[0];if(s&&!s.d)N.openExternal(full(s.n))},!(one&&!selItems()[0].d));
      }else if(st.tab==='Tampilan'){
        B(IC.grid,'Ikon besar',()=>{st.view='icons';render()},false,st.view==='icons');
        B(IC.list,'Detail',()=>{st.view='details';render()},false,st.view==='details');sep();
        B(IC.all,'Kotak centang item',()=>{st.checks=!st.checks;render()},false,st.checks);
      }else{
        B(IC.copy,'Salin',()=>setClip('copy'),!hasSel);B(IC.cut,'Potong',()=>setClip('cut'),!hasSel);B(IC.paste,'Tempel',paste,!clip.paths.length||!can);sep();
        B(IC.del,'Hapus',doDelete,!hasSel);B(IC.ren,'Ganti nama',doRename,!one);sep();
        B(IC.newf,'Folder baru',newFolder,!can);sep();B(IC.info,'Properti',props);B(IC.all,'Pilih semua',selectAll,!can);
      }
    }

    /* ---- panel navigasi ---- */
    function navpane(){
      const np=$('.npane',root);np.innerHTML='';
      const item=(ic,t,p,pad)=>{const b=el('button','ni'+(st.path===p?' on':''),ic+'<span>'+esc(t)+'</span>');if(pad)b.style.paddingLeft=pad+'px';b.onclick=()=>go(p);np.append(b)};
      np.append(el('h5',null,'Akses cepat'));
      for(const [t,p] of QUICK())item(IC.folder,t,rootPath+p);
      np.append(el('h5',null,'PC ini'));
      item(IC.pc,'PC ini','');
      item(IC.drive,'Penyimpanan internal',rootPath,22);
      for(const x of extraRoots)item(IC.drive,x.name,x.path,22);
    }

    /* ---- isi ---- */
    function render(){
      ribbon();navpane();
      $('[data-a=back]',root).disabled=st.hi<=0;$('[data-a=fwd]',root).disabled=st.hi>=st.hist.length-1;$('[data-a=up]',root).disabled=!st.path;
      win.setTitle(st.path?label(st.path):'PC ini');
      /* alamat */
      crumbs.innerHTML='';
      const cb=(t,p)=>{const b=el('button',null,esc(t));b.onclick=e=>{e.stopPropagation();go(p)};crumbs.append(b)};
      cb('PC ini','');
      if(st.path){const r=rootOf(st.path)||'';if(r){crumbs.append(el('span',null,'›'));cb(label(r),r);
        let acc=r;for(const seg of st.path.slice(r.length).split('/').filter(Boolean)){acc+='/'+seg;crumbs.append(el('span',null,'›'));cb(seg,acc)}}}
      content.innerHTML='';
      const cnt=$('.cnt',root),sc=$('.sc',root);
      if(!st.path){
        const d=el('div','drives');d.innerHTML='<h4>Perangkat dan drive</h4>';
        const info1=N.storageInfo();
        const mk=(t,p,showBar)=>{
          const used=info1&&info1.ok&&showBar?Math.round((1-info1.free/info1.total)*100):0;
          const b=el('button','drv'+(st.sel.has(p)?' sel':''),IC.drive+`<div><div>${esc(t)}</div>${showBar&&info1&&info1.ok?`<div class="bar"><i style="width:${used}%"></i></div><small>${fmtSize(info1.free)} kosong dari ${fmtSize(info1.total)}</small>`:'<small>Penyimpanan eksternal</small>'}</div>`);
          b.ondblclick=()=>go(p);b.onclick=e=>{if(e.detail>1)return;if(e.pointerType==='touch'||true){go(p)}};d.append(b)};
        mk('Penyimpanan internal',rootPath,true);for(const x of extraRoots)mk(x.name,x.path,false);
        content.append(d);cnt.textContent=(1+extraRoots.length)+' item';sc.textContent='';return;
      }
      if(st.err){content.append(el('div','empty',esc(st.err)+'<br><br>'));const b=el('button','btn pri','Izinkan akses semua file');b.style.cssText='padding:8px 14px;background:var(--accent);color:#fff;border:0';b.onclick=()=>N.requestAllFiles();content.lastChild.append(b);cnt.textContent='';return}
      const list=sorted();
      cnt.textContent=list.length+' item';sc.textContent=st.sel.size?st.sel.size+' item dipilih':'';
      if(!list.length){content.append(el('div','empty','Folder ini kosong.'));return}
      const click=(i,e,node)=>{
        const now=Date.now();
        if(last.name===i.n&&now-last.t<380){last={name:'',t:0};openItem(i);return}
        last={name:i.n,t:now};
        const multi=e.ctrlKey||e.metaKey||st.checks||e.pointerType==='touch'&&st.sel.size>0&&false;
        if(multi){st.sel.has(i.n)?st.sel.delete(i.n):st.sel.add(i.n)}
        else if(e.shiftKey&&st.sel.size){const names=list.map(x=>x.n),a=names.indexOf([...st.sel].pop()),b=names.indexOf(i.n);st.sel=new Set(names.slice(Math.min(a,b),Math.max(a,b)+1))}
        else st.sel=new Set([i.n]);
        render();
      };
      const ctx=(i,e)=>{
        if(i&&!st.sel.has(i.n))st.sel=new Set([i.n]);render();menuFor(!!i,e.clientX,e.clientY);
      };
      if(st.view==='details'){
        const h=el('div','hdr');h.style.display='grid';
        const arrow=k=>st.sort===k?(st.asc?' ▲':' ▼'):'';
        for(const [k,t] of [['n','Nama'],['m','Tanggal diubah'],['t','Jenis'],['s','Ukuran']]){const c=el('div',null,t+arrow(k));c.onclick=()=>{if(st.sort===k)st.asc=!st.asc;else{st.sort=k;st.asc=true}render()};h.append(c)}
        content.append(h);
        for(const i of list){
          const r=el('div','row'+(st.sel.has(i.n)?' sel':''));
          const ic=IMG_EXT.includes(extOf(i.n))&&!i.d?IC.image:iconFor(i.n,i.d);
          r.innerHTML=`<div class="nm">${st.checks?`<input type="checkbox" class="chk" ${st.sel.has(i.n)?'checked':''}>`:''}${ic}<span>${esc(i.n)}</span></div><div>${fmtDate(i.m)}</div><div>${i.d?'Folder':(extOf(i.n)?extOf(i.n).toUpperCase()+' File':'File')}</div><div class="sz">${i.d?'':fmtSize(i.s)}</div>`;
          r.onclick=e=>click(i,e);r.oncontextmenu=e=>{e.preventDefault();ctx(i,e)};longPress(r,e=>ctx(i,e));content.append(r);
        }
      }else{
        const g=el('div','igrid');
        for(const i of list){
          const c=el('div','icell'+(st.sel.has(i.n)?' sel':''));
          const isImg=!i.d&&IMG_EXT.includes(extOf(i.n));
          c.innerHTML=(isImg?`<img loading="lazy" src="${esc(fileUrl(full(i.n)))}" alt="">`:iconFor(i.n,i.d))+'<div>'+esc(i.n)+'</div>';
          c.onclick=e=>click(i,e);c.oncontextmenu=e=>{e.preventDefault();ctx(i,e)};longPress(c,e=>ctx(i,e));g.append(c);
        }
        content.append(g);
      }
    }
    function menuFor(onItem,x,y){
      const s=selItems(),one=s.length===1,can=!!st.path;
      if(onItem)showMenu(x,y,[
        {t:'Buka',fn:()=>one&&openItem(s[0]),dis:!one},
        {t:'Buka di jendela baru',fn:()=>openExplorer(full(s[0].n)),dis:!(one&&s[0].d)},
        {t:'Buka dengan aplikasi lain...',fn:()=>N.openExternal(full(s[0].n)),dis:!(one&&!s[0].d)},null,
        {t:'Potong',fn:()=>setClip('cut')},{t:'Salin',fn:()=>setClip('copy')},null,
        {t:'Hapus',fn:doDelete},{t:'Ganti nama',fn:doRename,dis:!one},null,{t:'Properti',fn:props}]);
      else showMenu(x,y,[
        {t:'Tampilan: Detail',fn:()=>{st.view='details';render()}},{t:'Tampilan: Ikon besar',fn:()=>{st.view='icons';render()}},{t:'Segarkan',fn:load},null,
        {t:'Tempel',fn:paste,dis:!clip.paths.length||!can},null,
        {t:'Baru: Folder',fn:newFolder,dis:!can},{t:'Baru: Dokumen teks',fn:newText,dis:!can},null,{t:'Properti',fn:props}]);
    }
    content.oncontextmenu=e=>{if(e.target===content||e.target.classList.contains('igrid')||e.target.classList.contains('empty')){e.preventDefault();st.sel.clear();render();menuFor(false,e.clientX,e.clientY)}};
    longPress(content,e=>{if(e.target===content||(e.target.classList&&e.target.classList.contains('igrid'))){st.sel.clear();render();menuFor(false,e.clientX,e.clientY)}});
    content.onclick=e=>{if(e.target===content||e.target.classList.contains('igrid')){st.sel.clear();render()}};

    /* ---- tombol navigasi, alamat, pencarian, keyboard ---- */
    $('[data-a=back]',root).onclick=()=>{if(st.hi>0){st.hi--;go(st.hist[st.hi],false)}};
    $('[data-a=fwd]',root).onclick=()=>{if(st.hi<st.hist.length-1){st.hi++;go(st.hist[st.hi],false)}};
    $('[data-a=up]',root).onclick=()=>{if(!st.path)return;go(isRoot(st.path)?'':dirName(st.path))};
    addr.onclick=()=>{
      if($('input',addr))return;
      const inp=el('input');inp.value=st.path;crumbs.style.display='none';addr.append(inp);inp.focus();inp.select();
      const done=ok=>{if(!inp.isConnected)return;const v=inp.value.trim();inp.remove();crumbs.style.display='';if(ok&&v&&v!==st.path){const r=N.listDir(v);if(r&&r.ok)go(v.replace(/\/$/,''));else toast('Folder tidak ditemukan')}};
      inp.onkeydown=e=>{if(e.key==='Enter')done(true);if(e.key==='Escape')done(false)};inp.onblur=()=>done(false);
    };
    $('.srch',root).oninput=e=>{st.filter=e.target.value;render()};
    ex.addEventListener('keydown',e=>{
      if(e.target.tagName==='INPUT')return;
      const c=e.ctrlKey||e.metaKey,k=e.key.toLowerCase();
      if(e.key==='Enter'){const s=selItems();if(s.length===1)openItem(s[0])}
      else if(e.key==='Delete')doDelete();else if(e.key==='F2')doRename();else if(e.key==='F5')load();
      else if(e.key==='Backspace'){e.preventDefault();$('[data-a=up]',root).click()}
      else if(c&&k==='a'){e.preventDefault();selectAll()}else if(c&&k==='c')setClip('copy');else if(c&&k==='x')setClip('cut');else if(c&&k==='v')paste();
    });
    win.reload=load;
    go(st.path,true);
  }});
  return win;
}
