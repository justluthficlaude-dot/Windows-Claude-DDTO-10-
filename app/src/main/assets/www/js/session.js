'use strict';
/* ===== Akun, boot, layar kunci, daya ===== */
const sess=document.createElement('div');sess.id='sess';document.body.append(sess);
const LOC={id:'id-ID',en:'en-US',ms:'ms-MY',es:'es-ES'};
const locale=()=>LOC[S.d.lang]||'id-ID';
const ACC={
  get(){try{return JSON.parse(localStorage.getItem('ddto10acct')||'null')}catch{return null}},
  set(a){try{localStorage.setItem('ddto10acct',JSON.stringify(a))}catch{}},
  clear(){try{localStorage.removeItem('ddto10acct')}catch{}}
};
async function hashPw(pw,salt){
  try{
    if(window.crypto&&crypto.subtle){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(salt+':'+pw));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
  }catch{}
  let h=5381;for(const c of salt+':'+pw)h=((h<<5)+h+c.charCodeAt(0))|0;return 'w'+(h>>>0).toString(16);
}
const newSalt=()=>Math.random().toString(36).slice(2)+Date.now().toString(36);
const AV_COLORS=['#0078d7','#e3008c','#107c10','#d83b01','#8764b8','#00b7c3','#ffb900'];
const avatar=(a,size=96)=>`<div class="avatar" style="width:${size}px;height:${size}px;font-size:${size*.45}px;background:${esc(a.color||'#0078d7')}">${esc((a.name||'?').trim().charAt(0).toUpperCase()||'?')}</div>`;
const spinner='<div class="dots"><i></i><i></i><i></i><i></i><i></i></div>';
function wallStyle(){return S.d.wallCustom?`background-image:url('${S.wallData()}')`:`background-image:${WALLS[S.d.wall]||WALLS[0]}`}
function showSess(html,cls){sess.className='on '+(cls||'');sess.innerHTML=html;return sess}
function hideSess(){sess.classList.add('fade');setTimeout(()=>{sess.className='';sess.innerHTML=''},450)}
let sessBusy=false;

/* ---------- boot ---------- */
async function bootSequence(){
  sessBusy=true;
  showSess(`<div class="splash">${IC.logo}${spinner}</div>`,'black');
  SND.play('startup');
  await tick(2300);
  const a=ACC.get();
  if(!a){await oobe();return}
  if(a.hash)return lockScreen(true);
  await welcome(a);
}
async function welcome(a){
  showSess(`<div class="welcome">${avatar(a,120)}<h2>${esc(T('Halo, ')+a.name)}</h2>${spinner}</div>`,'blue');
  SND.play('logon');await tick(1500);hideSess();sessBusy=false;
}

/* ---------- OOBE: buat akun ---------- */
function oobe(){
  return new Promise(done=>{
    const acct={name:'',color:AV_COLORS[0],salt:newSalt(),hash:''};
    const card=(title,body,next,back)=>{
      showSess(`<div class="oobe"><div class="oc"><div class="logo">${IC.logo}</div><h2>${title}</h2><div class="ob">${body}</div><div class="ofoot">${back?'<button class="ob-btn" id="oBack">'+T('Kembali')+'</button>':'<span></span>'}<button class="ob-btn pri" id="oNext">${next}</button></div></div></div>`,'blue');
    };
    const step1=()=>{
      card(T('Pilih bahasa'),Object.entries(LANGS).map(([k,v])=>`<button class="lang ${S.d.lang===k?'on':''}" data-l="${k}">${v}</button>`).join(''),T('Berikutnya'));
      $$('.lang',sess).forEach(b=>b.onclick=()=>{setLang(b.dataset.l);step1()});
      $('#oNext').onclick=step2;
    };
    const step2=()=>{
      card(T('Buat akun Windows kamu'),`<label>${T('Nama')}<input id="oName" type="text" value="${esc(acct.name)}" maxlength="24" autocomplete="off"></label>
        <label>${T('Password (boleh dikosongkan)')}<input id="oPw" type="password" autocomplete="new-password"></label>
        <label>${T('Ulangi password')}<input id="oPw2" type="password" autocomplete="new-password"></label>
        <div class="sw" id="oCol">${AV_COLORS.map(c=>`<button data-c="${c}" style="background:${c}" class="${acct.color===c?'on':''}"></button>`).join('')}</div><div class="oerr" id="oErr"></div>`,T('Berikutnya'),true);
      $$('#oCol button',sess).forEach(b=>b.onclick=()=>{acct.color=b.dataset.c;$$('#oCol button',sess).forEach(x=>x.classList.toggle('on',x===b))});
      $('#oBack').onclick=step1;
      $('#oNext').onclick=async()=>{
        const n=$('#oName').value.trim(),p=$('#oPw').value,p2v=$('#oPw2').value,err=$('#oErr');
        if(!n){err.textContent=T('Isi nama dulu.');SND.play('error');return}
        if(p!==p2v){err.textContent=T('Password tidak sama.');SND.play('error');return}
        acct.name=n;acct.hash=p?await hashPw(p,acct.salt):'';step3();
      };
      $('#oName').focus();
    };
    const step3=()=>{
      card(T('Pilih tampilan'),`<div class="sw wps" id="oWp">${WALLS.map((w,k)=>`<button class="wp ${(!S.d.wallCustom&&S.d.wall===k)?'on':''}" data-k="${k}" style="background-image:${w}"></button>`).join('')}</div>
        <button class="ob-btn" id="oPhoto">${T('Pakai foto sendiri...')}</button>`,T('Selesai'),true);
      $$('#oWp .wp',sess).forEach(b=>b.onclick=()=>{S.d.wall=+b.dataset.k;S.clearWall();S.save();S.apply();step3()});
      $('#oPhoto').onclick=()=>pickWallpaper().then(ok=>{if(ok)step3()});
      $('#oBack').onclick=step2;
      $('#oNext').onclick=finish;
    };
    const finish=async()=>{
      ACC.set(acct);
      showSess(`<div class="welcome">${spinner}<h2 id="oMsg">${T('Hai')}</h2></div>`,'blue');
      for(const m of [T('Hai'),T('Kami sedang menyiapkan semuanya'),T('Ini hanya sebentar')]){$('#oMsg').textContent=m;await tick(1300)}
      showSess(`<div class="welcome">${avatar(acct,120)}<h2>${esc(T('Halo, ')+acct.name)}</h2>${spinner}</div>`,'blue');
      SND.play('success');await tick(1500);hideSess();sessBusy=false;done();
    };
    step1();
  });
}

