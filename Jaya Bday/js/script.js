(() => {
'use strict';

// ── EXACT filenames from disk ──────────────────────────────────────────────
const IMG = 'assets/images/';
const TRIP = 'assets/Trip images/';

const FILES = {
  solo:    Array.from({length:13},(_,i)=>`Solo ${i+1}.jpeg`),
  mejaya:  ['Me and Jaya 1.jpeg','Me and Jaya 2.jpeg','Me and Jaya  3.jpeg'],
  trio:    Array.from({length:12},(_,i)=>`Trio ${i+1}.jpeg`),
  college: ['Clg Group Pic 1.jpeg','CLg group pic 2.jpeg','Clg Group pic 3.jpeg'],
  trip:    Array.from({length:17},(_,i)=>`Trip ${i+1}.jpeg`),
  funny:   ['Snap PIC.jpeg','Snap PIC 2.jpeg'],
  last:    'Last Pic.jpeg'
};

// All images for the lightbox pool
let lbPool = [];
let lbIdx  = 0;

// ── LIGHTBOX ───────────────────────────────────────────────────────────────
const lb       = document.getElementById('lightbox');
const lbImg    = document.getElementById('lbImg');
const lbCap    = document.getElementById('lbCaption');
const lbCount  = document.getElementById('lbCounter');
const lbClose  = document.getElementById('lbClose');
const lbPrev   = document.getElementById('lbPrev');
const lbNext   = document.getElementById('lbNext');

function openLB(src) {
  lbIdx = lbPool.indexOf(src);
  if (lbIdx < 0) { lbPool.push(src); lbIdx = lbPool.length - 1; }
  renderLB();
  lb.classList.add('open');
  document.body.style.overflow = 'hidden';
}
function renderLB() {
  const src = lbPool[lbIdx];
  lbImg.src = src;
  lbCap.textContent = decodeURIComponent(src.split('/').pop()).replace(/\.jpe?g$/i,'');
  lbCount.textContent = `${lbIdx+1} / ${lbPool.length}`;
}
function closeLB() { lb.classList.remove('open'); document.body.style.overflow = ''; }
lbClose.onclick = closeLB;
lb.querySelector('.lb-bg').onclick = closeLB;
lbPrev.onclick = () => { lbIdx = (lbIdx - 1 + lbPool.length) % lbPool.length; renderLB(); };
lbNext.onclick = () => { lbIdx = (lbIdx + 1) % lbPool.length; renderLB(); };
document.addEventListener('keydown', e => {
  if (!lb.classList.contains('open')) return;
  if (e.key === 'ArrowRight') lbNext.onclick();
  if (e.key === 'ArrowLeft')  lbPrev.onclick();
  if (e.key === 'Escape')     closeLB();
});

// Mobile swipe
let tsX = 0;
lb.addEventListener('touchstart', e => { tsX = e.touches[0].clientX; }, {passive:true});
lb.addEventListener('touchend',   e => {
  const dx = e.changedTouches[0].clientX - tsX;
  if (Math.abs(dx) > 50) { dx < 0 ? lbNext.onclick() : lbPrev.onclick(); }
});

// ── BIND CLICKABLE IMAGES ──────────────────────────────────────────────────
function bindClickImg(el) {
  if (el._lbBound) return;
  el._lbBound = true;
  const src = el.getAttribute('data-src');
  if (!src) return;
  if (!lbPool.includes(src)) lbPool.push(src);
  el.style.cursor = 'pointer';
  el.addEventListener('click', e => { e.stopPropagation(); openLB(src); });
}
function bindAll() {
  document.querySelectorAll('.clickimg').forEach(bindClickImg);
}

// ── TOAST ─────────────────────────────────────────────────────────────────
const toast = document.getElementById('toast');
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => toast.classList.remove('show'), 3000);
}

// ── FLOATING DECORATIONS ──────────────────────────────────────────────────
document.querySelectorAll('.fdecor').forEach(el => {
  el.addEventListener('click', e => {
    e.stopPropagation();
    showToast(el.dataset.msg);
    const r = el.getBoundingClientRect();
    confetti({ particleCount: 35, spread: 55, origin: { x:(r.left+r.width/2)/innerWidth, y:(r.top+r.height/2)/innerHeight }});
  });
});

// ── FLIP CARDS ─────────────────────────────────────────────────────────────
document.querySelectorAll('.flip-card').forEach(card => {
  card.addEventListener('click', () => {
    card.classList.toggle('flipped');
    if (card.classList.contains('flipped')) {
      const img = card.querySelector('.fc-back img');
      if (img) bindClickImg(img);
    }
  });
});

