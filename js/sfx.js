/* ============================================
   SFX.js — Pixel sound effects via WebAudio API
   (Tidak pakai file eksternal, semua di-generate)
   ============================================ */
const SFX = (() => {
  let ctx = null;
  let muted = false;

  function getCtx(){
    if(!ctx){
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if(ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function envGain(ac, t0, attack, decay, peak){
    const g = ac.createGain();
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(peak, t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + attack + decay);
    return g;
  }

  function tone(freq, dur, type='square', vol=0.15, glideTo=null){
    if(muted) return;
    const ac = getCtx();
    const t0 = ac.currentTime;
    const osc = ac.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if(glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t0 + dur);
    const g = envGain(ac, t0, 0.01, dur, vol);
    osc.connect(g).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function click(){ tone(880, 0.08, 'square', 0.12); }

  function hover(){ tone(1400, 0.05, 'sine', 0.05); }

  function sparkle(){
    if(muted) return;
    for(let i=0;i<6;i++){
      setTimeout(()=> tone(600 + Math.random()*1400, 0.15, 'triangle', 0.08), i*45);
    }
  }

  function firework(){
    if(muted) return;
    tone(180, 0.25, 'sawtooth', 0.18, 60);
    setTimeout(()=>{
      for(let i=0;i<8;i++){
        setTimeout(()=> tone(700 + Math.random()*900, 0.12, 'triangle', 0.06), i*30);
      }
    }, 150);
  }

  function trumpet(){
    if(muted) return;
    [440, 554, 660, 880].forEach((f,i)=>{
      setTimeout(()=> tone(f, 0.28, 'sawtooth', 0.12), i*110);
    });
  }

  function ambience(){
    if(muted) return;
    const ac = getCtx();
    const t0 = ac.currentTime;
    const osc = ac.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(80, t0);
    const g = ac.createGain();
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(0.05, t0+1.2);
    g.gain.linearRampToValueAtTime(0, t0+3.5);
    osc.connect(g).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0+3.6);
  }

  function piano(){
    if(muted) return;
    const notes = [523, 659, 784, 659, 523, 392];
    notes.forEach((f,i)=>{
      setTimeout(()=> tone(f, 0.6, 'sine', 0.1), i*260);
    });
  }

  function setMuted(v){ muted = v; }

  return { click, hover, sparkle, firework, trumpet, ambience, piano, setMuted, getCtx };
})();
