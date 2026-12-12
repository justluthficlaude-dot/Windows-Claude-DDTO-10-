'use strict';
/* ===== Template Claude Studios (isi proyek awal) ===== */
const TPL={
blank:{name:'Aplikasi kosong',desc:'Halaman HTML sederhana',lang:'html',type:'app',files:{'index.html':`<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Aplikasi Baru</title>
<style>body{font-family:system-ui,sans-serif;margin:0;display:grid;place-items:center;height:100vh;background:#101a33;color:#fff}
button{padding:12px 22px;font-size:18px;border:0;border-radius:8px;background:#0078d7;color:#fff}</style></head>
<body><div style="text-align:center"><h1 id="t">Halo dunia</h1><button onclick="n++;t.textContent='Diklik '+n+'x'">Klik aku</button></div>
<script>let n=0</script></body></html>`}},
tool:{name:'Alat: kalkulator',desc:'Contoh alat dengan tombol',lang:'html',type:'tool',files:{'index.html':`<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Kalkulator</title>
<style>body{margin:0;background:#1b1b1f;color:#fff;font-family:system-ui;display:flex;justify-content:center;padding:10px}
#c{width:min(320px,100%)}#d{background:#000;font-size:34px;text-align:right;padding:12px;min-height:44px;overflow:auto;border-radius:6px}
.g{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:8px}button{padding:14px 0;font-size:20px;border:0;border-radius:6px;background:#3a3a42;color:#fff}button.o{background:#0078d7}</style></head>
<body><div id="c"><div id="d">0</div><div class="g"></div></div>
<script>
const g=document.querySelector('.g'),d=document.getElementById('d');let s='';
'C ( ) /7 8 9 *4 5 6 -1 2 3 +0 . ⌫ ='.replace(/([/*+-])/g,' $1 ').split(/\\s+/).filter(Boolean).forEach(k=>{
 const b=document.createElement('button');b.textContent=k;if('/*-+='.includes(k))b.className='o';
 b.onclick=()=>{if(k==='C')s='';else if(k==='⌫')s=s.slice(0,-1);else if(k==='='){try{s=String(Function('"use strict";return ('+s+')')())}catch{s='Error'}}else s+=k;d.textContent=s||'0'};g.append(b)});
</script></body></html>`}},
game2d:{name:'Game 2D: hindari balok',desc:'Canvas, sentuh/geser atau panah',lang:'html',type:'game2d',files:{'index.html':`<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no"><title>Hindari Balok</title>
<style>html,body{margin:0;height:100%;background:#0b1020;overflow:hidden;touch-action:none}canvas{display:block;width:100%;height:100%}</style></head>
<body><canvas id="c"></canvas>
<script>
const c=document.getElementById('c'),x=c.getContext('2d');let W,H;
function rs(){W=c.width=innerWidth;H=c.height=innerHeight}addEventListener('resize',rs);rs();
let px=W/2,bl=[],sc=0,over=false,t=0,keys={};
addEventListener('keydown',e=>{keys[e.key]=1;if(over&&e.key===' ')reset()});addEventListener('keyup',e=>keys[e.key]=0);
function mv(e){const p=e.touches?e.touches[0]:e;px=p.clientX}
c.addEventListener('pointermove',mv);c.addEventListener('pointerdown',e=>{if(over)reset();mv(e)});
function reset(){bl=[];sc=0;over=false;t=0}
function loop(){
 x.fillStyle='#0b1020';x.fillRect(0,0,W,H);
 if(!over){t++;if(keys.ArrowLeft)px-=7;if(keys.ArrowRight)px+=7;px=Math.max(20,Math.min(W-20,px));
  if(t%Math.max(8,40-sc/50|0)===0)bl.push({x:Math.random()*W,y:-30,s:3+Math.random()*3+sc/400,w:20+Math.random()*40});
  bl.forEach(b=>b.y+=b.s);bl=bl.filter(b=>b.y<H+40);sc++;
  for(const b of bl)if(Math.abs(b.x-px)<b.w/2+16&&Math.abs(b.y-(H-50))<26)over=true}
 x.fillStyle='#e3008c';bl.forEach(b=>x.fillRect(b.x-b.w/2,b.y-12,b.w,24));
 x.fillStyle='#4aa3ff';x.fillRect(px-16,H-66,32,32);
 x.fillStyle='#fff';x.font='20px system-ui';x.fillText('Skor '+(sc/10|0),12,28);
 if(over){x.font='34px system-ui';x.textAlign='center';x.fillText('Game over — ketuk untuk main lagi',W/2,H/2);x.textAlign='left'}
 requestAnimationFrame(loop)}
loop();
</script></body></html>`}},
game3d:{name:'Game 3D: kumpulkan kubus',desc:'three.js (perlu internet), geser untuk bergerak',lang:'html',type:'game3d',files:{'index.html':`<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no"><title>Kumpulkan Kubus 3D</title>
<style>html,body{margin:0;height:100%;overflow:hidden;background:#0b1020;touch-action:none;font-family:system-ui}#hud{position:fixed;left:10px;top:8px;color:#fff;font-size:18px;text-shadow:0 1px 3px #000}</style></head>
<body><div id="hud">Memuat three.js…</div>
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js"}}</script>
<script type="module">
import * as THREE from 'three';
const hud=document.getElementById('hud');
const r=new THREE.WebGLRenderer({antialias:true});r.setSize(innerWidth,innerHeight);document.body.append(r.domElement);
const sc=new THREE.Scene();sc.background=new THREE.Color(0x0b1020);sc.fog=new THREE.Fog(0x0b1020,12,32);
const cam=new THREE.PerspectiveCamera(60,innerWidth/innerHeight,.1,100);cam.position.set(0,9,10);cam.lookAt(0,0,0);
sc.add(new THREE.HemisphereLight(0xffffff,0x223355,1.1));const dl=new THREE.DirectionalLight(0xffffff,1.2);dl.position.set(5,10,4);sc.add(dl);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(40,40),new THREE.MeshStandardMaterial({color:0x16264d}));ground.rotation.x=-Math.PI/2;sc.add(ground);
const me=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial({color:0x4aa3ff}));me.position.y=.5;sc.add(me);
const items=[];function spawn(){const m=new THREE.Mesh(new THREE.BoxGeometry(.6,.6,.6),new THREE.MeshStandardMaterial({color:0xffd166}));m.position.set((Math.random()-.5)*14,.5,(Math.random()-.5)*10);sc.add(m);items.push(m)}
for(let i=0;i<8;i++)spawn();
let score=0,target=new THREE.Vector3(),keys={};
const ray=new THREE.Raycaster(),pt=new THREE.Vector2();
function aim(e){pt.set(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1);ray.setFromCamera(pt,cam);const h=ray.intersectObject(ground)[0];if(h)target.copy(h.point)}
addEventListener('pointerdown',aim);addEventListener('pointermove',e=>{if(e.buttons||e.pointerType==='touch')aim(e)});
addEventListener('keydown',e=>keys[e.key]=1);addEventListener('keyup',e=>keys[e.key]=0);
addEventListener('resize',()=>{r.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()});
function tick(){
 if(keys.ArrowLeft)target.x=me.position.x-2;if(keys.ArrowRight)target.x=me.position.x+2;if(keys.ArrowUp)target.z=me.position.z-2;if(keys.ArrowDown)target.z=me.position.z+2;
 const d=target.clone().sub(me.position);d.y=0;if(d.length()>.1)me.position.add(d.setLength(Math.min(.18,d.length())));
 me.rotation.y+=.03;
 for(let i=items.length-1;i>=0;i--){const m=items[i];m.rotation.y+=.04;m.rotation.x+=.02;if(m.position.distanceTo(me.position)<.9){sc.remove(m);items.splice(i,1);score++;spawn()}}
 hud.textContent='Skor: '+score+'  (geser untuk bergerak)';r.render(sc,cam);requestAnimationFrame(tick)}
tick();
</script></body></html>`}},
js:{name:'JavaScript',desc:'Kode JS dengan console',lang:'js',type:'tool',files:{'main.js':`// Kode JavaScript. console.log tampil di layar.
const nama='DDTO';
console.log('Halo dari '+nama+'!');
for(let i=1;i<=5;i++)console.log(i+' x 7 = '+i*7);`}},
python:{name:'Python',desc:'Python lewat Pyodide (perlu internet)',lang:'python',type:'tool',files:{'main.py':`# Python berjalan lewat Pyodide (butuh internet saat pertama kali)
nama = "DDTO"
print("Halo dari", nama)
print(sum(i*i for i in range(1, 11)))`}}
};