// ── AUDIO ─────────────────────────────────────────────────────────────────
const bgMusic  = document.getElementById('bgMusic');
const audioBtn = document.getElementById('audioBtn');
const audioIco = document.getElementById('audioIco');
bgMusic.volume = 0;
let musicStarted = false;

function startMusic() {
  if (musicStarted) return;
  musicStarted = true;
  bgMusic.play().catch(()=>{});
  let v = 0;
  const ramp = setInterval(() => {
    v = Math.min(v + 0.05, 0.5);
    bgMusic.volume = v;
    if (v >= 0.5) clearInterval(ramp);
  }, 200);
  audioBtn.style.display = 'flex';
  audioIco.className = 'fas fa-volume-up';
}

audioBtn.addEventListener('click', () => {
  if (bgMusic.paused) {
    bgMusic.play().catch(()=>{});
    audioIco.className = 'fas fa-volume-up';
  } else {
    bgMusic.pause();
    audioIco.className = 'fas fa-volume-mute';
  }
});

// ── INTRO SEQUENCE ─────────────────────────────────────────────────────────
const introScreen = document.getElementById('intro-screen');
const cakeScreen  = document.getElementById('cake-screen');
const mainContent = document.getElementById('mainContent');
const floatDecors = document.getElementById('floatDecors');

const lines = ['il1','il2','il3','il4','il5'];
const tl = gsap.timeline({ onComplete: showCake });
lines.forEach((id, i) => {
  tl.to(`#${id}`, { opacity:1, duration:1.2, ease:'power2.in' })
    .to(`#${id}`, { opacity:0, duration:1,   ease:'power2.out', delay:1.0 });
});
tl.to(introScreen, { opacity:0, duration:1.2, onComplete: () => introScreen.remove() });

function showCake() {
  cakeScreen.style.display = 'flex';
}

// ── CAKE ──────────────────────────────────────────────────────────────────
const cakeWrapper = document.getElementById('cake-wrapper');
const cakeMsg     = document.getElementById('cake-msg');
const btnEnter    = document.getElementById('btnEnter');
const flames      = document.querySelectorAll('.flame');

cakeWrapper.addEventListener('click', () => {
  flames.forEach(f => f.classList.add('out'));
  confetti({ particleCount:220, spread:130, origin:{y:0.5} });

  setTimeout(() => {
    gsap.to(cakeWrapper, { opacity:0, duration:.6, onComplete: () => {
      cakeWrapper.style.display = 'none';
      cakeMsg.style.display = 'block';
      gsap.from(cakeMsg, { opacity:0, scale:.85, duration:1 });
      startMusic(); // ← music starts HERE (after blowing)
    }});
  }, 1400);
});

btnEnter.addEventListener('click', () => {
  gsap.to(cakeScreen, { opacity:0, duration:1.2, onComplete: () => {
    cakeScreen.style.display = 'none';
    mainContent.style.display = 'block';
    floatDecors.style.display = 'block';
    gsap.to(mainContent, { opacity:1, duration:1.2, onComplete: () => {
      AOS.init({ duration:900, once:false, offset:80 });
      buildSliders();
      buildVault('all');
      buildCrazyGallery();
      bindAll();
      initParticles();
      initScrollHint();
    }});
  }});
});

// ── SCROLL HINT ───────────────────────────────────────────────────────────
function initScrollHint() {
  const hint = document.getElementById('scrollHint');
  if (hint) hint.addEventListener('click', () => {
    document.getElementById('sec-solo').scrollIntoView({behavior:'smooth'});
  });
}

// ── SLIDERS ───────────────────────────────────────────────────────────────
function makeSliderItem(src) {
  const d = document.createElement('div');
  d.className = 'hslider-item clickimg';
  d.setAttribute('data-src', src);
  d.innerHTML = `<img src="${src}" alt="" loading="lazy">`;
  return d;
}

function buildSliders() {
  const soloSlider = document.getElementById('soloSlider');
  FILES.solo.forEach(f => {
    soloSlider.appendChild(makeSliderItem(IMG + f));
  });

  const tripSlider = document.getElementById('tripSlider');
  FILES.trip.forEach(f => {
    tripSlider.appendChild(makeSliderItem(TRIP + f));
  });

  bindAll();
}

// ── CRAZY GALLERY ─────────────────────────────────────────────────────────
function buildCrazyGallery() {
  const cg = document.getElementById('crazyGallery');
  const captions = ['Meme Material 😂', 'Pure Chaos! 🤣'];
  FILES.funny.forEach((f, i) => {
    const src = IMG + f;
    const div = document.createElement('div');
    div.className = 'polaroid clickimg';
    div.setAttribute('data-src', src);
    div.innerHTML = `<img src="${src}" alt="Funny" loading="lazy"><p class="pol-cap">${captions[i]}</p>`;
    cg.appendChild(div);
  });
  bindAll();
}

