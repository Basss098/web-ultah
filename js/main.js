/* ============================================
   main.js — Core logic penghubung semua halaman
   ============================================ */
(() => {
  'use strict';

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  const bgm = $('#bgm');
  const muteBtn = $('#muteBtn');
  let isMuted = false;

  /* ============ MUTE ============ */
  muteBtn.addEventListener('click', () => {
    isMuted = !isMuted;
    bgm.muted = isMuted;
    SFX.setMuted(isMuted);
    muteBtn.textContent = isMuted ? '🔇' : '🔊';
  });

  /* ============ LOADING SCREEN ============ */
  const loadingFill = $('#loadingFill');
  const startBtn = $('#startBtn');
  const loadingScreen = $('#loadingScreen');

  let progress = 0;
  const loadTimer = setInterval(() => {
    progress += Math.random() * 18 + 8;
    if (progress >= 100) {
      progress = 100;
      clearInterval(loadTimer);
      startBtn.classList.remove('hidden');
      $('.loading-text').textContent = 'Pesta siap dimulai!';
    }
    loadingFill.style.width = progress + '%';
  }, 220);

  startBtn.addEventListener('click', () => {
    SFX.click();
    bgm.volume = 0.45;
    bgm.play().catch(()=>{});
    loadingScreen.style.opacity = '0';
    loadingScreen.style.pointerEvents = 'none';
    setTimeout(() => loadingScreen.remove(), 700);
    goToPage('page1');
  });

  /* ============ PAGE NAVIGATION ============ */
  const pages = ['page1','page2','page3','page4','pageEnd'];
  function goToPage(id){
    pages.forEach(p => {
      const el = $('#' + p);
      if(!el) return;
      if(p === id){
        el.classList.add('active-page');
      } else {
        el.classList.remove('active-page');
      }
    });
    setPrincessMessage(id);
    $('#princess').classList.toggle('hidden', id === 'pageEnd');
    if(id === 'page4'){
      Blackhole.start($('#blackholeCanvas'));
      SFX.ambience();
      renderKnightNotes();
    } else {
      Blackhole.stop();
    }
    if(id === 'pageEnd'){
      startEndingFireworks();
    }
  }

  /* ============ PRINCESS COMPANION ============ */
  const princessMessages = {
    page1: 'Selamat ulang tahun awa jenong',
    page2: 'Baca pesan nya njirr',
    page3: 'HBD ayang kocak',
    page4: 'Ini buat jong na atu',
    pageEnd: 'Selamat ulang tahun cintaku'
  };
  const princessBubble = $('#princessBubble');
  function setPrincessMessage(pageId){
    const msg = princessMessages[pageId] || 'Selamat ulang tahun';
    princessBubble.textContent = msg;
    princessBubble.style.animation = 'none';
    void princessBubble.offsetWidth;
    princessBubble.style.animation = 'bubblePop .4s ease';
  }

  // Easter egg: klik putri 10x
  let princessClicks = 0;
  const princessEl = $('#princess');
  const eggDialog = $('#eggDialog');
  princessEl.addEventListener('click', () => {
    SFX.click();
    princessClicks++;
    if(princessClicks >= 10){
      princessClicks = 0;
      eggDialog.classList.remove('hidden');
      setTimeout(()=> eggDialog.classList.add('hidden'), 2200);
    }
  });

  /* ============ HOVER SFX (global, delegated) ============ */
  document.addEventListener('mouseover', (e) => {
    if(e.target.closest('.pixel-btn, .photo-frame, .special-letter, .gift-wrap, .envelope-wrap, .knight-note')){
      SFX.hover();
    }
  });

  /* ============ PAGE 1: GIFT BOX + FIREWORKS ============ */
  const giftBox = $('#giftBox');
  const giftWrap = $('#giftWrap');
  const fwCanvas = $('#fireworksCanvas');
  let giftOpened = false;

  giftWrap.addEventListener('click', () => {
    if(giftOpened) return;
    giftOpened = true;
    SFX.click();
    giftBox.classList.add('opened');
    setTimeout(() => { SFX.sparkle(); }, 150);
    setTimeout(() => {
      SFX.firework();
      launchHeartFireworks(fwCanvas, 2200);
    }, 500);
    setTimeout(() => {
      goToPage('page2');
    }, 2600);
  });

  /* Generic pseudo-3D heart fireworks system (reused for ending too) */
  function launchHeartFireworks(canvasEl, duration){
    const ctx = canvasEl.getContext('2d');
    const DPR = Math.min(window.devicePixelRatio || 1, 2);
    function resize(){
      canvasEl.width = canvasEl.clientWidth * DPR;
      canvasEl.height = canvasEl.clientHeight * DPR;
    }
    resize();
    let bursts = [];
    const colors = ['#ff2ec4','#ff6bd6','#ffd23f','#9b30ff','#00e5ff','#ff85a2'];

    function spawnBurst(){
      const x = Math.random()*canvasEl.width*0.7 + canvasEl.width*0.15;
      const y = Math.random()*canvasEl.height*0.45 + canvasEl.height*0.1;
      const color = colors[Math.floor(Math.random()*colors.length)];
      const particles = [];
      const count = 40;
      for(let i=0;i<count;i++){
        const angle = (Math.PI*2*i)/count + Math.random()*0.2;
        const hx = 16*Math.pow(Math.sin(angle),3);
        const hy = -(13*Math.cos(angle)-5*Math.cos(2*angle)-2*Math.cos(3*angle)-Math.cos(4*angle));
        const mag = Math.sqrt(hx*hx+hy*hy) || 1;
        const speed = (2 + Math.random()*1.5) * DPR;
        particles.push({
          x, y,
          vx: (hx/mag) * speed,
          vy: (hy/mag) * speed,
          life: 1,
          decay: 0.008 + Math.random()*0.006
        });
      }
      bursts.push({ particles, color });
    }

    let spawnCount = 0;
    const spawnInterval = setInterval(() => {
      spawnBurst();
      spawnCount++;
      if(spawnCount >= 6) clearInterval(spawnInterval);
    }, 260);

    const start = performance.now();
    function animate(ts){
      ctx.clearRect(0,0,canvasEl.width,canvasEl.height);
      bursts.forEach(b => {
        b.particles.forEach(p => {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.02 * DPR;
          p.life -= p.decay;
          if(p.life > 0){
            ctx.beginPath();
            ctx.globalAlpha = Math.max(p.life,0);
            ctx.fillStyle = b.color;
            ctx.shadowColor = b.color;
            ctx.shadowBlur = 8;
            ctx.arc(p.x, p.y, 2.4*DPR, 0, Math.PI*2);
            ctx.fill();
          }
        });
      });
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
      if(ts - start < duration){
        requestAnimationFrame(animate);
      } else {
        ctx.clearRect(0,0,canvasEl.width,canvasEl.height);
        clearInterval(spawnInterval);
      }
    }
    requestAnimationFrame(animate);
  }

  /* ============ PAGE 2: TYPING MESSAGE + MINIGAME ============ */
  const fullMessage = `Kepada Yang Mulia Tuan Putri Salwa Juwitaa, cahaya dari Kerajaan ini,

Perkenankan hamba, seorang kesatria yang telah bersumpah setia pada Tuan Putri, menuliskan surat ini dengan seluruh isi hati yang hamba miliki, Pada hari yang teramat istimewa ini, hari kelahiran Tuan Putri, izinkan hamba berlutut sejenak dan mempersembahkan kata-kata yang telah lama hamba simpan,

Hamba masih ingat betul saat pertama kali menginjakkan kaki di hadapan Tuan Putri, Dunia hamba yang dahulu sunyi dan tak berwarna, seketika berubah menjadi taman yang dipenuhi cahaya, Sejak hari itu, hamba bersumpah bahwa apa pun yang terjadi, hamba akan selalu berdiri di sisi Tuan Putri dalam suka maupun duka, dalam terang maupun gelapnya malam,

Sepanjang perjalanan yang telah kita lalui bersama, banyak hal yang hamba pelajari, Hamba belajar bahwa kebahagiaan sesungguhnya bukanlah singgasana emas atau mahkota berlian, melainkan tawa kecil Tuan Putri yang menggema di lorong-lorong istana ini. Hamba belajar bahwa keberanian sejati adalah tetap bertahan dan saling menguatkan, meski badai sesekali datang menerpa kerajaan kita

Tuan Putri, hamba tahu hamba bukanlah kesatria yang sempurna, Ada kalanya hamba gagal menjaga, ada kalanya hamba lalai dan membuat Tuan Putri kecewa, untuk semua itu, hamba memohon ampun sedalam-dalamnya namun satu hal yang tak pernah berubah dan tak akan pernah berubah kesetiaan dan cinta hamba kepada Tuan Putri

Pada hari ulang tahun ini, hamba berdoa kepada langit dan bintang-bintang di atas kerajaan kita, semoga Tuan Putri senantiasa diliputi kebahagiaan, kesehatan, dan kedamaian, Semoga setiap langkah Tuan Putri disertai keberuntungan, dan semoga tak ada satu pun kesedihan yang berani mendekat

Sebagai penutup surat ini, izinkan hamba menyatakan sekali lagi, di hadapan seluruh kerajaan dan langit yang menyaksikan hamba mencintai Tuan Putri Salwa Juwitaa, hari ini, esok, dan selama-lamanya. Selamat ulang tahun, Tuan Putri hamba tercinta

Hormat hamba Tuan Putri Salwa Juwitaa,
Kesatria yang setia menjaga hati Tuan Putri`;

  const messageText = $('#messageText');
  const minigame = $('#minigame');
  const envelopeWrap = $('#envelopeWrap');
  const scrollWrap = $('#scrollWrap');
  let typingDone = false;
  let typingTimeoutId = null;
  let envelopeOpened = false;

  envelopeWrap.addEventListener('click', () => {
    if(envelopeOpened) return;
    envelopeOpened = true;
    SFX.click();
    setTimeout(() => SFX.sparkle(), 100);
    envelopeWrap.style.transition = 'opacity .4s ease, transform .4s ease';
    envelopeWrap.style.opacity = '0';
    envelopeWrap.style.transform = 'scale(.85) translateY(-10px)';
    setTimeout(() => {
      envelopeWrap.classList.add('hidden');
      scrollWrap.classList.remove('hidden');
      scrollWrap.classList.add('opening');
      startMessageTyping();
    }, 380);
  });

  function startMessageTyping(){
    if(typingDone) { messageText.textContent = fullMessage; minigame.classList.remove('hidden'); return; }
    messageText.textContent = '';
    let i = 0;
    const speed = 22;
    function typeChar(){
      if(i < fullMessage.length){
        messageText.textContent += fullMessage[i];
        i++;
        if(i % 3 === 0) SFX.hover();
        typingTimeoutId = setTimeout(typeChar, speed);
      } else {
        typingDone = true;
        setTimeout(() => minigame.classList.remove('hidden'), 500);
      }
    }
    typeChar();
  }

  $('#choiceYes').addEventListener('click', () => {
    SFX.trumpet();
    goToPage('page3');
    initGallery();
  });
  $('#choiceNo').addEventListener('click', () => {
    SFX.click();
    minigame.classList.add('hidden');
    typingDone = false;
    if(typingTimeoutId) clearTimeout(typingTimeoutId);
    giftOpened = false;
    giftBox.classList.remove('opened');
    envelopeOpened = false;
    envelopeWrap.classList.remove('hidden');
    envelopeWrap.style.opacity = '';
    envelopeWrap.style.transform = '';
    scrollWrap.classList.add('hidden');
    scrollWrap.classList.remove('opening');
    goToPage('page1');
  });

  /* ============ PAGE 3: GALLERY ============ */
  const galleryTrack = $('#galleryTrack');
  const totalPhotos = 14;
  let galleryInit = false;

  function initGallery(){
    if(galleryInit) return;
    galleryInit = true;
    const frag = document.createDocumentFragment();
    for(let loop=0; loop<2; loop++){
      for(let i=1;i<=totalPhotos;i++){
        const num = String(i).padStart(2,'0');
        const frame = document.createElement('div');
        frame.className = 'photo-frame';
        const img = document.createElement('img');
        img.src = `assets/photos/photo${num}.jpeg`;
        img.alt = `Kenangan ${i}`;
        img.loading = 'lazy';
        frame.appendChild(img);
        frame.addEventListener('click', () => openLightbox(img.src));
        frag.appendChild(frame);
      }
    }
    galleryTrack.appendChild(frag);
  }

  const lightbox = $('#lightbox');
  const lightboxImg = $('#lightboxImg');
  function openLightbox(src){
    SFX.click();
    lightboxImg.src = src;
    lightbox.classList.remove('hidden');
    $('.gallery-viewport').classList.add('paused');
  }
  $('#lightboxClose').addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => { if(e.target === lightbox) closeLightbox(); });
  function closeLightbox(){
    lightbox.classList.add('hidden');
    $('.gallery-viewport').classList.remove('paused');
  }

  $('#blackholeMini').addEventListener('click', () => {
    SFX.firework();
    goToPage('page4');
  });

  /* ============ PAGE 4: BLACKHOLE LOVE ============ */
  const knightNotes = [
    {
      name: 'Dame Seraphina', head: 'mage1',
      msg: `Wahai Tuan Putri Salwa Juwitaa,

hamba dame seraphina, penyihir istana yang mengabdikan diri pada ramalan bintang dan cahaya bulan, Sejak dahulu, hamba selalu membaca takdir dari kerlip langit malam, dan setiap kali hamba menatap bintang-bintang itu, hamba selalu melihat satu cahaya yang paling terang cahaya itu adalah Tuan Putri

hamba telah menyaksikan banyak kerajaan berdiri dan runtuh, banyak takdir berubah arah dalam sekejap mata, namun satu hal yang tak pernah berubah dalam ramalan hamba tuan putri ditakdirkan untuk selalu dicintai, dijaga, dan dimuliakan, oleh siapa pun yang mengenal ketulusan hati Tuan Putri

pada hari kelahiran ini, hamba merapal doa terbaik yang hamba miliki, semoga setiap langkah Tuan Putri diterangi cahaya yang sama seperti yang selalu hamba lihat di langit cahaya yang hangat, yang menenangkan, dan yang tak pernah padam meski diterpa badai sekalipun

selamat ulang tahun, Tuan Putri hamba yang teramat berharga, semoga tahun ini membawa lebih banyak keajaiban daripada yang pernah ramalan hamba bayangkan.`
    },
    {
      name: 'Dame Anindya', head: 'mage2',
      msg: `Untuk Tuan Putri Salwa Juwitaa yang hamba junjung tinggi,

Hamba Dame Anindya, penjaga kuil api suci di ujung timur kerajaan meski hamba lebih terbiasa merapal mantra daripada merangkai kata-kata indah, izinkan hamba mencoba menuangkan apa yang hamba rasakan di hari istimewa ini

Keberadaan Tuan Putri bagi kerajaan ini seperti api suci yang hamba jaga siang dan malam kecil namun tak pernah padam, hangat namun mampu menerangi seluruh kegelapan. Banyak yang datang ke kuil hamba mencari ketenangan, namun hamba selalu tahu, ketenangan yang sesungguhnya ada pada senyuman Tuan Putri

Hari ini, di hari kelahiran Tuan Putri, hamba menyalakan api yang paling besar sebagai tanda syukur karena Tuan Putri telah lahir ke dunia ini semoga rencana baik Tuan Putri senantiasa berjalan lancar, dan semoga Tuan Putri tak pernah lupa betapa berharganya diri Tuan Putri bagi orang-orang di sekeliling Tuan Putri.

Selamat ulang tahun, Tuan Putri. Semoga kehangatan selalu menyertai setiap langkah Tuan Putri.`
    },
    {
      name: 'Sir Ragnar', head: 'assassin',
      msg: `Tuan Putri Salwa Juwitaa,

Hamba Sir Ragnar, kesatria bayangan yang bertugas menjaga kerajaan dari ancaman yang tak terlihat oleh mata biasa. Hamba telah menyaksikan banyak hal kelam di medan pertempuran, namun tak ada satu pun yang seindah caramu tersenyum saat hal-hal kecil membuat Tuan Putri bahagia

Sebagai seorang yang hidup dalam bayangan, hamba jarang menunjukkan diri, jarang pula berbicara lembut. Namun untuk Tuan Putri, izinkan hamba keluar dari bayangan sejenak dan berkata dengan jujur keanggunan Tuan Putri bukan hanya soal rupa, melainkan juga soal cara Tuan Putri memperlakukan setiap orang dengan ketulusan yang jarang hamba temui di dunia ini

Di hari ulang tahun ini, hamba bersumpah akan terus berjaga dalam diam, memastikan tak ada bahaya yang berani mendekati Tuan Putri. Semoga di usia yang baru ini, Tuan Putri semakin diliputi rasa percaya diri, semakin dicintai, dan semakin dikelilingi oleh orang-orang yang benar-benar tulus menghargai Tuan Putri

Selamat ulang tahun, Tuan Putri. Bayangan hamba akan selalu ada untuk menjaga cahaya Tuan Putri.`
    },
    {
      name: 'Sir Bramwell', head: 'beastman',
      msg: `Untuk Tuan Putri yang hamba lindungi dengan sepenuh jiwa,

Hamba Sir Bramwell, penjaga hutan di perbatasan kerajaan Wujud hamba mungkin menakutkan bagi sebagian orang, namun hati hamba selalu lembut untuk mereka yang tulus dan Tuan Putri adalah salah satu dari sedikit orang yang pernah memandang hamba tanpa rasa takut

Hamba masih ingat betul saat pertama kali Tuan Putri berjalan memasuki hutan hamba tanpa gentar, memperlakukan hamba bukan sebagai monster, melainkan sebagai sahabat. Sejak hari itu, hamba bersumpah akan menjaga hutan ini, dan menjaga Tuan Putri, selama akar-akar pohon ini masih tertanam di bumi

Pada hari kelahiran Tuan Putri ini, hamba mempersembahkan doa dari seluruh penjuru hutan: semoga Tuan Putri panjang umur, sehat selalu, dan senantiasa dilindungi dari segala hal buruk yang mungkin mengintai di luar sana

Selamat ulang tahun, Tuan Putri hamba. Semoga seluruh harapan baik Tuan Putri tumbuh subur, seperti pohon-pohon yang hamba jaga setiap harinya.`
    },
    {
      name: 'Sir Draven', head: 'blackknight',
      msg: `Kepada Tuan Putri Salwa Juwitaa,

Hamba Sir Draven, kesatria pemegang perisai besi yang bertugas menjaga gerbang utama kerajaan sudah bertahun-tahun hamba berdiri di gerbang ini, menyaksikan bagaimana kerajaan ini hidup dan bernapas hanya karena kehadiran Tuan Putri di dalamnya

Perisai yang hamba bawa ini telah menahan banyak serangan, namun tak ada beban yang lebih berat daripada rasa takut kehilangan seseorang yang begitu berharga bagi kerajaan ini. Karena itu, hamba bersumpah, selama perisai ini masih utuh di tangan hamba, tak akan ada satu pun ancaman yang bisa menyentuh Tuan Putri

Di hari ulang tahun Tuan Putri ini, izinkan hamba menyampaikan sesuatu yang jarang hamba ucapkan: Tuan Putri jauh lebih kuat dan lebih berharga daripada yang Tuan Putri sadari selama ini. Kerajaan ini berdiri tegak bukan hanya karena tembok dan menara, melainkan karena hati Tuan Putri yang selalu menjadi alasan bagi kami semua untuk terus berjuang

Selamat ulang tahun, Tuan Putri semoga tahun ini dipenuhi keajaiban dan perlindungan yang tak pernah putus.`
    },
    {
      name: 'Sir Alaric', head: 'cleric',
      msg: `Untuk Tuan Putri yang hamba sayangi sepenuh hati,

Hamba Sir Alaric, kesatria suci yang telah gugur dalam pertempuran terakhir demi menjaga kerajaan ini, meski raga hamba telah tiada, dan hamba kini hanya bisa mengirimkan doa dari kejauhan langit, hamba tak pernah sekali pun berhenti berharap yang terbaik untuk Tuan Putri

Dari alam yang jauh ini, hamba menyaksikan Tuan Putri tumbuh semakin kuat, semakin bijaksana, dan semakin dicintai oleh orang-orang di sekeliling Tuan Putri, setiap kali hamba mengingat Tuan Putri, hamba selalu percaya bahwa segala kebaikan yang Tuan Putri tabur akan kembali dalam bentuk yang jauh lebih indah

Pada hari kelahiran ini, izinkan hamba, dari alam baka, mempersembahkan berkat suci terakhir yang hamba miliki: semoga cinta, kesehatan, dan kebahagiaan tak pernah lelah menemani setiap langkah Tuan Putri, hari ini, esok, dan selama-lamanya

Selamat ulang tahun, Tuan Putri hamba yang teramat berharga. Meski hamba telah tiada, doa hamba untuk Tuan Putri tak akan pernah padam.`
    }
  ];

  const noteBoard = $('#noteBoard');
  const noteAvatar = $('#noteAvatar');
  const noteName = $('#noteName');
  const noteText = $('#noteText');
  const secretMsg = $('#secretMsg');
  let notesRendered = false;

  function renderKnightNotes(){
    if(notesRendered) return;
    notesRendered = true;
    const page4 = $('#page4');
    // Ring radius diatur agar tidak tumpang tindih dengan tombol AKHIRI INI di tengah.
    const radiusX = 40, radiusY = 34;
    const startAngle = -20; // derajat, mulai agak bawah kiri
    knightNotes.forEach((note, i) => {
      const el = document.createElement('div');
      el.className = 'knight-note';
      const angleDeg = startAngle + (360 / knightNotes.length) * i;
      const rad = angleDeg * Math.PI / 180;
      const top = 50 + Math.sin(rad) * radiusY;
      const left = 50 + Math.cos(rad) * radiusX;
      el.style.top = top + '%';
      el.style.left = left + '%';
      el.style.transform = 'translate(-50%,-50%)';
      el.style.animationDelay = (i*0.3) + 's';
      el.innerHTML = `<img src="assets/sprites/characters/${note.head}.png" alt="${note.name}"><span>${note.name}</span>`;
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        SFX.click();
        noteAvatar.src = `assets/sprites/characters/${note.head}.png`;
        noteAvatar.alt = note.name;
        noteName.textContent = note.name;
        noteText.textContent = note.msg;
        noteBoard.classList.remove('hidden');
      });
      page4.appendChild(el);
    });
  }

  $('#noteClose').addEventListener('click', () => {
    SFX.click();
    noteBoard.classList.add('hidden');
  });

  const endButton = $('#endButton');
  endButton.addEventListener('click', (e) => {
    e.stopPropagation();
    SFX.piano();
    goToPage('pageEnd');
  });

  let lastBhClick = 0;
  $('#blackholeCanvas').addEventListener('click', () => {
    const now = Date.now();
    if(now - lastBhClick < 350){
      secretMsg.classList.remove('hidden');
      secretMsg.style.animation = 'none';
      void secretMsg.offsetWidth;
      secretMsg.style.animation = 'fadeInOut 3.5s ease forwards';
      setTimeout(() => secretMsg.classList.add('hidden'), 3500);
    }
    lastBhClick = now;
  });

  /* ============ ENDING SCENE ============ */
  const endingCanvas = $('#endingFireworks');
  let endingStarted = false;
  let endingInterval = null;
  function startEndingFireworks(){
    if(endingStarted) return;
    endingStarted = true;
    launchHeartFireworks(endingCanvas, 6000);
    endingInterval = setInterval(() => {
      if($('#pageEnd').classList.contains('active-page')){
        launchHeartFireworks(endingCanvas, 3000);
      }
    }, 6000);
  }

  $('#replayBtn').addEventListener('click', () => {
    SFX.click();
    location.reload();
  });

  /* ============ EASTER EGGS ============ */
  // Tekan K -> semua kesatria hormat
  document.addEventListener('keydown', (e) => {
    if(e.key.toLowerCase() === 'k'){
      $$('.knight').forEach(k => {
        k.classList.add('salute');
        setTimeout(() => k.classList.remove('salute'), 900);
      });
      SFX.trumpet();
    }
  });

  // Klik bulan -> hujan hati piksel
  function triggerHeartRain(){
    SFX.sparkle();
    for(let i=0;i<28;i++){
      setTimeout(() => {
        const heart = document.createElement('div');
        heart.className = 'heart-rain-item';
        heart.style.left = Math.random()*100 + 'vw';
        heart.style.animationDuration = (2.5 + Math.random()*2) + 's';
        document.body.appendChild(heart);
        setTimeout(() => heart.remove(), 5000);
      }, i*60);
    }
  }
  document.addEventListener('click', (e) => {
    if(e.target.closest('.ending-moon')) triggerHeartRain();
  });

})();
