'use strict';
/* ===== Browser: WebView asli milik Android di atas jendela (cadangan iframe saat demo) ===== */
let brSeq=0;const BRS={};
window.__br=(id,url,title,prog,back,fwd)=>{const b=BRS[id];if(b)b.update(url,title,prog,back,fwd)};
const SEARCH='https://www.google.com/search?q=';
function normUrl(v){v=v.trim();if(!v)return'https://www.google.com';if(/^https?:\/\//i.test(v))return v;if(/^[\w-]+(\.[\w-]+)+(\/.*)?$/.test(v))return'https://'+v;return SEARCH+encodeURIComponent(v)}
function openBrowser(url){
  const id='br'+(++brSeq);
  return createWindow({app:'browser#'+id,title:T('Browser'),icon:IC.globe,w:900,h:520,max:true,body(b,win){
    b.innerHTML='<div class="br"><div class="brb"><button data-a="back">◀</button><button data-a="fwd">▶</button><button data-a="rel">⟳</button><input placeholder="'+T('Cari di web atau ketik alamat')+'"><button data-a="ext" title="Buka di browser Android">↗</button></div><div class="brp"></div><div class="brv"></div></div>';
    const view=$('.brv',b),inp=$('input',b),pg=$('.brp',b);let native=false,cur='',frame=null;
    const rect=()=>{const r=view.getBoundingClientRect(),d=devicePixelRatio||1;return [r.left,r.top,r.width,r.height,d]};
    const go=u=>{u=normUrl(u);cur=u;inp.value=u;if(native)N.browserNav(id,'load',u);else if(frame)frame.src=u};
    const update=(u,t,p,bk,fw)=>{if(u){cur=u;if(document.activeElement!==inp)inp.value=u}if(t)win.setTitle(t.slice(0,40)+' - Browser');pg.style.width=(p<100?p:0)+'%';win.nb=bk;win.nf=fw};
    BRS[id]={update};
    const start=normUrl(url||'');
    const [x,y,w,h,d]=rect();
    const r=window.__demo?{ok:false}:N.browserOpen(id,start,x,y,w,h,d);
    if(r&&r.ok){native=true;cur=start;inp.value=start}
    else{frame=el('iframe');frame.src=start;view.append(frame);inp.value=start}
    /* posisi & tampil/sembunyi mengikuti jendela */
    const sync=()=>{if(!native)return;if(!win.el.isConnected)return;
      const vis=!win.min&&win.el.classList.contains('active')&&!modalOpen()&&!document.querySelector('.cm')&&!startEl.classList.contains('open')&&!flyEl.classList.contains('open')&&!sess.classList.contains('on');
      const [x,y,w,h,d]=rect();N.browserBounds(id,x,y,w,h,d,vis)};
    const t=setInterval(sync,200);
    $('[data-a=back]',b).onclick=()=>native?N.browserNav(id,'back',''):history.back();
    $('[data-a=fwd]',b).onclick=()=>native&&N.browserNav(id,'forward','');
    $('[data-a=rel]',b).onclick=()=>native?N.browserNav(id,'reload',''):frame&&(frame.src=frame.src);
    $('[data-a=ext]',b).onclick=()=>N.openExternal(cur);
    inp.onkeydown=e=>{if(e.key==='Enter'){go(inp.value);inp.blur()}};inp.onfocus=()=>inp.select();
    win.go=go;
    win.onClose=()=>{clearInterval(t);delete BRS[id];if(native)N.browserClose(id);return true};
  }});
}
const modalOpen=()=>$('#modal').classList.contains('open');
