'use strict';
/* ===== Terminal: shell Android asli (sh) di dalam sandbox aplikasi ===== */
const TERMS={};let termSeq=0;
window.__term=(id,chunk,done,code)=>{const t=TERMS[id];if(t)t.onData(chunk,done,code)};
function openTerminal(){
  return createWindow({app:'terminal#'+(++termSeq),title:T('Terminal'),icon:IC.term,w:720,h:420,body(b,win){
    b.innerHTML='<div class="term"><div class="out"></div><div class="tk"></div><div class="ln"><span></span>&nbsp;<input autocapitalize="off" autocomplete="off" spellcheck="false"></div></div>';
    const out=$('.out',b),inp=$('input',b),ps=$('.ln span',b),tk=$('.tk',b);
    let cwd=filesDir||'/',hist=[],hi=0,running=null;
    const print=s=>{out.append(document.createTextNode(s));out.scrollTop=out.scrollHeight};
    const prompt=()=>{ps.textContent=cwd+' $'};
    print('Windows-Claude DDTO 10 Terminal\nShell Android asli (sandbox aplikasi). Ketik "help".\n\n');prompt();
    const run=cmd=>{
      print(ps.textContent+' '+cmd+'\n');if(!cmd.trim())return;hist.push(cmd);hi=hist.length;
      const [c,...a]=cmd.trim().split(/\s+/);
      if(c==='clear'||c==='cls'){out.textContent='';return}
      if(c==='help'){print('Perintah bawaan: help, clear, cd <dir>, js <kode>, exit\nSelain itu dijalankan oleh shell Android (ls, cat, echo, ps, df, ping ...).\nCtrl+C menghentikan proses.\n');return}
      if(c==='exit'){closeWin(win);return}
      if(c==='js'){try{print(String((0,eval)(cmd.trim().slice(2)))+'\n')}catch(e){print('Error: '+e.message+'\n')}return}
      if(c==='cd'){
        const t=a.join(' ')||filesDir;const np=t.startsWith('/')?t:(cwd+'/'+t);
        const parts=[];for(const s of np.split('/')){if(s==='..')parts.pop();else if(s&&s!=='.')parts.push(s)}
        const p='/'+parts.join('/'),r=N.listDir(p);if(r&&r.ok){cwd=p;prompt()}else print('cd: '+t+': tidak ada\n');return;
      }
      const id='t'+Date.now()+Math.random().toString(36).slice(2,5);running=id;
      TERMS[id]={onData(ch,done,code){if(ch)print(ch);if(done){delete TERMS[id];running=null;if(code)print('[keluar '+code+']\n');inp.disabled=false;inp.focus()}}};
      inp.disabled=true;
      const r=N.execStart(id,cmd,cwd);if(r&&r.ok===false){print((r.err||'Gagal')+'\n');delete TERMS[id];running=null;inp.disabled=false}
    };
    const kill=()=>{if(running){N.execKill(running);print('^C\n')}};
    inp.onkeydown=e=>{
      if(e.key==='Enter'){const v=inp.value;inp.value='';run(v)}
      else if(e.key==='ArrowUp'){if(hi>0)inp.value=hist[--hi];e.preventDefault()}
      else if(e.key==='ArrowDown'){inp.value=hi<hist.length-1?hist[++hi]:'';hi=Math.min(hi+1,hist.length)}
      else if(e.ctrlKey&&e.key==='c')kill();
    };
    /* tombol bantu untuk keyboard layar */
    for(const [t,fn] of [['Ctrl+C',()=>{kill();inp.disabled=false}],['↑',()=>{if(hi>0)inp.value=hist[--hi]}],['ls',()=>{inp.value='ls -la'}],['clear',()=>run('clear')],['help',()=>run('help')]]){
      const x=el('button',null,t);x.onclick=()=>{fn();inp.focus()};tk.append(x)}
    out.onclick=()=>{if(!getSelection().toString())inp.focus()};
    win.onClose=()=>{if(running)N.execKill(running);return true};
    setTimeout(()=>inp.focus(),50);
  }});
}
