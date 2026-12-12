/* Bridge tiruan: dipakai hanya kalau dibuka di browser (tanpa APK), supaya tampilan bisa dicoba. */
(function(){
  if(window.Android)return;window.__demo=true;
  const now=Date.now(),P='/storage/emulated/0',J=JSON.stringify;
  const svg='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="#4aa3ff"/><circle cx="200" cy="150" r="80" fill="#ffd166"/></svg>');
  const fs={};
  const add=(p,o)=>fs[p]=Object.assign({d:false,s:0,m:now},o);
  ['','/Download','/Download/DDTO','/Documents','/Pictures','/DCIM','/DCIM/Camera','/Music','/Movies'].forEach(x=>add(P+x,{d:true}));
  add(P+'/Documents/catatan.txt',{t:'Halo dari DDTO 10!\n',s:19});
  add(P+'/Pictures/foto1.svg',{u:svg,s:900});add(P+'/Pictures/foto2.svg',{u:svg,s:900});
  add(P+'/Download/Contoh.zip',{s:123456});add(P+'/Download/DDTOParts.ddto',{s:90000});
  const ok=o=>J(Object.assign({ok:true},o||{})),er=m=>J({ok:false,err:m});
  const base=p=>p.slice(p.lastIndexOf('/')+1);
  const kids=p=>Object.keys(fs).filter(k=>k!==p&&k.startsWith(p+'/')&&!k.slice(p.length+1).includes('/'));
  let apps=[];
  window.__fileUrl=p=>fs[p]&&fs[p].u||'';
  window.Android={
    storageRoot:()=>ok({path:P,extra:[],files:'/data/files',cache:'/data/cache'}),
    storageInfo:()=>ok({total:128e9,free:61e9}),
    appVersion:()=>ok({version:'2.0.0 (demo)',code:2,android:'demo',device:'Browser'}),
    batteryInfo:()=>ok({level:76,charging:false}),
    hasAllFiles:()=>ok({granted:true}),requestAllFiles:()=>ok(),requestLocation:()=>ok(),
    listDir:p=>fs[p]&&fs[p].d?ok({items:kids(p).map(k=>({n:base(k),d:fs[k].d,s:fs[k].s,m:fs[k].m}))}):er('Folder tidak ada'),
    readText:p=>fs[p]&&fs[p].t!=null?ok({text:fs[p].t}):er('Bukan file teks'),
    writeText:(p,t)=>{add(p,{t,s:t.length});return ok()},
    mkdir:p=>{add(p,{d:true});return ok()},
    delete:p=>{Object.keys(fs).forEach(k=>{if(k===p||k.startsWith(p+'/'))delete fs[k]});return ok()},
    rename:(a,b)=>{if(fs[b])return er('Nama sudah dipakai');Object.keys(fs).forEach(k=>{if(k===a||k.startsWith(a+'/')){fs[b+k.slice(a.length)]=fs[k];delete fs[k]}});return ok()},
    copy:(a,b)=>{Object.keys(fs).forEach(k=>{if(k===a||k.startsWith(a+'/'))fs[b+k.slice(a.length)]=Object.assign({},fs[k])});return ok()},
    move(a,b){this.copy(a,b);this.delete(a);return ok()},
    openExternal:p=>{console.log('openExternal',p);return ok()},
    saveBegin:()=>ok({id:'x'}),saveChunk:()=>ok(),saveEnd:()=>ok({path:P+'/Download/DDTO/hasil.zip'}),
    wifiInfo:()=>ok({enabled:true,connected:true,internet:true,cellular:false,locationGranted:true,ssid:'Rumah-WiFi',rssi:-52,level:4,speed:433,ip:'192.168.1.23'}),
    wifiScan:()=>ok({list:[{ssid:'Rumah-WiFi',level:4,secure:true},{ssid:'Kantor_5G',level:3,secure:true},{ssid:'Warung-Free',level:2,secure:false},{ssid:'IndiHome-7A2F',level:1,secure:true}]}),
    openWifiSettings:()=>{console.log('open wifi settings');return ok()},
    download(url,dest,id){let g=0;const t=setInterval(()=>{g+=25000;const done=g>=100000;window.__dl&&window.__dl(id,Math.min(g,1e5),1e5,done,'');if(done)clearInterval(t)},120);
      if(/catalog/.test(url))add(dest,{t:J({apps:[{id:'ddtoparts',name:'DDTOParts',version:'4.0',description:'Pemisah PNG gabungan.',package:'DDTOParts.ddto'},{id:'contoh',name:'Kalkulator DDTO',version:'1.0',description:'Contoh mini-app.',package:'kalkulator.ddto'}]})});else add(dest,{s:1e5})},
    installPackage:p=>{const a={id:'demo-'+base(p).replace(/\W/g,''),name:base(p).replace(/\.ddto$/,''),version:'1.0',url:'about:blank'};apps=apps.filter(x=>x.id!==a.id).concat(a);return ok({app:a})},
    listApps:()=>ok({apps}),uninstallApp:id=>{apps=apps.filter(a=>a.id!==id);return ok()},
    execStart(id,cmd,cwd){setTimeout(()=>window.__term&&window.__term(id,'[demo] '+cmd+'\n(cwd '+cwd+')\n',false,0),80);setTimeout(()=>window.__term&&window.__term(id,'',true,0),200);return ok()},
    execKill:()=>ok(),
    browserOpen:()=>er('demo'),browserBounds:()=>ok(),browserNav:()=>ok(),browserClose:()=>ok(),
    claudeChat(id){setTimeout(()=>window.__ai&&window.__ai(id,true,'NAMA: Contoh Demo\n```html\n<!doctype html><meta name=viewport content="width=device-width"><body style="font-family:sans-serif;text-align:center;padding:30px"><h1>Halo dari Claude Studios</h1></body>\n```'),400)},
    installApp(mj,fj){const m=JSON.parse(mj),f=JSON.parse(fj);const blob=new Blob([f[m.entry||'index.html']||''],{type:'text/html'});
      const a={id:m.id,name:m.name,version:m.version||'1.0',url:URL.createObjectURL(blob),files:f,description:m.description||''};apps=apps.filter(x=>x.id!==a.id).concat(a);return ok({app:a})},
    readAppFile:(id,n)=>{const a=apps.find(x=>x.id===id);return a&&a.files&&a.files[n]!=null?ok({text:a.files[n]}):er('Tidak ada')},
    copyText:t=>{try{navigator.clipboard.writeText(t)}catch{}return ok()},
    otaState:()=>ok({active:false,version:''}),applyOta:()=>ok(),clearOta:()=>ok(),bootOk:()=>ok(),reloadShell:()=>{location.reload();return ok()},installApk:()=>ok(),
    toast:m=>console.log('toast',m),exit:()=>console.log('exit')
  };
})();
