'use strict';
/* ===== Mouse virtual (touchpad) + pintasan keyboard ala Windows, versi Android ===== */
const vcur=el('div','vcur','<svg viewBox="0 0 22 22"><path d="M2 1l0 17 4.5-4 3 7 3-1.4-3-6.8 6-.3z" fill="#fff" stroke="#000" stroke-width="1.3"/></svg>');
const vpad=el('div','vpad','Touchpad — geser = gerak · ketuk = klik<br>ketuk lalu tahan = seret<button class="l">Klik kiri</button><button class="r">Klik kanan</button>');
document.body.append(vcur,vpad);
let vx=innerWidth/2,vy=innerHeight/2,vOn=false;
const vPlace=()=>{vx=Math.max(0,Math.min(innerWidth-2,vx));vy=Math.max(0,Math.min(innerHeight-2,vy));vcur.style.left=vx+'px';vcur.style.top=vy+'px'};
function setMouse(on){vOn=on;vcur.style.display=on?'block':'none';vpad.classList.toggle('on',on);vPlace();const b=$('#trayMouse');if(b)b.classList.toggle('act',on)}
const mopts=(t,o)=>Object.assign({bubbles:true,cancelable:true,clientX:vx,clientY:vy,pointerType:'mouse',pointerId:77,isPrimary:true,view:window,button:0,buttons:1},o||{});
const under=()=>{vcur.style.display='none';const e=document.elementFromPoint(vx,vy);vcur.style.display='block';return e};
function vDown(){const t=under();if(!t)return null;t.dispatchEvent(new PointerEvent('pointerdown',mopts()));t.dispatchEvent(new MouseEvent('mousedown',mopts()));return t}
function vUp(t){if(!t)return;t.dispatchEvent(new PointerEvent('pointerup',mopts('',{buttons:0})));t.dispatchEvent(new MouseEvent('mouseup',mopts('',{buttons:0})))}
function vClick(){const t=vDown();vUp(t);if(t){t.dispatchEvent(new MouseEvent('click',mopts('',{buttons:0})));if(/INPUT|TEXTAREA/.test(t.tagName))t.focus()}}
function vRight(){const t=under();if(t)t.dispatchEvent(new MouseEvent('contextmenu',mopts('',{button:2,buttons:2})))}
(function(){
  let last=null,moved=0,lastTap=0,drag=null,t0=0;
  vpad.addEventListener('pointerdown',e=>{if(e.target.tagName==='BUTTON')return;vpad.setPointerCapture(e.pointerId);last=[e.clientX,e.clientY];moved=0;t0=Date.now();
    if(Date.now()-lastTap<320){drag=vDown()}});
  vpad.addEventListener('pointermove',e=>{if(!last)return;const dx=e.clientX-last[0],dy=e.clientY-last[1];last=[e.clientX,e.clientY];moved+=Math.abs(dx)+Math.abs(dy);vx+=dx*1.8;vy+=dy*1.8;vPlace();
    const tg=drag||under();if(tg)tg.dispatchEvent(new PointerEvent('pointermove',mopts('',{buttons:drag?1:0})))});
  const end=()=>{if(!last)return;last=null;
    if(drag){vUp(drag);drag=null;lastTap=0;return}
    if(moved<10&&Date.now()-t0<300){vClick();lastTap=Date.now()}};
  vpad.addEventListener('pointerup',end);vpad.addEventListener('pointercancel',end);
  $('.l',vpad).onclick=vClick;$('.r',vpad).onclick=vRight;
})();

/* ---- pintasan keyboard ---- */
let metaAlone=false;
document.addEventListener('keydown',e=>{
  if(e.key==='Meta'){metaAlone=true;return}
  const k=e.key.toLowerCase();
  if(e.metaKey){metaAlone=false;
    if(k==='l'){e.preventDefault();powerAction('lock')}
    else if(k==='e'){e.preventDefault();launch('explorer')}
    else if(k==='d'){e.preventDefault();$('#showdesk').click()}
    else if(k==='i'){e.preventDefault();launch('settings')}
    else if(k==='r'||k==='t'){e.preventDefault();launch('terminal')}
    else if(k==='m'){e.preventDefault();setMouse(!vOn)}
    return;
  }
  if(e.altKey&&k==='tab'){e.preventDefault();const vis=wins.filter(w=>!w.min);const a=activeWin();if(vis.length>1)focusWin(vis[(vis.indexOf(a)+1)%vis.length]);else if(wins.length)focusWin(wins[0]);return}
  if(e.altKey&&k==='f4'){e.preventDefault();const w=activeWin();if(w)closeWin(w);return}
  if(e.ctrlKey&&e.shiftKey&&k==='escape'){e.preventDefault();openTaskMgr();return}
  if(e.ctrlKey&&e.altKey&&k==='delete'){e.preventDefault();const r=innerWidth/2-100;
    showMenu(r,innerHeight/3,[{t:T('Kunci'),fn:()=>powerAction('lock')},{t:T('Keluar'),fn:()=>powerAction('signout')},{t:T('Pengelola Tugas'),fn:openTaskMgr},{t:T('Mulai ulang'),fn:()=>powerAction('restart')},{t:T('Matikan'),fn:()=>powerAction('shutdown')}])}
});
document.addEventListener('keyup',e=>{if(e.key==='Meta'&&metaAlone){metaAlone=false;startEl.classList.contains('open')?closeStart():openStart()}});
