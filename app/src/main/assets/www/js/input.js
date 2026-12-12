
'use strict';
/* ===== Mouse virtual + Keyboard virtual (tanpa sentuhan langsung & tanpa keyboard HP) ===== */
let vOn=false,vx=innerWidth/2,vy=innerHeight/2,vDrag=null,kbOn=false,kbManual=false,vLast=0,vLastXY=[0,0];
const vcur=el('div','vcur','<svg viewBox="0 0 22 22"><path d="M2 1l0 17 4.5-4 3 7 3-1.4-3-6.8 6-.3z" fill="#fff" stroke="#000" stroke-width="1.3"/></svg>');
const vpad=el('div','vpad vui','<div class="vph"><b>Touchpad</b><button data-a="touch"></button><button data-a="drag">Seret</button><button data-a="min">▾</button></div><div class="vpa">geser = gerak · ketuk = klik<div class="vsc">⇅</div></div><div class="vpb"><button class="l">Klik kiri</button><button class="r">Klik kanan</button></div>');
const vkb=el('div','vkb vui');
document.body.append(vcur,vpad,vkb);
const vPlace=()=>{vx=Math.max(0,Math.min(innerWidth-2,vx));vy=Math.max(0,Math.min(innerHeight-2,vy));vcur.style.left=vx+'px';vcur.style.top=vy+'px'};
const noTouchOn=()=>vOn&&S.d.blockTouch!==false;
function refreshTouchBtn(){const b=$('[data-a=touch]',vpad);b.textContent='Sentuh: '+(S.d.blockTouch!==false?'Mati':'Hidup');b.classList.toggle('act',S.d.blockTouch!==false);document.body.classList.toggle('noTouch',noTouchOn())}
function setMouse(on,persist){vOn=on;if(persist!==false){S.d.vMouse=on;S.save()}vcur.style.display=on?'block':'none';vpad.classList.toggle('on',on);vkb.classList.toggle('wide',!on);vPlace();refreshTouchBtn();const b=$('#trayMouse');if(b)b.classList.toggle('act',on)}
const mopts=o=>Object.assign({bubbles:true,cancelable:true,clientX:vx,clientY:vy,pointerType:'mouse',pointerId:77,isPrimary:true,view:window,button:0,buttons:1},o||{});
const under=()=>{vcur.style.display='none';const e=document.elementFromPoint(vx,vy);vcur.style.display=vOn?'block':'none';return e};
function vDown(){const t=under();if(!t)return null;t.dispatchEvent(new PointerEvent('pointerdown',mopts()));t.dispatchEvent(new MouseEvent('mousedown',mopts()));return t}
function vUp(t){if(!t)return;t.dispatchEvent(new PointerEvent('pointerup',mopts({buttons:0})));t.dispatchEvent(new MouseEvent('mouseup',mopts({buttons:0})))}
function vClick(){
  const t=vDown();vUp(t);if(!t)return;
  t.dispatchEvent(new MouseEvent('click',mopts({buttons:0})));
  const now=Date.now();if(now-vLast<380&&Math.hypot(vx-vLastXY[0],vy-vLastXY[1])<8){t.dispatchEvent(new MouseEvent('dblclick',mopts({buttons:0})));vLast=0}else{vLast=now;vLastXY=[vx,vy]}
  if(/^(INPUT|TEXTAREA)$/.test(t.tagName))t.focus();
}
function vRight(){const t=under();if(t)t.dispatchEvent(new MouseEvent('contextmenu',mopts({button:2,buttons:2})))}
function vScroll(dy){let n=under();while(n&&n!==document.body){const st=getComputedStyle(n);if(/(auto|scroll)/.test(st.overflowY)&&n.scrollHeight>n.clientHeight){n.scrollTop+=dy;return}n=n.parentElement}}
(function(){
  const pa=$('.vpa',vpad),sc=$('.vsc',vpad);
  let last=null,moved=0,lastTap=0,t0=0,tapDrag=null;
  pa.addEventListener('pointerdown',e=>{if(e.target===sc)return;try{pa.setPointerCapture(e.pointerId)}catch{}last=[e.clientX,e.clientY];moved=0;t0=Date.now();if(!vDrag&&Date.now()-lastTap<320)tapDrag=vDown()});
  pa.addEventListener('pointermove',e=>{if(!last)return;const dx=e.clientX-last[0],dy=e.clientY-last[1];last=[e.clientX,e.clientY];moved+=Math.abs(dx)+Math.abs(dy);
    const k=S.d.mouseSpeed||1.8;vx+=dx*k;vy+=dy*k;vPlace();const tg=vDrag||tapDrag||under();if(tg)tg.dispatchEvent(new PointerEvent('pointermove',mopts({buttons:(vDrag||tapDrag)?1:0})))});
  const end=()=>{if(!last)return;last=null;
    if(tapDrag){vUp(tapDrag);tapDrag=null;lastTap=0;return}
    if(moved<10&&Date.now()-t0<300){if(vDrag){}else vClick();lastTap=Date.now()}};
  pa.addEventListener('pointerup',end);pa.addEventListener('pointercancel',end);
  let sy=null;sc.addEventListener('pointerdown',e=>{try{sc.setPointerCapture(e.pointerId)}catch{}sy=e.clientY});
  sc.addEventListener('pointermove',e=>{if(sy==null)return;vScroll((sy-e.clientY)*2.2);sy=e.clientY});
  sc.addEventListener('pointerup',()=>sy=null);sc.addEventListener('pointercancel',()=>sy=null);
  $('.l',vpad).onclick=e=>{if(e.isTrusted&&S.d.blockTouch===false)vClick();else if(!e.isTrusted)vClick();else vClick()};
  $('.r',vpad).onclick=vRight;
  $('[data-a=touch]',vpad).onclick=()=>{S.d.blockTouch=S.d.blockTouch===false;S.save();refreshTouchBtn()};
  $('[data-a=drag]',vpad).onclick=function(){if(vDrag){vUp(vDrag);vDrag=null;this.classList.remove('act')}else{vDrag=vDown();this.classList.toggle('act',!!vDrag)}};
  $('[data-a=min]',vpad).onclick=function(){vpad.classList.toggle('min');this.textContent=vpad.classList.contains('min')?'▴':'▾'};
})();
/* blokir sentuhan langsung ke layar (hanya touchpad & keyboard virtual yang boleh disentuh) */
for(const ty of ['pointerdown','pointerup','pointermove','pointercancel','touchstart','touchmove','touchend','touchcancel','mousedown','mouseup','click','dblclick','contextmenu']){
  window.addEventListener(ty,e=>{
    if(!noTouchOn()||!e.isTrusted)return;
    const touchy=ty.startsWith('touch')||e.pointerType==='touch'||(e.sourceCapabilities&&e.sourceCapabilities.firesTouchEvents);
    if(!touchy)return;
    if(e.target.closest&&e.target.closest('.vui'))return;
    e.preventDefault();e.stopImmediatePropagation();
  },{capture:true,passive:false});
}

