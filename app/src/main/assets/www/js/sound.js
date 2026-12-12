'use strict';
/* ===== Suara sistem: disintesis dengan WebAudio (semua nada buatan sendiri, tanpa file audio) ===== */
const SND=(()=>{
  let ctx=null;
  const AC=window.AudioContext||window.webkitAudioContext;
  const get=()=>{if(!AC)return null;if(!ctx)ctx=new AC();if(ctx.state==='suspended')ctx.resume().catch(()=>{});return ctx};
  const WAVE={klasik:'sine',lembut:'triangle',retro:'square'};
  const N=n=>440*Math.pow(2,(n-69)/12);                      // nomor MIDI -> Hz
  function tone(c,out,midi,t0,dur,{type='sine',gain=.3,attack=.01,slide=0}={}){
    const o=c.createOscillator(),g=c.createGain();
    o.type=type;o.frequency.setValueAtTime(N(midi),t0);
    if(slide)o.frequency.exponentialRampToValueAtTime(N(midi+slide),t0+dur);
    g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(gain,t0+attack);g.gain.exponentialRampToValueAtTime(.0008,t0+dur);
    o.connect(g);g.connect(out);o.start(t0);o.stop(t0+dur+.05);
  }
  function noise(c,out,t0,dur,gain){
    const len=Math.max(1,Math.floor(c.sampleRate*dur)),b=c.createBuffer(1,len,c.sampleRate),d=b.getChannelData(0);
    for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len);
    const s=c.createBufferSource(),g=c.createGain();s.buffer=b;g.gain.value=gain;s.connect(g);g.connect(out);s.start(t0);
  }
  const SOUNDS={
    startup:(c,o,w,t)=>{[48,55].forEach(m=>tone(c,o,m,t,2.6,{type:'sine',gain:.12,attack:.4}));
      [72,76,79,83,86,91].forEach((m,i)=>tone(c,o,m,t+.12+i*.17,2.2-i*.1,{type:w,gain:.16,attack:.02}))},
    logon:(c,o,w,t)=>[67,72,76,79].forEach((m,i)=>tone(c,o,m,t+i*.11,1.1,{type:w,gain:.2})),
    logoff:(c,o,w,t)=>[79,76,72,67].forEach((m,i)=>tone(c,o,m,t+i*.12,1,{type:w,gain:.2})),
    shutdown:(c,o,w,t)=>{[88,84,79,72,67].forEach((m,i)=>tone(c,o,m,t+i*.2,1.6-i*.15,{type:w,gain:.17}));tone(c,o,43,t,1.8,{gain:.1,attack:.3})},
    lock:(c,o,w,t)=>{tone(c,o,79,t,.5,{type:w,gain:.2});tone(c,o,72,t+.14,.7,{type:w,gain:.2})},
    unlock:(c,o,w,t)=>{tone(c,o,72,t,.5,{type:w,gain:.2});tone(c,o,79,t+.14,.7,{type:w,gain:.2})},
    notify:(c,o,w,t)=>{tone(c,o,81,t,.6,{type:w,gain:.22});tone(c,o,88,t+.12,.8,{type:w,gain:.2})},
    ding:(c,o,w,t)=>tone(c,o,84,t,.5,{type:w,gain:.2}),
    error:(c,o,w,t)=>{tone(c,o,52,t,.18,{type:'square',gain:.12});tone(c,o,48,t+.2,.3,{type:'square',gain:.12})},
    critical:(c,o,w,t)=>[72,67,60].forEach((m,i)=>tone(c,o,m,t+i*.16,.5,{type:'sawtooth',gain:.1})),
    success:(c,o,w,t)=>[72,76,79,84].forEach((m,i)=>tone(c,o,m,t+i*.09,.9,{type:w,gain:.2})),
    open:(c,o,w,t)=>tone(c,o,67,t,.16,{type:w,gain:.1,slide:10}),
    close:(c,o,w,t)=>tone(c,o,77,t,.16,{type:w,gain:.1,slide:-10}),
    min:(c,o,w,t)=>tone(c,o,72,t,.14,{type:w,gain:.08,slide:-7}),
    max:(c,o,w,t)=>tone(c,o,65,t,.14,{type:w,gain:.08,slide:7}),
    menu:(c,o,w,t)=>noise(c,o,t,.03,.12),
    click:(c,o,w,t)=>noise(c,o,t,.015,.08),
    device:(c,o,w,t)=>{tone(c,o,72,t,.25,{type:w,gain:.18});tone(c,o,79,t+.14,.35,{type:w,gain:.18})},
    unplug:(c,o,w,t)=>{tone(c,o,79,t,.25,{type:w,gain:.18});tone(c,o,72,t+.14,.35,{type:w,gain:.18})}
  };
  const LABEL={startup:'Mulai (boot)',logon:'Masuk akun',logoff:'Keluar akun',shutdown:'Matikan',lock:'Kunci layar',unlock:'Buka kunci',notify:'Notifikasi',ding:'Dialog',error:'Kesalahan',critical:'Peringatan kritis',success:'Berhasil',open:'Buka jendela',close:'Tutup jendela',min:'Kecilkan jendela',max:'Besarkan jendela',menu:'Menu muncul',click:'Klik',device:'Perangkat tersambung',unplug:'Perangkat terlepas'};
  const QUIET=new Set(['click','menu','open','close','min','max']);
  let last={};
  function play(name,force){
    const d=S.d;if(!d.sndOn&&!force)return;
    if(!force&&d.sndOff&&d.sndOff.includes(name))return;
    if(!force&&QUIET.has(name)&&!d.sndUi)return;
    const now=performance.now();if(!force&&last[name]&&now-last[name]<60)return;last[name]=now;
    const c=get();if(!c||!SOUNDS[name])return;
    const master=c.createGain();master.gain.value=Math.max(0,Math.min(1,(d.vol==null?70:d.vol)/100));master.connect(c.destination);
    try{SOUNDS[name](c,master,WAVE[d.sndScheme]||'sine',c.currentTime+.01)}catch(e){}
  }
  return {play,LABEL,names:Object.keys(SOUNDS),unlock:get,schemes:{klasik:'DDTO Klasik',lembut:'Lembut',retro:'Retro'}};
})();
/* browser/WebView butuh sentuhan pertama untuk membuka audio */
document.addEventListener('pointerdown',()=>SND.unlock(),{once:true,capture:true});
document.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('button,.ai,.tile,.row,.icell,.ni,.dicon,.cm'))SND.play('click')},true);
