'use strict';
const $ = s => document.querySelector(s);
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
history.scrollRestoration = 'manual';
scrollTo(0, 0);
root.classList.add('js');
const hideLoader = () => $('#loader').classList.add('done');
addEventListener('load', hideLoader);
setTimeout(hideLoader, 2500); // fallback jika font lambat

/* ---------- Laut: gelembung, ikan, percikan ---------- */
const cv = $('#sea'), c = cv.getContext('2d');
let W, H, sparks = [];
function resize() {
  const d = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  cv.width = W * d; cv.height = H * d;
  c.setTransform(d, 0, 0, d, 0, 0);
}
addEventListener('resize', resize); resize();
const rnd = (a, b) => a + Math.random() * (b - a);
const bubbles = Array.from({length: innerWidth < 700 ? 35 : 70}, () =>
  ({x: rnd(0, 1), y: rnd(0, 1), r: rnd(1, 4), v: rnd(.0004, .0016)}));
/* ---------- Penghuni laut ---------- */
const small = innerWidth < 700;
const make = (type, n, s, v, color) => Array.from({length: n}, () => ({type, color,
  s: rnd(...s), v: rnd(...v), u: rnd(-.1, 1.1), y: rnd(.1, .9), t: rnd(0, 9), dir: Math.random() < .5 ? -1 : 1}));
const creatures = [
  ...make('fish', small ? 4 : 7, [12, 22], [25, 45], '#45d6d0'),
  ...make('fish', small ? 2 : 4, [16, 26], [18, 30], '#a78bfa'),
  ...make('school', small ? 1 : 2, [5, 7], [35, 50], '#a4f4f0'),
  ...make('jelly', small ? 3 : 5, [16, 30], [8, 15], '#c4b0ff'),
  ...make('ray', 1, [38, 46], [14, 18], '#77bfd0'),
  ...make('turtle', 1, [24, 30], [12, 16], '#7fd6bd')
];
function dot(x, y, r, color) {
  c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
}
function oval(x, y, rx, ry, a = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, 7); c.fill();
}
function fish(s, t) {
  const tail = Math.sin(t * 5) * s * .3;
  c.beginPath(); c.moveTo(s, 0);
  c.quadraticCurveTo(0, -s * .75, -s, tail * .3);
  c.quadraticCurveTo(0, s * .75, s, 0); c.fill();
  c.beginPath(); c.moveTo(-s * .85, tail * .3);
  c.quadraticCurveTo(-s * 1.3, tail - s * .2, -s * 1.7, tail - s * .55);
  c.quadraticCurveTo(-s * 1.35, tail, -s * 1.7, tail + s * .55);
  c.quadraticCurveTo(-s * 1.3, tail + s * .2, -s * .85, tail * .3); c.fill();
  dot(s * .55, -s * .1, s * .08, '#031b2e');
}
const shapes = {
  fish,
  school(s, t) {
    for (let i = 0; i < 8; i++) {
      c.save();
      c.translate(-(i % 4) * s * 4 + (i > 3 ? s * 2 : 0), (i > 3 ? s * 3 : 0) + Math.sin(t * 2 + i) * s);
      fish(s, t + i);
      c.restore();
    }
  },
  jelly(s, t) {
    const p = Math.sin(t * 2), w = s * (1 - p * .14), h = s * (1 + p * .14);
    c.beginPath(); c.ellipse(0, 0, w, h, 0, Math.PI, 0);
    c.quadraticCurveTo(0, h * .35, -w, 0); c.fill();
    c.strokeStyle = c.fillStyle; c.lineWidth = 1.5; c.lineCap = 'round';
    for (let i = -2; i <= 2; i++) {
      c.beginPath(); c.moveTo(i * w * .35, 2);
      for (let k = 1; k <= 8; k++) c.lineTo(i * w * .35 + Math.sin(t * 2 - k * .6 + i) * k * .9, k * s * .3);
      c.stroke();
    }
  },
  ray(s, t) {
    const f = Math.sin(t * 1.6) * s * .55;
    c.beginPath(); c.moveTo(s, 0);
    c.quadraticCurveTo(s * .2, -s * .2, -s * .3, -s * .8 + f);
    c.quadraticCurveTo(-s * .3, -s * .1, -s, 0);
    c.quadraticCurveTo(-s * .3, s * .3, -s * .3, s * .7 + f);
    c.quadraticCurveTo(s * .2, s * .2, s, 0); c.fill();
    c.strokeStyle = c.fillStyle; c.lineWidth = 2; c.beginPath(); c.moveTo(-s * .8, 0);
    c.quadraticCurveTo(-s * 1.5, f * .3, -s * 2.2, 0); c.stroke();
  },
  turtle(s, t) {
    const a = Math.sin(t * 1.8) * .5;
    oval(s * .3, -s * .55, s * .7, s * .18, -.9 + a);
    oval(s * .3, s * .55, s * .7, s * .18, .9 - a);
    oval(-s * .7, -s * .45, s * .35, s * .13, .7);
    oval(-s * .7, s * .45, s * .35, s * .13, -.7);
    oval(0, 0, s, s * .68);
    oval(s * 1.2, 0, s * .34, s * .26);
  }
};
function swim(k, dt) {
  k.t += dt;
  const jelly = k.type === 'jelly';
  // ubur-ubur naik mengikuti denyutnya; yang lain meluncur mendatar
  if (jelly) {
    k.y -= k.v * (1 + Math.sin(k.t * 2 - 1) * .8) * dt / H;
    if (k.y < -.2) { k.y = 1.15; k.u = rnd(.05, .95); }
  } else {
    k.u += k.dir * k.v * dt / W;
    if (k.u > 1.3 || k.u < -.3) { k.dir *= -1; k.y = rnd(.1, .9); }
  }
  c.save();
  c.translate(k.u * W + (jelly ? Math.sin(k.t * .4) * 25 : 0), k.y * H + (jelly ? 0 : Math.sin(k.t * .8) * 18));
  if (!jelly) { c.scale(k.dir, 1); c.rotate(Math.cos(k.t * .8) * .08); }
  c.globalAlpha = .4; c.fillStyle = k.color;
  shapes[k.type](k.s, k.t);
  c.restore();
}
let before = performance.now();
function draw(now = before) {
  const dt = calm ? 0 : Math.min((now - before) / 1000, .05);
  before = now;
  const step = dt * 60; // kecepatan sama di layar 60 Hz maupun 120 Hz
  c.clearRect(0, 0, W, H);
  for (const b of bubbles) {
    b.y = (b.y - b.v * step + 1) % 1;
    dot(b.x * W + Math.sin(b.y * 20) * 8, b.y * H, b.r, '#a4f4f066');
  }
  for (const k of creatures) swim(k, dt);
  sparks = sparks.filter(p => p.life > 0);
  for (const p of sparks) {
    p.x += p.vx * step; p.y += p.vy * step; p.vy -= .015 * step; p.life -= .008 * step;
    c.globalAlpha = Math.max(p.life, 0);
    dot(p.x, p.y, p.r, p.color);
  }
  c.globalAlpha = 1;
  requestAnimationFrame(draw);
}
draw();
function burst(x, y, n = 90) {
  if (calm) return;
  for (let i = 0; i < n; i++) sparks.push({x, y, vx: rnd(-4, 4), vy: rnd(-4, 3), r: rnd(1.5, 5), life: 1,
    color: ['#A4F4F0', '#A78BFA', '#F5FAFA'][i % 3]});
}

