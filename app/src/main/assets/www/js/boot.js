'use strict';
/* ===== Ikon desktop + start ===== */
let dsel='';
function renderDesktop(){
  const box=$('#icons');box.innerHTML='';
  const items=[{id:'pc',name:'PC ini',icon:IC.pc,open:()=>openExplorer('')},
    ...['explorer','ddtoparts','store','settings'].map(id=>appList().find(a=>a.id===id)).filter(Boolean),
    ...pkgApps.map(p=>appList().find(a=>a.id===p.id)).filter(Boolean)];
  for(const a of items){
    const d=el('div','dicon'+(dsel===a.id?' sel':''),a.icon+'<div>'+esc(a.name)+'</div>');
    let t=0;
    d.onclick=()=>{const n=Date.now();if(dsel===a.id&&n-t<400){dsel='';a.id==='pc'?a.open():launch(a.id);return}dsel=a.id;t=n;$$('.dicon',box).forEach(x=>x.classList.toggle('sel',x===d))};
    box.append(d);
  }
}
$('#desk').addEventListener('pointerdown',e=>{if(e.target===$('#desk')||e.target===$('#icons')){dsel='';$$('.dicon').forEach(x=>x.classList.remove('sel'))}});
$('#desk').addEventListener('contextmenu',e=>{
  if(e.target!==$('#desk')&&e.target!==$('#icons'))return;
  e.preventDefault();showMenu(e.clientX,e.clientY,[{t:'Segarkan',fn:()=>{reloadPkgs()}},{t:'Personalisasi',fn:()=>openSettings('pers')},{t:'Pengaturan tampilan',fn:()=>openSettings('sys')}]);
});
longPress($('#desk'),e=>{if(e.target===$('#desk')||e.target===$('#icons'))showMenu(e.clientX,e.clientY,[{t:'Segarkan',fn:reloadPkgs},{t:'Personalisasi',fn:()=>openSettings('pers')}])});

/* tombol Kembali Android: tutup jendela paling atas */
window.onBack=()=>{
  if($('#modal').classList.contains('open')){$('#modal').classList.remove('open');$('#modal').innerHTML='';return}
  if(cmEl){hideMenu();return}
  if(startEl.classList.contains('open')){closeStart();return}
  if(flyEl.classList.contains('open')){closeFly();return}
  const w=activeWin();if(w)closeWin(w);
};
window.onNativeResume=()=>updateStatus();

/* ===== mulai ===== */
S.load();S.apply();loadRoots();
const lr=N.listApps();pkgApps=lr&&lr.ok?lr.apps:[];
renderDesktop();renderStart();renderTasks();updateTray();updateStatus();
setInterval(updateTray,10000);setInterval(updateStatus,6000);
(function firstRun(){
  const p=N.hasAllFiles();
  if(p&&p.granted===false){
    modal({title:'Selamat datang di DDTO 10',body:'Agar Penjelajah File bisa membuka file HP kamu, izinkan <b>akses semua file</b> untuk aplikasi ini.',buttons:[{t:'Izinkan',v:true,pri:true},{t:'Nanti',v:false}]}).then(v=>{if(v)N.requestAllFiles()});
  }
})();