// ── MEMORY VAULT ─────────────────────────────────────────────────────────
const VAULT_DATA = {
  solo:    FILES.solo.map(f => ({src: IMG + f,  cat:'solo'})),
  mejaya:  FILES.mejaya.map(f => ({src: IMG + f,  cat:'mejaya'})),
  trio:    FILES.trio.map(f => ({src: IMG + f,  cat:'trio'})),
  trip:    FILES.trip.map(f => ({src: TRIP + f, cat:'trip'})),
  college: FILES.college.map(f => ({src: IMG + f,  cat:'college'})),
  funny:   FILES.funny.map(f => ({src: IMG + f,  cat:'funny'})),
};
const ALL_VAULT = Object.values(VAULT_DATA).flat();
const CAPTIONS = {
  solo:'Birthday Boy', mejaya:'Me & Jaya', trio:'Trio', trip:'Trip', college:'College', funny:'Funny'
};

function buildVault(filter) {
  const grid = document.getElementById('vaultGrid');
  grid.innerHTML = '';
  lbPool = []; // reset pool when tab changes
  const items = filter === 'all' ? ALL_VAULT : VAULT_DATA[filter] || [];
  items.forEach((item, i) => {
    const el = document.createElement('div');
    let cls = 'mgitem clickimg';
    if (i % 7 === 0 && filter === 'all') cls += ' wide';
    if (i % 9 === 0 && filter === 'all') cls += ' tall';
    el.className = cls;
    el.setAttribute('data-src', item.src);
    el.innerHTML = `<img src="${item.src}" alt="${CAPTIONS[item.cat]||''}" loading="lazy"><div class="mgo">${CAPTIONS[item.cat]||'Memory'}</div>`;
    grid.appendChild(el);
    lbPool.push(item.src);
  });
  bindAll();
  // re-register static clickimgs
  document.querySelectorAll('.clickimg').forEach(bindClickImg);
}

document.querySelectorAll('.fbtn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.fbtn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    buildVault(btn.dataset.cat);
  });
});

// ── FINAL SURPRISE ─────────────────────────────────────────────────────────
const btnSurprise  = document.getElementById('btnSurprise');
const surpriseMsg  = document.getElementById('surpriseMsg');

btnSurprise.addEventListener('click', () => {
  btnSurprise.style.display = 'none';
  surpriseMsg.style.display = 'block';
  gsap.from(surpriseMsg, { opacity:0, scale:.8, duration:1 });
  gsap.to(bgMusic, { volume:1, duration:2 });

  const end = Date.now() + 14000;
  const iv = setInterval(() => {
    const left = end - Date.now();
    if (left <= 0) { clearInterval(iv); gsap.to(bgMusic, {volume:.5, duration:3}); return; }
    confetti({ particleCount: 40*(left/14000), spread:360, startVelocity:25, origin:{x:Math.random(), y:Math.random()*.5} });
  }, 280);

  const heart = confetti.shapeFromPath({
    path:'M167 72c19,-38 37,-56 75,-56 42,0 76,33 76,75 0,76 -76,151 -151,227 -76,-76 -151,-151 -151,-227 0,-42 33,-75 75,-75 38,0 57,18 76,56z',
    matrix:[0.0333,0,0,0.0333,-5.567,-5.533]
  });
  setTimeout(() => confetti({ shapes:[heart], colors:['#ff3366','#fff'], origin:{y:.7}, particleCount:100, scalar:2, spread:120 }), 1000);

  setTimeout(() => document.getElementById('sec-ending').scrollIntoView({behavior:'smooth'}), 3200);
});

// ── PARTICLES ─────────────────────────────────────────────────────────────
function initParticles() {
  if (typeof particlesJS === 'undefined') return;
  particlesJS('particles-js', {
    particles:{
      number:{value:55, density:{enable:true, value_area:800}},
      color:{value:['#ffffff','#f9d342','#1a2a5e']},
      shape:{type:'circle'},
      opacity:{value:.45, random:true, anim:{enable:true, speed:1, opacity_min:.1}},
      size:{value:2.5, random:true},
      line_linked:{enable:true, distance:140, color:'#ffffff', opacity:.12, width:1},
      move:{enable:true, speed:1.3, direction:'none', random:true, out_mode:'out'}
    },
    interactivity:{
      events:{onhover:{enable:true,mode:'grab'}, onclick:{enable:true,mode:'push'}, resize:true},
      modes:{grab:{distance:130, line_linked:{opacity:.8}}, push:{particles_nb:3}}
    },
    retina_detect:true
  });
}

})();