/* ---------- Audio dibuat langsung oleh browser (tanpa file) ---------- */
let audio, master, playSong, soundOn = false;
function buildAudio() {
  audio = new (window.AudioContext || window.webkitAudioContext)();
  master = audio.createGain(); master.gain.value = .25; master.connect(audio.destination);
  const buf = audio.createBuffer(1, audio.sampleRate * 8, audio.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < data.length; i++) {
    last = (last + .02 * (Math.random() * 2 - 1)) / 1.02;
    data[i] = last * 2.5 * (.7 + .3 * Math.sin(i / data.length * Math.PI * 2)); // ombak
  }
  const src = audio.createBufferSource(), low = audio.createBiquadFilter();
  src.buffer = buf; src.loop = true; low.frequency.value = 400;
  src.connect(low).connect(master); src.start();
  // melodi Happy Birthday To You: [frekuensi, ketukan]
  const G = 392, A = 440, B = 494, C = 523, D = 587, E = 659, F = 698, G2 = 784;
  const song = [[G,.75],[G,.25],[A,1],[G,1],[C,1],[B,2], [G,.75],[G,.25],[A,1],[G,1],[D,1],[C,2],
    [G,.75],[G,.25],[G2,1],[E,1],[C,1],[B,1],[A,2], [F,.75],[F,.25],[E,1],[C,1],[D,1],[C,2]];
  let nextAt = 0;
  playSong = () => {
    if (!soundOn || $('#letter').open || audio.currentTime < nextAt) return;
    let t = audio.currentTime + .1;
    for (const [freq, beats] of song) {
      const length = beats * .55;
      const o = audio.createOscillator(), g = audio.createGain();
      o.type = 'triangle'; o.frequency.value = freq;
      g.gain.setValueAtTime(.0001, t);
      g.gain.exponentialRampToValueAtTime(.45, t + .04);
      g.gain.exponentialRampToValueAtTime(.0001, t + length * 1.4);
      o.connect(g).connect(master); o.start(t); o.stop(t + length * 1.4);
      t += length;
    }
    nextAt = t + 3; // jeda sebelum diulang
  };
  setInterval(playSong, 500);
}
function setSound(on) {
  try {
    if (!audio) buildAudio();
    soundOn = on;
    on ? audio.resume() : audio.suspend();
    if (on) playSong();
  } catch (e) { soundOn = false; }
  $('#sound').textContent = 'Lagu: ' + (soundOn ? 'nyala' : 'mati');
  $('#sound').setAttribute('aria-pressed', soundOn);
}
$('#sound').onclick = () => setSound(!soundOn);