/* ---------- keyboard virtual ---------- */
const SYMS={'1':'!','2':'@','3':'#','4':'$','5':'%','6':'^','7':'&','8':'*','9':'(','0':')','-':'_','=':'+','`':'~','[':'{',']':'}','\\':'|',';':':',"'":'"',',':'<','.':'>','/':'?'};
const KB={shift:false,caps:false,ctrl:false,alt:false,fn:false,clip:''};
const KROWS=[
 ['`','1','2','3','4','5','6','7','8','9','0','-','=',{k:'Backspace',l:'⌫',w:2}],
 [{k:'Tab',w:1.5},'q','w','e','r','t','y','u','i','o','p','[',']',{k:'\\',w:1.5}],
 [{k:'CapsLock',l:'Caps',w:1.8},'a','s','d','f','g','h','j','k','l',';',"'",{k:'Enter',w:2.2}],
 [{k:'Shift',w:2.4},'z','x','c','v','b','n','m',',','.','/',{k:'Shift',w:2.4}],
 [{k:'Ctrl',w:1.3},{k:'Meta',l:'Win',w:1.2},{k:'Alt',w:1.2},{k:'Fn',w:1},{k:' ',l:'Spasi',w:5},{k:'Delete',l:'Del',w:1.2},{k:'ArrowLeft',l:'←'},{k:'ArrowUp',l:'↑'},{k:'ArrowDown',l:'↓'},{k:'ArrowRight',l:'→'},{k:'Hide',l:'⌨▾',w:1.3}]
];
const FROW=[{k:'Escape',l:'Esc',w:1.4},...Array.from({length:12},(_,i)=>({k:'F'+(i+1)})),{k:'Home'},{k:'End'}];
function drawKb(){
  vkb.innerHTML='';const up=KB.shift!==KB.caps;
  const rows=KB.fn?[FROW,...KROWS]:KROWS;
  for(const r of rows){const row=el('div','vkr');
    for(const it of r){const o=typeof it==='string'?{k:it}:it,k=o.k;
      let lab=o.l||k;if(k.length===1&&/[a-z]/.test(k))lab=up?k.toUpperCase():k;else if(k.length===1&&KB.shift&&SYMS[k])lab=SYMS[k];
      const b=el('button',null,esc(lab));b.style.flexGrow=o.w||1;
      if((k==='Shift'&&KB.shift)||(k==='CapsLock'&&KB.caps)||(k==='Ctrl'&&KB.ctrl)||(k==='Alt'&&KB.alt)||(k==='Fn'&&KB.fn))b.classList.add('act');
      b.onclick=()=>kbPress(k);row.append(b)}
    vkb.append(row)}
}
const editable=t=>t&&(t.tagName==='TEXTAREA'||(t.tagName==='INPUT'&&!/^(button|checkbox|radio|range|color|file|submit|reset|image)$/.test(t.type)));
function kbPress(k){
  if(k==='Shift'){KB.shift=!KB.shift;return drawKb()}
  if(k==='CapsLock'){KB.caps=!KB.caps;return drawKb()}
  if(k==='Ctrl'){KB.ctrl=!KB.ctrl;return drawKb()}
  if(k==='Alt'){KB.alt=!KB.alt;return drawKb()}
  if(k==='Fn'){KB.fn=!KB.fn;return drawKb()}
  if(k==='Hide'){return hideKb(true)}
  let key=k;
  if(k.length===1){if(/[a-z]/.test(k)&&(KB.shift!==KB.caps))key=k.toUpperCase();else if(KB.shift&&SYMS[k])key=SYMS[k]}
  kbSend(key);KB.shift=false;KB.ctrl=false;KB.alt=false;drawKb();
}
function kbSend(key){
  const a=document.activeElement,t=a&&a!==document.body?a:document.body;
  const m={ctrl:KB.ctrl,alt:KB.alt,shift:KB.shift};
  const init={key,code:key.length===1?(/[a-z]/i.test(key)?'Key'+key.toUpperCase():key):key,bubbles:true,cancelable:true,ctrlKey:m.ctrl,altKey:m.alt,shiftKey:m.shift,metaKey:key==='Meta'};
  const notPrevented=t.dispatchEvent(new KeyboardEvent('keydown',init));
  if(notPrevented&&editable(t)&&key!=='Meta'&&key!=='Escape'&&!/^F\d+$/.test(key))kbEdit(t,key,m);
  t.dispatchEvent(new KeyboardEvent('keyup',init));
}
function kbEdit(t,key,m){
  const ta=t.tagName==='TEXTAREA';let s=null,e=null;try{s=t.selectionStart;e=t.selectionEnd}catch{}
  const val=t.value,fire=(d)=>t.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:d?'insertText':'deleteContentBackward',data:d||null}));
  const put=(text,from,to)=>{if(s==null){t.value=text?val+text:val.slice(0,-1)}else{t.setRangeText(text,from,to,'end')}fire(text)};
  const cur=s==null?val.length:s,end=s==null?val.length:e;
  if(m.ctrl){
    const k=key.toLowerCase();
    if(k==='a'){try{t.select()}catch{}}
    else if(k==='c'||k==='x'){const sel=val.slice(cur,end);if(sel){KB.clip=sel;N.copyText(sel);if(k==='x')put('',cur,end)}}
    else if(k==='v'){const go=x=>{if(x)put(x,cur,end)};if(navigator.clipboard&&navigator.clipboard.readText)navigator.clipboard.readText().then(x=>go(x||KB.clip),()=>go(KB.clip));else go(KB.clip)}
    return;
  }
  if(key.length===1)return put(key,cur,end);
  if(key==='Backspace'){if(cur!==end)put('',cur,end);else if(cur>0)put('',cur-1,cur);return}
  if(key==='Delete'){if(cur!==end)put('',cur,end);else if(cur<val.length)put('',cur,cur+1);return}
  if(key==='Enter'){if(ta)put('\n',cur,end);return}
  if(key==='Tab'){if(ta)put('\t',cur,end);return}
  const mv=p=>{try{t.setSelectionRange(p,p)}catch{}};
  if(key==='ArrowLeft')return mv(Math.max(0,cur-(cur!==end?0:1)));
  if(key==='ArrowRight')return mv(Math.min(val.length,end+(cur!==end?0:1)));
  const ls=val.lastIndexOf('\n',cur-1)+1,col=cur-ls;
  if(key==='Home')return mv(ta?ls:0);
  if(key==='End'){const le=val.indexOf('\n',cur);return mv(ta?(le<0?val.length:le):val.length)}
  if(ta&&key==='ArrowUp'){if(ls===0)return mv(0);const pl=val.lastIndexOf('\n',ls-2)+1;return mv(Math.min(pl+col,ls-1))}
  if(ta&&key==='ArrowDown'){const le=val.indexOf('\n',cur);if(le<0)return mv(val.length);const ne=val.indexOf('\n',le+1);return mv(Math.min(le+1+col,ne<0?val.length:ne))}
}
function showKb(manual){kbOn=true;kbManual=!!manual;vkb.classList.add('on');vkb.classList.toggle('wide',!vOn);drawKb();const b=$('#trayKb');if(b)b.classList.add('act')}
function hideKb(){kbOn=false;kbManual=false;vkb.classList.remove('on');const b=$('#trayKb');if(b)b.classList.remove('act')}
const isTextEl=t=>editable(t);
document.addEventListener('focusin',e=>{if(S.d.autoKb!==false&&isTextEl(e.target)&&!e.target.closest('.vui'))showKb(false)});
document.addEventListener('focusout',()=>setTimeout(()=>{if(kbOn&&!kbManual&&!isTextEl(document.activeElement))hideKb()},180));
/* kunci keyboard HP: kolom teks memakai inputmode=none */
function applyInputMode(root){
  const on=S.d.useVkb!==false;
  (root.querySelectorAll?root:document).querySelectorAll('input,textarea').forEach(i=>{if(on)i.setAttribute('inputmode','none');else if(i.getAttribute('inputmode')==='none')i.removeAttribute('inputmode')});
}
new MutationObserver(ms=>{if(S.d.useVkb===false)return;for(const m of ms)m.addedNodes.forEach(n=>{if(n.nodeType!==1)return;if(/^(INPUT|TEXTAREA)$/.test(n.tagName))n.setAttribute('inputmode','none');else if(n.querySelectorAll)applyInputMode(n)})}).observe(document.documentElement,{childList:true,subtree:true});
vkb.addEventListener('pointerdown',e=>e.preventDefault());vkb.addEventListener('mousedown',e=>e.preventDefault());
const inputInit=()=>{setMouse(S.d.vMouse!==false,false);applyInputMode(document);const k=$('#trayKb');k.innerHTML=IC.kb;k.onclick=()=>kbOn?hideKb():showKb(true);const m=$('#trayMouse');m.innerHTML=IC.mouse;m.onclick=()=>setMouse(!vOn)};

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