/* ---------- layar kunci + masuk ---------- */
function lockScreen(fromBoot){
  const a=ACC.get()||{name:'DDTO',color:'#0078d7',hash:''};
  sessBusy=true;
  const draw=()=>{
    const d=new Date();
    $('.lk-t',sess).textContent=d.toLocaleTimeString(locale(),{hour:'2-digit',minute:'2-digit',hour12:false}).replace(':','.');
    $('.lk-d',sess).textContent=d.toLocaleDateString(locale(),{weekday:'long',day:'numeric',month:'long'});
  };
  showSess(`<div class="lock" style="${wallStyle()}"><div class="lk-time"><div class="lk-t"></div><div class="lk-d"></div></div>
    <div class="lk-hint">${T('Ketuk atau tekan Enter untuk masuk')}</div>
    <div class="lk-sys"><span id="lkWifi"></span><span id="lkBat"></span><button id="lkPow" title="${T('Daya')}">${IC.power}</button></div></div>`,'lock');
  draw();const tm=setInterval(()=>{if(!$('.lk-t',sess)){clearInterval(tm);return}draw()},10000);
  const wi=N.wifiInfo();if(wi&&wi.ok)$('#lkWifi').innerHTML=wi.connected?IC.wifi(lvl(wi.level)):IC.nowifi;
  const bt=N.batteryInfo();if(bt&&bt.ok)$('#lkBat').innerHTML=IC.bat(bt.level);
  $('#lkPow').onclick=e=>{e.stopPropagation();const r=e.currentTarget.getBoundingClientRect();showMenu(r.left-120,r.top-120,powerMenuItems())};
  const login=()=>{
    document.removeEventListener('keydown',key);
    showSess(`<div class="lock login" style="${wallStyle()}"><div class="lg">${avatar(a,128)}<h2>${esc(a.name)}</h2>
      ${a.hash?`<div class="pwrow"><input id="lgPw" type="password" placeholder="${T('Password')}" autocomplete="current-password"><button id="lgGo">→</button></div><div class="oerr" id="lgErr"></div>`:`<button class="ob-btn pri" id="lgGo">${T('Masuk')}</button>`}
      <button class="lk-link" id="lgOther">${T('Lupa password / setel ulang akun')}</button></div>
      <div class="lk-sys"><button id="lkPow2" title="${T('Daya')}">${IC.power}</button></div></div>`,'lock');
    $('#lkPow2').onclick=e=>{const r=e.currentTarget.getBoundingClientRect();showMenu(r.left-120,r.top-120,powerMenuItems())};
    const go=async()=>{
      if(a.hash){
        const pw=$('#lgPw').value;
        if(await hashPw(pw,a.salt)!==a.hash){$('#lgErr').textContent=T('Password salah.');SND.play('error');const g=$('.lg',sess);g.classList.remove('shake');void g.offsetWidth;g.classList.add('shake');$('#lgPw').select();return}
      }
      SND.play(fromBoot?'logon':'unlock');hideSess();sessBusy=false;
      if(fromBoot)showWelcomeBrief();
    };
    $('#lgGo').onclick=go;
    if(a.hash){$('#lgPw').onkeydown=e=>{if(e.key==='Enter')go()};setTimeout(()=>$('#lgPw').focus(),50)}
    $('#lgOther').onclick=async()=>{
      if(await askYes(T('Setel ulang akun'),T('Akun dan password DDTO 10 akan dihapus lalu kamu membuat akun baru. File di HP tidak ikut terhapus. Lanjutkan?'))){ACC.clear();hideSess();await oobe()}
    };
  };
  const key=e=>{if(sess.classList.contains('lock')&&!sess.classList.contains('login')&&(e.key==='Enter'||e.key===' ')){e.preventDefault();login()}};
  document.addEventListener('keydown',key);
  const lk=$('.lock',sess);lk.onclick=e=>{if(e.target.closest('.lk-sys')||e.target.closest('.cm'))return;login()};
  let sy=0;lk.addEventListener('touchstart',e=>{sy=e.touches[0].clientY},{passive:true});
  lk.addEventListener('touchend',e=>{if(sy-e.changedTouches[0].clientY>40)login()});
}
function showWelcomeBrief(){}