/* ---------- Lilin & mutiara ---------- */
const centre = el => { const r = el.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 4]; };
function blowOut(candle) {
  if (candle.classList.contains('out')) return;
  candle.classList.add('out');
  burst(...centre(candle), 25);
  if (!document.querySelector('.candle:not(.out)')) {
    $('#blown').textContent = 'Semoga harapanmu sampai. Selamat ulang tahun ke-19, Marey.';
    burst(W / 2, H / 2, 180);
  }
}
for (let i = 1; i <= 5; i++) {
  const b = document.createElement('button');
  b.className = 'candle';
  b.setAttribute('aria-label', 'Tiup lilin ' + i);
  b.onclick = () => blowOut(b);
  $('.candles').append(b);
}
// usap: berlaku untuk jari maupun mouse yang ditahan
$('.candles').addEventListener('pointermove', e => {
  if (!e.buttons) return;
  const el = document.elementFromPoint(e.clientX, e.clientY);
  if (el && el.classList.contains('candle')) blowOut(el);
});
for (let i = 1; i <= 19; i++) {
  const b = document.createElement('button');
  b.setAttribute('aria-label', 'Mutiara ' + i);
  b.onclick = () => {
    b.classList.add('lit');
    const n = document.querySelectorAll('.pearls .lit').length;
    $('#count').textContent = n < 19 ? n + ' dari 19' : 'Semua menyala. Seterang itu harapan untukmu.';
    burst(...centre(b), 12);
  };
  $('.pearls').append(b);
}

/* ---------- Perjalanan ---------- */
$('#start').onclick = () => {
  setSound(true); // boleh berbunyi karena dipicu sentuhan
  document.body.classList.add('diving');
  burst(W / 2, H * .7, 140);
  setTimeout(() => {
    root.classList.remove('locked');
    $('#dive').scrollIntoView({behavior: calm ? 'auto' : 'smooth'});
  }, calm ? 0 : 1100);
};
$('#replay').onclick = () => {
  scrollTo({top: 0, behavior: 'instant'});
  root.classList.add('locked');
  document.body.classList.remove('diving');
  document.querySelectorAll('.lit,.open').forEach(e => e.classList.remove('lit', 'open'));
  $('#wished').textContent = '';
  document.querySelectorAll('.out').forEach(e => e.classList.remove('out'));
  $('#blown').textContent = '';
  $('#count').textContent = '0 dari 19';
};
function progress() {
  const p = Math.min(1, scrollY / (root.scrollHeight - innerHeight || 1));
  const surface = $('#end').offsetTop - innerHeight;
  const metres = scrollY > surface ? Math.max(0, (1 - (scrollY - surface) / innerHeight) * 60) : p * 70;
  $('#depth i').style.top = p * 100 + '%';
  $('#depth span').textContent = Math.round(metres) + ' m';
}
addEventListener('scroll', progress, {passive: true});

/* ---------- Kejutan ---------- */
document.querySelectorAll('[data-msg]').forEach(el => el.onclick = () => {
  el.classList.add('lit');
  $('#note h3').textContent = el.dataset.title;
  $('#note p').textContent = el.dataset.msg;
  $('#note').showModal();
});
$('#open').onclick = () => {
  $('.envelope').classList.add('open');
  setTimeout(() => { if (!$('#letter').open) $('#letter').showModal(); $('#letter').scrollTop = 0; }, calm ? 0 : 900);
};
$('#pearl').onclick = e => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.classList.add('lit');
  burst(r.x + r.width / 2, r.y + r.height / 2, 180);
  $('#wished').textContent = 'May the universe find a way to make your wishes come true.';
};
new IntersectionObserver(es => es.forEach(e => {
  e.target.classList.toggle('in', e.isIntersecting);
  if (e.isIntersecting) burst(W / 2, H * .6, 120);
}), {threshold: .5}).observe($('#day'));
