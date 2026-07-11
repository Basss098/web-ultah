/* ============================================
   blackhole.js — 3D-style Heart Blackhole Particle System
   Smooth, interactive, 60fps target, canvas 2D w/ pseudo-3D projection
   ============================================ */
const Blackhole = (() => {
  let canvas, ctx, W, H, cx, cy;
  let particles = [];
  let running = false;
  let rafId = null;
  let pointer = { x: 0, y: 0, active: false };
  let t = 0;
  let listenersBound = false;
  // DPR dibatasi maks 2 supaya tidak lag di HP Android layar resolusi tinggi (DPR bisa 3-4)
  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  // Jumlah partikel dikurangi otomatis di layar kecil (HP) supaya animasi tetap mulus
  const NUM_PARTICLES = window.innerWidth < 700 ? 200 : 380;

  class Particle{
    constructor(){ this.reset(true); }
    reset(initial){
      this.angle = Math.random() * Math.PI * 2;
      this.radiusBase = 40 + Math.random() * (Math.min(W,H)*0.42);
      this.speed = (0.15 + Math.random()*0.35) * (Math.random()<0.5?1:-1);
      this.z = Math.random()*2 - 1;
      this.size = 0.6 + Math.random()*1.8;
      this.hueShift = Math.random();
      this.wobble = Math.random()*Math.PI*2;
    }
    update(dt){
      this.angle += this.speed * dt * 0.6;
      this.wobble += dt*0.8;
      this.radiusBase -= dt * 6;
      if(this.radiusBase < 18){
        this.reset(false);
        this.radiusBase = Math.min(W,H)*0.46;
      }
    }
  }

  function initParticles(){
    particles = [];
    for(let i=0;i<NUM_PARTICLES;i++) particles.push(new Particle());
  }

  function resize(){
    if(!canvas) return;
    W = canvas.width = canvas.clientWidth * DPR;
    H = canvas.height = canvas.clientHeight * DPR;
    cx = W/2; cy = H/2;
  }

  function heartShape(angle, scale){
    const a = angle;
    const x = 16 * Math.pow(Math.sin(a),3);
    const y = -(13*Math.cos(a) - 5*Math.cos(2*a) - 2*Math.cos(3*a) - Math.cos(4*a));
    return { x: x*scale/16, y: y*scale/16 };
  }

  function draw(dt){
    ctx.clearRect(0,0,W,H);

    const grad = ctx.createRadialGradient(cx,cy,0,cx,cy, Math.max(W,H)*0.6);
    grad.addColorStop(0, 'rgba(40,0,40,0.5)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0,0,W,H);

    const influenceRadius = Math.min(W,H)*0.35;
    const px = pointer.active ? pointer.x : cx + Math.sin(t*0.2)*40;
    const py = pointer.active ? pointer.y : cy + Math.cos(t*0.15)*30;

    const sorted = [...particles].sort((a,b)=> a.z - b.z);

    for(const p of sorted){
      p.update(dt);
      const scale = 1 + p.z*0.35;
      const heartScale = p.radiusBase * 0.9;
      const hp = heartShape(p.angle, heartScale);

      const rot = t * 0.08;
      let hx = hp.x * Math.cos(rot) - hp.y * Math.sin(rot) * 0.3;
      let hy = hp.x * Math.sin(rot) * 0.3 + hp.y * Math.cos(rot);

      let fx = cx + hx * scale;
      let fy = cy + hy * scale * 0.92 + Math.sin(p.wobble)*3;

      const dx = fx - px, dy = fy - py;
      const dist = Math.sqrt(dx*dx+dy*dy) + 0.001;
      if(dist < influenceRadius){
        const force = (1 - dist/influenceRadius) * 22;
        fx += (dx/dist) * force;
        fy += (dy/dist) * force;
      }

      const depthAlpha = 0.35 + ((p.z+1)/2)*0.65;
      const hue = 300 + p.hueShift*40 - 20;
      const size = p.size * scale * DPR;

      ctx.beginPath();
      ctx.arc(fx, fy, Math.max(0.5,size), 0, Math.PI*2);
      ctx.fillStyle = `hsla(${hue}, 100%, ${55+p.hueShift*20}%, ${depthAlpha})`;
      ctx.shadowColor = `hsla(${hue},100%,60%,0.8)`;
      ctx.shadowBlur = size*3;
      ctx.fill();
    }

    const coreGrad = ctx.createRadialGradient(cx,cy,0,cx,cy,60*DPR);
    coreGrad.addColorStop(0,'rgba(255,255,255,0.9)');
    coreGrad.addColorStop(0.3,'rgba(255,0,170,0.7)');
    coreGrad.addColorStop(1,'rgba(255,0,170,0)');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(cx,cy,60*DPR,0,Math.PI*2);
    ctx.fill();

    ctx.shadowBlur = 0;
  }

  let lastTime = 0;
  function loop(ts){
    if(!running) return;
    if(!lastTime) lastTime = ts;
    const dt = Math.min((ts-lastTime)/1000, 0.05);
    lastTime = ts;
    t += dt;
    draw(dt);
    rafId = requestAnimationFrame(loop);
  }

  function bindListeners(){
    if(listenersBound) return;
    listenersBound = true;
    window.addEventListener('resize', resize);
    canvas.addEventListener('mousemove', (e)=>{
      const r = canvas.getBoundingClientRect();
      pointer.x = (e.clientX - r.left) * DPR;
      pointer.y = (e.clientY - r.top) * DPR;
      pointer.active = true;
    });
    canvas.addEventListener('mouseleave', ()=> pointer.active = false);
    canvas.addEventListener('touchmove', (e)=>{
      const r = canvas.getBoundingClientRect();
      const touch = e.touches[0];
      pointer.x = (touch.clientX - r.left) * DPR;
      pointer.y = (touch.clientY - r.top) * DPR;
      pointer.active = true;
    }, {passive:true});
    canvas.addEventListener('touchend', ()=> pointer.active = false);
  }

  function start(canvasEl){
    canvas = canvasEl;
    ctx = canvas.getContext('2d');
    resize();
    initParticles();
    running = true;
    lastTime = 0;
    bindListeners();
    if(rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(loop);
  }

  function stop(){
    running = false;
    if(rafId) cancelAnimationFrame(rafId);
  }

  return { start, stop, resize };
})();