/* ---------- daya: tidur, matikan, mulai ulang, kunci, keluar ---------- */
function powerMenuItems(){return [
  {t:T('Tidur'),fn:()=>powerAction('sleep')},{t:T('Matikan'),fn:()=>powerAction('shutdown')},{t:T('Mulai ulang'),fn:()=>powerAction('restart')}]}
async function powerAction(kind){
  closeStart&&closeStart();closeFly&&closeFly();hideMenu();
  if(kind==='lock'){if(sessBusy)return;SND.play('lock');lockScreen(false);return}
  if(kind==='signout'){
    if(!await askYes(T('Keluar'),T('Semua jendela akan ditutup. Lanjutkan?')))return;
    SND.play('logoff');[...wins].forEach(w=>{w.el.remove()});wins.length=0;renderTasks();lockScreen(false);return;
  }
  if(kind==='sleep'){SND.play('lock');showSess('<div class="sleep">'+T('Ketuk untuk membangunkan')+'</div>','black');
    sess.onclick=()=>{sess.onclick=null;SND.play('unlock');lockScreen(false)};return}
  if(kind==='restart'||kind==='shutdown'){
    const msg=kind==='restart'?T('Memulai ulang'):T('Mematikan');
    SND.play('shutdown');showSess(`<div class="splash">${spinner}<h3>${msg}</h3></div>`,'blue');
    await tick(2800);
    if(kind==='restart'){if(window.Android&&window.Android.reloadShell)N.reloadShell();else location.reload();return}
    showSess('','black');await tick(400);
    if(window.Android&&window.Android.exit&&!window.__demo)N.exit();
    else{showSess('<div class="sleep">'+T('Layar mati. Ketuk untuk menyalakan.')+'</div>','black');sess.onclick=()=>{sess.onclick=null;location.reload()}}
  }
}

/* ---------- kunci otomatis saat aplikasi ditinggalkan ---------- */
let hiddenAt=0;
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){hiddenAt=Date.now();return}
  const a=ACC.get(),m=S.d.autoLock;
  if(a&&a.hash&&m>0&&hiddenAt&&!sessBusy&&Date.now()-hiddenAt>m*60000)lockScreen(false);
  hiddenAt=0;
});

/* ---------- wallpaper sendiri (foto dari HP) ---------- */
function pickWallpaper(){
  return new Promise(res=>{
    const inp=document.createElement('input');inp.type='file';inp.accept='image/*';
    inp.onchange=()=>{
      const f=inp.files[0];if(!f){res(false);return}
      const img=new Image(),url=URL.createObjectURL(f);
      img.onload=()=>{
        const k=Math.min(1,1600/Math.max(img.width,img.height)),c=document.createElement('canvas');
        c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);
        URL.revokeObjectURL(url);
        try{S.setWall(c.toDataURL('image/jpeg',.85));S.d.wallCustom=true;S.save();S.apply();toast(T('Latar belakang diganti'));res(true)}
        catch(e){toast(T('Foto terlalu besar'));res(false)}
      };
      img.onerror=()=>{URL.revokeObjectURL(url);toast(T('Tidak bisa membuka foto'));res(false)};
      img.src=url;
    };
    inp.click();
  });
}
