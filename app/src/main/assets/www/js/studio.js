'use strict';
/* ===== Claude Studios: pembuat aplikasi / game (.ddto) dengan Claude ===== */
const studioDir=()=>filesDir+'/studio';
const slug=s=>(s||'app').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,28)||'app';
const AI_CB={};window.__ai=(id,ok,text)=>{const c=AI_CB[id];if(c){delete AI_CB[id];c(ok,text)}};

/* ---- penyimpanan proyek ---- */
const PRJ={
  list(){const r=N.listDir(studioDir());if(!r||!r.ok)return[];const out=[];
    for(const i of r.items){if(!i.d)continue;const t=N.readText(studioDir()+'/'+i.n+'/project.json',5e6);if(t&&t.ok)try{out.push(JSON.parse(t.text))}catch{}}
    return out.sort((a,b)=>(b.mod||0)-(a.mod||0))},
  save(p){p.mod=Date.now();N.mkdir(studioDir());N.mkdir(studioDir()+'/'+p.id);return N.writeText(studioDir()+'/'+p.id+'/project.json',JSON.stringify(p))},
  del(id){N.delete(studioDir()+'/'+id)},
  fresh(tpl,name){const t=TPL[tpl]||TPL.blank;return {id:slug(name||t.name)+'-'+Date.now().toString(36).slice(-4),name:name||t.name,lang:t.lang,type:t.type,files:JSON.parse(JSON.stringify(t.files)),ver:'1.0'}}
};
/* ---- ZIP sederhana (tanpa kompresi) untuk ekspor .ddto ---- */
const CRCT=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc32=b=>{let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=CRCT[(c^b[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0};
function makeZip(files){
  const enc=new TextEncoder(),parts=[],cen=[];let off=0;
  const u16=v=>[v&255,v>>8&255],u32=v=>[v&255,v>>8&255,v>>16&255,v>>>24&255];
  for(const [name,text] of Object.entries(files)){
    const nb=enc.encode(name),d=enc.encode(text),crc=crc32(d);
    const lh=new Uint8Array([0x50,0x4b,3,4,...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0x21),...u32(crc),...u32(d.length),...u32(d.length),...u16(nb.length),...u16(0)]);
    parts.push(lh,nb,d);
    cen.push(new Uint8Array([0x50,0x4b,1,2,...u16(20),...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0x21),...u32(crc),...u32(d.length),...u32(d.length),...u16(nb.length),...u16(0),...u16(0),...u16(0),...u16(0),...u32(0),...u32(off)]),nb);
    off+=lh.length+nb.length+d.length;
  }
  let cs=0;cen.forEach(c=>cs+=c.length);
  const end=new Uint8Array([0x50,0x4b,5,6,0,0,0,0,...u16(Object.keys(files).length),...u16(Object.keys(files).length),...u32(cs),...u32(off),0,0]);
  return new Blob([...parts,...cen,end]);
}
async function exportDdto(p){
  const files=wrapProject(p),manifest=manifestOf(p);
  const blob=makeZip(Object.assign({'manifest.json':JSON.stringify(manifest,null,1)},files));
  const buf=new Uint8Array(await blob.arrayBuffer());
  const s=N.saveBegin(p.id+'.ddto');if(!s||!s.ok){toast((s&&s.err)||'Gagal');return}
  for(let i=0;i<buf.length;i+=45000){let bin='';const sl=buf.subarray(i,i+45000);for(let k=0;k<sl.length;k++)bin+=String.fromCharCode(sl[k]);N.saveChunk(s.id,btoa(bin))}
  const e=N.saveEnd(s.id);toast(e&&e.ok?('Tersimpan: '+e.path):((e&&e.err)||'Gagal'));
}
const manifestOf=p=>({id:p.id,name:p.name,version:p.ver||'1.0',entry:'index.html',description:'Dibuat dengan Claude Studios ('+p.type+')'});
function installProject(p){
  const r=N.installApp(JSON.stringify(manifestOf(p)),JSON.stringify(wrapProject(p)));
  if(r&&r.ok){S.d.approved=S.d.approved||{};S.d.approved[p.id]=1;S.save();reloadPkgs();SND.play('success');SEC.log('info','Dipasang dari Claude Studios: '+p.name);return true}
  toast((r&&r.err)||'Gagal memasang');return false;
}

/* ---- prompt & parser jawaban ---- */
const TYPES={app:'aplikasi',tool:'alat/utilitas',game2d:'game 2D',game3d:'game 3D'};
function buildPrompt(desc,type,lang){
  const L={html:'satu file HTML lengkap (HTML+CSS+JavaScript di dalam satu file)',js:'satu file JavaScript murni (console.log tampil di layar)',python:'satu file Python (dijalankan lewat Pyodide di browser; hanya pustaka standar dan yang tersedia di Pyodide)'}[lang];
  const extra=type==='game3d'?'\n- Gunakan three.js lewat importmap dari https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js.':type==='game2d'?'\n- Gunakan <canvas>, loop requestAnimationFrame, dan sertakan skor serta layar game over.':'';
  return `Kamu membantu membuat mini-app untuk "Windows-Claude DDTO 10" (WebView Android, layar HP landscape, tanpa mouse fisik).
Buatkan ${TYPES[type]||'aplikasi'} berikut:
${desc}

Aturan:
- Hasilkan ${L}.
- Harus jalan di HP: dukung sentuhan (dan keyboard bila perlu), tampilan responsif, tombol cukup besar.
- Tidak boleh memakai API Android/native atau mengakses file di luar halaman; tidak ada kode berbahaya.
- Jangan memakai library eksternal kecuali yang diminta di atas.${extra}
- Semua teks antarmuka dalam bahasa Indonesia.

Format jawaban (penting, ikuti persis):
Baris pertama: NAMA: <nama aplikasi singkat>
Lalu SATU blok kode ${lang==='html'?'```html':lang==='js'?'```javascript':'```python'} berisi seluruh kode. Tanpa penjelasan panjang.`;
}
function parseReply(text,lang){
  const nm=(text.match(/^\s*NAMA\s*:\s*(.+)$/mi)||[])[1];
  const fences=[...text.matchAll(/```(\w*)[^\n]*\n([\s\S]*?)```/g)];
  let f=fences.find(x=>/html/i.test(x[1]))||fences.find(x=>/^(js|javascript)$/i.test(x[1]))||fences.find(x=>/^(py|python)$/i.test(x[1]))||fences[0];
  let code=f?f[2]:(/<html|<!doctype/i.test(text)?text:'');
  if(!code.trim())return null;
  const l=f&&/^(js|javascript)$/i.test(f[1])?'js':f&&/^(py|python)$/i.test(f[1])?'python':'html';
  return {name:(nm||'Aplikasi Claude').trim().slice(0,40),lang:l,code};
}
function projectFromReply(rep,type){
  const p=PRJ.fresh('blank',rep.name);p.type=type;p.lang=rep.lang;
  p.files=rep.lang==='js'?{'main.js':rep.code}:rep.lang==='python'?{'main.py':rep.code}:{'index.html':rep.code};return p;
}

/* ---- jendela Claude Studios ---- */
function openStudio(page){
  const ex=wins.find(w=>w.app==='studio');if(ex){focusWin(ex);if(page&&ex.go)ex.go(page);return ex}
  return createWindow({app:'studio',title:'Claude Studios',icon:IC.studio,w:980,h:560,max:true,body(b,win){
    b.innerHTML='<div class="studio"><div class="sn"></div><div class="sc"></div></div>';
    const nav=$('.sn',b),sc=$('.sc',b);let cur=page||'new',edit=null;
    const pages=[['new','✨ '+T('Buat dengan AI')],['proj','📁 '+T('Proyek')],['tpl','🧩 '+T('Template')],['web','🌐 '+T('Browser')],['set','⚙ '+T('Pengaturan')]];
    const draw=()=>{nav.innerHTML='<h5>Claude Studios</h5>';for(const [k,t] of pages){const x=el('button',cur===k?'on':'',esc(t));x.onclick=()=>{cur=k;edit=null;draw()};nav.append(x)}
      sc.innerHTML='';edit?editor():({new:create,proj:projects,tpl:templates,web:web,set:settings})[cur]()};
    win.go=p=>{cur=p;edit=null;draw()};
    const openEdit=p=>{edit=p;cur='proj';draw()};
    const sel=(opts,val)=>{const s=el('select');s.style.cssText='padding:6px;margin-right:8px';for(const [k,v] of opts){const o=el('option',null,esc(v));o.value=k;if(k===val)o.selected=true;s.append(o)}return s};

    function create(){
      sc.innerHTML=`<h2>${T('Buat dengan AI')}</h2><p><small>Mode: <b>${S.d.aiMode==='api'?T('Mode otomatis (API key)'):T('Mode gratis')}</b> · ubah di Pengaturan Claude Studios.</small></p>`;
      const ta=el('textarea');ta.placeholder='Contoh: game 3D balapan sederhana dengan skor / kalkulator kuliah / pemutar timer pomodoro…';sc.append(ta);
      const ty=sel(Object.entries(TYPES).map(([k,v])=>[k,v[0].toUpperCase()+v.slice(1)]),'app'),lg=sel([['html','HTML / JS / CSS'],['js','JavaScript'],['python','Python']],'html');
      const row=el('div');row.style.margin='8px 0';row.append(ty,lg);sc.append(row);
      const out=el('div');
      if(S.d.aiMode==='api'){
        const go=el('button','btn pri','✨ '+T('Buat aplikasi'));const st=el('div');st.style.margin='8px 0';
        go.onclick=()=>{
          if(!ta.value.trim())return toast('Tulis dulu apa yang mau dibuat');
          if(!S.d.aiKey)return toast('Isi API key di Pengaturan Claude Studios');
          const id='ai'+Date.now();go.disabled=true;st.textContent='Claude sedang membuat… (bisa 30–90 detik)';
          AI_CB[id]=(ok,text)=>{go.disabled=false;
            if(!ok){st.textContent='';SND.play('error');return toast('Gagal: '+String(text).slice(0,160))}
            const rep=parseReply(text,lg.value);if(!rep){st.textContent='Jawaban tidak berisi kode.';return}
            const p=projectFromReply(rep,ty.value);PRJ.save(p);SND.play('success');st.textContent='';openEdit(p)};
          N.claudeChat(id,S.d.aiKey,S.d.aiModel,'Kamu adalah pembuat mini-app yang teliti. Ikuti format jawaban yang diminta.',JSON.stringify([{role:'user',content:buildPrompt(ta.value,ty.value,lg.value)}]),16000);
        };
        out.append(go,st);
      }else{
        const cp=el('button','btn pri','1) '+T('Salin prompt'));
        cp.onclick=()=>{if(!ta.value.trim())return toast('Tulis dulu apa yang mau dibuat');N.copyText(buildPrompt(ta.value,ty.value,lg.value));toast('Prompt disalin. Tempel di Claude.')};
        const ob=el('button','btn','2) Buka claude.ai');ob.onclick=()=>openBrowser('https://claude.ai/new');
        const pa=el('textarea');pa.placeholder='3) Tempel jawaban Claude (yang berisi NAMA: dan blok kode) di sini';pa.style.marginTop='10px';
        const mk=el('button','btn pri','4) '+T('Buat aplikasi'));
        mk.onclick=()=>{const rep=parseReply(pa.value,lg.value);if(!rep)return toast('Tidak ada kode di jawaban yang ditempel');const p=projectFromReply(rep,ty.value);PRJ.save(p);SND.play('success');openEdit(p)};
        out.append(cp,ob,pa,mk);
      }
      sc.append(out);
    }
    function projects(){
      sc.innerHTML=`<h2>${T('Proyek')}</h2>`;const l=PRJ.list();
      if(!l.length)sc.append(el('p',null,'<small>Belum ada proyek. Buat dengan AI atau pakai Template.</small>'));
      for(const p of l){const c=el('div','card','<b>'+esc(p.name)+'</b> <small>· '+esc(TYPES[p.type]||p.type)+' · '+esc(p.lang)+'</small><br>');
        const o=el('button','btn pri','Buka editor'),i=el('button','btn',T('Pasang ke desktop')),d=el('button','btn',T('Hapus'));
        o.onclick=()=>openEdit(p);i.onclick=()=>{if(installProject(p))toast('Terpasang: '+p.name)};
        d.onclick=async()=>{if(await askYes(T('Hapus'),esc(p.name)+'?')){PRJ.del(p.id);draw()}};c.append(o,i,d);sc.append(c)}
    }
    function templates(){
      sc.innerHTML=`<h2>${T('Template')}</h2>`;const g=el('div','tpl');
      for(const [k,t] of Object.entries(TPL)){const x=el('button',null,'<b>'+esc(t.name)+'</b><br><small>'+esc(t.desc)+'</small>');x.onclick=()=>{const p=PRJ.fresh(k);PRJ.save(p);openEdit(p)};g.append(x)}
      sc.append(g);
    }
    function web(){
      sc.innerHTML=`<h2>${T('Browser')}</h2><p><small>Cari apa pun di web (referensi, aset, dokumentasi).</small></p>`;
      const i=el('input');i.type='text';i.placeholder=T('Cari di web atau ketik alamat');const go=el('button','btn pri',T('Cari'));
      const run=()=>openBrowser(i.value);go.onclick=run;i.onkeydown=e=>{if(e.key==='Enter')run()};sc.append(i,go);
      for(const [n,u] of [['Claude','https://claude.ai/new'],['MDN (HTML/JS)','https://developer.mozilla.org'],['three.js','https://threejs.org/docs'],['Python docs','https://docs.python.org/3']]){const b=el('button','btn',n);b.onclick=()=>openBrowser(u);sc.append(b)}
    }
    function settings(){
      sc.innerHTML='<h2>Pengaturan Claude Studios</h2>';const b=el('button','btn pri','Buka Pengaturan > Claude Studios');b.onclick=()=>openSettings('ai');sc.append(b);
      sc.append(el('p',null,'<small>Claude Studios gratis dipakai. Mode otomatis memanggil API Anthropic dengan key milikmu sendiri (berbayar per pemakaian oleh Anthropic). Pembaruan Claude Studios datang bersama pembaruan sistem DDTO 10.</small>'));
    }
    function editor(){
      const p=edit;let fn=Object.keys(p.files)[0],prevOn=false;
      sc.innerHTML='';const hd=el('div',null,'<h2 style="display:inline">'+esc(p.name)+'</h2> <small>'+esc(TYPES[p.type]||'')+' · '+esc(p.lang)+'</small>');sc.append(hd);
      const bar=el('div');bar.style.margin='8px 0';
      const btn=(t,fn,pri)=>{const x=el('button','btn'+(pri?' pri':''),t);x.onclick=fn;bar.append(x);return x};
      const ed=el('div','ed');const tabs=el('div','tabs'),ta=el('textarea'),prev=el('div','prev');prev.style.display='none';
      ta.spellcheck=false;ta.style.minHeight='220px';ta.oninput=()=>{p.files[fn]=ta.value};
      const showTabs=()=>{tabs.innerHTML='';for(const k of Object.keys(p.files)){const t=el('button',k===fn?'on':'',esc(k));t.onclick=()=>{fn=k;ta.value=p.files[fn];showTabs()};tabs.append(t)}
        const add=el('button',null,'+');add.onclick=async()=>{const n=await askText('Nama file','style.css');if(n&&!p.files[n]){p.files[n]='';fn=n;ta.value='';showTabs()}};tabs.append(add)};
      const save=()=>{p.files[fn]=ta.value;PRJ.save(p);toast(T('Tersimpan'))};
      btn('▶ '+T('Jalankan'),()=>{p.files[fn]=ta.value;prev.style.display='';prev.innerHTML='';const f=el('iframe');f.setAttribute('sandbox','allow-scripts');f.srcdoc=inlineHtml(p);prev.append(f);SND.play('open')},true);
      btn(T('Simpan'),save);
      btn('⬇ '+T('Pasang ke desktop'),()=>{p.files[fn]=ta.value;PRJ.save(p);if(installProject(p)){toast('Terpasang. Ada di Start & desktop.');launch(p.id)}},true);
      btn(T('Ekspor .ddto'),()=>{p.files[fn]=ta.value;exportDdto(p)});
      btn('Ganti nama',async()=>{const n=await askText(T('Nama'),p.name);if(n&&n.trim()){p.name=n.trim();PRJ.save(p);draw()}});
      btn(T('Tutup'),()=>{PRJ.save(p);edit=null;draw()});
      sc.append(bar,ed);ed.append(tabs,ta);sc.append(prev);ta.value=p.files[fn];showTabs();
      if(S.d.aiMode==='api'||true){const fx=el('div');fx.style.marginTop='8px';
        const ask=el('input');ask.type='text';ask.placeholder=S.d.aiMode==='api'?'Minta Claude mengubah: "tambah tombol restart", "perbaiki bug"…':'Minta ubah (mode gratis: akan menyalin prompt perubahan untuk ditempel ke Claude)';
        const go=el('button','btn pri','✨');
        go.onclick=()=>{
          if(!ask.value.trim())return;p.files[fn]=ta.value;
          const prompt=`Ini kode proyek "${p.name}" (${p.lang}):\n\`\`\`${p.lang==='html'?'html':p.lang==='js'?'javascript':'python'}\n${Object.values(p.files)[0]}\n\`\`\`\nUbah sesuai permintaan: ${ask.value}\n\nBalas dengan baris "NAMA: ${p.name}" lalu SATU blok kode berisi kode lengkap yang sudah diubah.`;
          if(S.d.aiMode!=='api'||!S.d.aiKey){N.copyText(prompt);toast('Prompt perubahan disalin. Tempel di Claude, lalu tempel jawabannya lewat "Buat dengan AI".');return}
          const id='ai'+Date.now();go.disabled=true;toast('Claude mengubah…');
          AI_CB[id]=(ok,text)=>{go.disabled=false;if(!ok){SND.play('error');return toast('Gagal: '+String(text).slice(0,140))}
            const rep=parseReply(text,p.lang);if(!rep)return toast('Jawaban tanpa kode');const k=Object.keys(p.files)[0];p.files[k]=rep.code;PRJ.save(p);SND.play('success');draw()};
          N.claudeChat(id,S.d.aiKey,S.d.aiModel,'Kamu adalah pembuat mini-app yang teliti.',JSON.stringify([{role:'user',content:prompt}]),16000);
        };
        fx.append(ask,go);sc.append(fx)}
    }
    draw();
  }});
}