/* pembungkus untuk proyek JS / Python agar jadi halaman HTML */
function wrapProject(p){
  const f=Object.assign({},p.files);
  if(p.lang==='js'&&!f['index.html']){
    const code=f['main.js']||'';
    f['index.html']='<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(p.name)+'</title><style>body{margin:0;background:#0c0c0c;color:#ddd;font:14px/1.4 Consolas,monospace}pre{margin:0;padding:10px;white-space:pre-wrap}.e{color:#ff6b6b}</style></head><body><pre id="o"></pre><canvas id="canvas" style="display:none"></canvas><script>const o=document.getElementById("o");const w=(c,a)=>{o.insertAdjacentHTML("beforeend","<span class=\\""+c+"\\">"+a.map(x=>{try{return typeof x==="object"?JSON.stringify(x):String(x)}catch{return String(x)}}).join(" ").replace(/</g,"&lt;")+"</span>\\n")};console.log=(...a)=>w("",a);console.error=(...a)=>w("e",a);onerror=(m)=>{w("e",[m])};<\/script><script src="main.js"><\/script></body></html>';
  }
  if(p.lang==='python'&&!f['index.html']){
    f['index.html']='<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(p.name)+'</title><style>body{margin:0;background:#0c0c0c;color:#ddd;font:14px/1.4 Consolas,monospace}pre{margin:0;padding:10px;white-space:pre-wrap}</style></head><body><pre id="o">Memuat Python…</pre><script src="https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js"><\/script><script>(async()=>{const o=document.getElementById("o");try{const py=await loadPyodide();o.textContent="";py.setStdout({batched:s=>o.textContent+=s+"\\n"});py.setStderr({batched:s=>o.textContent+=s+"\\n"});const r=await fetch("main.py");await py.runPythonAsync(await r.text())}catch(e){o.textContent+=String(e)}})()<\/script></body></html>';
  }
  return f;
}
/* gabungkan file lokal ke HTML agar bisa dipratinjau lewat srcdoc */
function inlineHtml(p){
  const f=wrapProject(p);let h=f['index.html']||'';
  h=h.replace(/<script([^>]*?)src=["']([^"':]+)["']([^>]*)><\/script>/gi,(m,a,s,b)=>f[s]!=null?'<script'+a+b+'>'+f[s].replace(/<\/script/gi,'<\\/script')+'<\/script>':m);
  h=h.replace(/<link[^>]*href=["']([^"':]+\.css)["'][^>]*>/gi,(m,s)=>f[s]!=null?'<style>'+f[s]+'</style>':m);
  if(p.lang==='python')h=h.replace('fetch("main.py")','Promise.resolve(new Response('+JSON.stringify(f['main.py']||'')+'))');
  return h;
}
