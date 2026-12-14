/* ===== Sahithi's Birthday Surprise — script.js ===== */
'use strict';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rand = (a, b) => a + Math.random() * (b - a);
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Login details (checked in the browser only, so this is a fun gate, not real security)
const LOGIN = { name: 'sahithi', id: 'RSD1' };

const BIRTHDAY_MSG =
  'May your special day be filled with endless happiness, beautiful memories, unexpected surprises and countless reasons to smile.\n\n' +
  'Keep smiling, keep shining and keep being the wonderful person you are!';

/* ---------- 1. TEDDY BEAR ILLUSTRATIONS (inline SVG, one per accessory) ---------- */
function teddySVG(kind) {
  const B = '#c68b59', L = '#efcfa8', D = '#4a2e1f';
  const armL = `<ellipse cx="44" cy="150" rx="15" ry="28" transform="rotate(25 44 150)" fill="${B}"/>`;
  const armR = kind === 'wave'
    ? `<g class="wave-arm"><ellipse cx="166" cy="108" rx="15" ry="28" transform="rotate(25 166 108)" fill="${B}"/></g>`
    : `<ellipse cx="156" cy="150" rx="15" ry="28" transform="rotate(-25 156 150)" fill="${B}"/>`;
  const mouth = kind === 'oops' ? 'M92 97 Q100 89 108 97' : 'M92 90 Q100 98 108 90';
  const tear = kind === 'oops' ? '<ellipse cx="119" cy="78" rx="3" ry="5" fill="#8fd3ff"/>' : '';
  const acc = {
    gift: '<rect x="76" y="138" width="48" height="40" rx="5" fill="#7ad7f0"/><rect x="96" y="138" width="8" height="40" fill="#ff5c9a"/><rect x="76" y="153" width="48" height="8" fill="#ff5c9a"/><circle cx="91" cy="134" r="7" fill="none" stroke="#ff5c9a" stroke-width="4"/><circle cx="109" cy="134" r="7" fill="none" stroke="#ff5c9a" stroke-width="4"/>',
    phones: `<path d="M56 74 Q54 18 100 18 Q146 18 144 74" stroke="#ff5c9a" stroke-width="8" fill="none" stroke-linecap="round"/><rect x="46" y="62" width="17" height="30" rx="8" fill="#ff5c9a"/><rect x="137" y="62" width="17" height="30" rx="8" fill="#ff5c9a"/>`,
    envelope: '<rect x="72" y="142" width="56" height="38" rx="4" fill="#fff" stroke="#ff9fc4" stroke-width="2"/><path d="M72 142 L100 164 L128 142" fill="none" stroke="#ff9fc4" stroke-width="2"/><circle cx="100" cy="164" r="5" fill="#ff5c9a"/>',
    party: '<path d="M76 38 L100 -10 L124 38Z" fill="#ff5c9a"/><circle cx="100" cy="-10" r="6" fill="#ffd43b"/><path d="M85 22 H115" stroke="#fff" stroke-width="4"/>',
  }[kind] || '';
  return `<svg viewBox="0 -16 200 236" role="img" aria-label="Cute teddy bear" xmlns="http://www.w3.org/2000/svg">
    <circle cx="62" cy="34" r="18" fill="${B}"/><circle cx="62" cy="34" r="9" fill="#f6a5b8"/>
    <circle cx="138" cy="34" r="18" fill="${B}"/><circle cx="138" cy="34" r="9" fill="#f6a5b8"/>
    <ellipse cx="68" cy="202" rx="24" ry="17" fill="${B}"/><ellipse cx="132" cy="202" rx="24" ry="17" fill="${B}"/>
    <ellipse cx="100" cy="150" rx="50" ry="54" fill="${B}"/><ellipse cx="100" cy="158" rx="32" ry="36" fill="${L}"/>
    ${armL}${armR}
    <circle cx="100" cy="72" r="46" fill="${B}"/>
    <circle cx="70" cy="86" r="8" fill="#ff9ec4" opacity=".55"/><circle cx="130" cy="86" r="8" fill="#ff9ec4" opacity=".55"/>
    <ellipse cx="100" cy="88" rx="19" ry="15" fill="${L}"/>
    <circle class="eye" cx="84" cy="68" r="5.5" fill="${D}"/><circle class="eye" cx="116" cy="68" r="5.5" fill="${D}"/>
    <circle cx="86" cy="66" r="1.8" fill="#fff"/><circle cx="118" cy="66" r="1.8" fill="#fff"/>
    <ellipse cx="100" cy="81" rx="6.5" ry="4.5" fill="${D}"/>
    <path d="${mouth}" stroke="${D}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    ${tear}${acc}</svg>`;
}
$$('[data-teddy]').forEach(el => { el.innerHTML = teddySVG(el.dataset.teddy); });
$$('[data-cake]').forEach(el => el.append($('#cake-tpl').content.cloneNode(true)));

/* ---------- 2. EFFECTS: floaters, confetti, fireworks ---------- */
const FLOATS = ['🎈', '✨', '⭐', '🎀', '🎈', '🌟'];
function floater(emoji, dur = rand(8, 14)) {
  if (reduceMotion || current === 1 || $$('.fl').length > 40) return;  // none on the login page
  const s = document.createElement('span');
  s.className = 'fl'; s.textContent = emoji;
  s.style.cssText = `left:${rand(0, 95)}%;font-size:${rand(18, 40)}px;animation-duration:${dur}s`;
  s.addEventListener('animationend', () => s.remove());
  $('#bg').append(s);
}
setInterval(() => floater(pick(FLOATS)), 900);
for (let i = 0; i < 6; i++) setTimeout(() => floater(pick(FLOATS)), i * 250);
function sparkleBurst(n = 14) { for (let i = 0; i < n; i++) setTimeout(() => floater(pick(['✨', '🎈', '⭐']), rand(4, 7)), i * 90); }

// Canvas particle system (confetti pieces and firework sparks)
const cv = $('#fx'), ctx = cv.getContext('2d');
let parts = [], raf = 0;
const COLORS = ['#ff5c9a', '#ffd43b', '#7ad7f0', '#b79cff', '#7be0a4', '#ff9f43'];
function resize() { cv.width = innerWidth; cv.height = innerHeight; }
addEventListener('resize', resize); resize();

function burst(x, y, type = 'fire') {
  if (reduceMotion) return;
  const fire = type === 'fire', n = fire ? 38 : 55, c = pick(COLORS);
  for (let i = 0; i < n; i++) {
    const a = rand(0, 6.283), s = fire ? rand(2, 5.5) : rand(3, 9);
    parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - (fire ? 0 : 5), g: fire ? .05 : .2,
      life: fire ? 65 : 120, color: fire ? c : pick(COLORS), w: fire ? 3 : 8, h: fire ? 3 : 4, r: rand(0, 6), fire });
  }
  if (!raf) loop();
}
function loop() {
  ctx.clearRect(0, 0, cv.width, cv.height);
  parts = parts.filter(p => p.life > 0);
  for (const p of parts) {
    p.x += p.vx; p.y += p.vy; p.vy += p.g; p.vx *= .99; p.life--; p.r += .15;
    ctx.globalAlpha = Math.min(1, p.life / 30); ctx.fillStyle = p.color;
    if (p.fire) { ctx.beginPath(); ctx.arc(p.x, p.y, p.w / 2, 0, 6.283); ctx.fill(); }
    else { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore(); }
  }
  ctx.globalAlpha = 1;
  if (parts.length) raf = requestAnimationFrame(loop); else { raf = 0; ctx.clearRect(0, 0, cv.width, cv.height); }
}
const confetti = (x = innerWidth / 2, y = innerHeight * .35) => { burst(x, y, 'conf'); setTimeout(() => burst(x - 80, y + 20, 'conf'), 150); setTimeout(() => burst(x + 80, y + 20, 'conf'), 300); };
const fireworks = (n = 6) => { for (let i = 0; i < n; i++) setTimeout(() => burst(rand(.15, .85) * innerWidth, rand(.1, .45) * innerHeight), i * 450); };

/* ---------- 3. TYPEWRITER ---------- */
function typeText(el, text, speed = 26) {
  const id = el._tw = (el._tw || 0) + 1;   // a new call cancels the previous one
  el.setAttribute('aria-label', text);
  if (reduceMotion) { el.textContent = text; return Promise.resolve(); }
  el.textContent = '';
  return new Promise(done => {
    let i = 0;
    (function step() {
      if (el._tw !== id) return done();
      el.textContent = text.slice(0, ++i);
      i < text.length ? setTimeout(step, speed) : done();
    })();
  });
}

/* ---------- 4. PAGE NAVIGATION ---------- */
let current = 1;
const onEnter = {
  3() { fireworks(); confetti(); typeText($('#bdayMsg'), BIRTHDAY_MSG, 24); },
  4() { sparkleBurst(10); },
  5() { buildStars(); },
  7() { fireworks(8); confetti(); },
};
function showPage(n) {
  const from = $('#page' + current), to = $('#page' + n);
  current = n;
  document.body.classList.toggle('login', n === 1);
  from.classList.remove('show');
  setTimeout(() => {
    from.classList.remove('active');
    to.classList.add('active'); to.scrollTop = 0;
    void to.offsetWidth;                       // force reflow so the fade-in plays
    to.classList.add('show');
    const h = to.querySelector('h1, h2'); if (h) h.focus({ preventScroll: true });
    if (onEnter[n]) onEnter[n]();
  }, reduceMotion ? 0 : 380);
}
$$('[data-go]').forEach(b => b.addEventListener('click', () => showPage(+b.dataset.go)));

/* ---------- 5. PAGE 1: LOGIN ---------- */
$('#loginForm').addEventListener('submit', e => {
  e.preventDefault();
  const name = $('#nameIn').value.trim().toLowerCase();
  const id = $('#idIn').value.trim().toUpperCase();
  const teddy = $('#loginTeddy');
  if (name === LOGIN.name && id === LOGIN.id.toUpperCase()) {
    $('#loginMsg').textContent = '';
    burst(innerWidth / 2, innerHeight / 3);
    showPage(2);
  } else {
    $('#loginMsg').textContent = "Oopsie! That doesn't look right. Teddy is a bit sad... try again 🧸";
    teddy.innerHTML = teddySVG('oops');
    teddy.classList.remove('shake'); void teddy.offsetWidth; teddy.classList.add('shake');
    setTimeout(() => { teddy.innerHTML = teddySVG('wave'); teddy.classList.remove('shake'); }, 2000);
  }
});

/* ---------- 6. PAGE 2: IDENTITY ---------- */
$('#yesBtn').addEventListener('click', () => {
  $('#confirmBtns').hidden = true; $('#yesMsg').hidden = false;
  sparkleBurst(); burst(innerWidth / 2, innerHeight / 3);
  setTimeout(() => showPage(3), 2200);
});
$('#noBtn').addEventListener('click', () => {
  $('#confirmBtns').hidden = true; $('#noBox').hidden = false; $('#whoIn').focus();
});
$('#whoForm').addEventListener('submit', e => {
  e.preventDefault();
  const who = $('#whoIn').value.trim();
  $('#whoMsg').textContent = `Haha, nice to meet you, ${who}! 😄 But this surprise belongs to Sahithi, so shhh... you saw nothing! 🙈🧸`;
  $('#whoMsg').hidden = false; $('#backBtn').hidden = false; $('#whoForm').hidden = true;
});
$('#backBtn').addEventListener('click', () => {
  $('#noBox').hidden = true; $('#whoMsg').hidden = true; $('#backBtn').hidden = true;
  $('#whoForm').hidden = false; $('#whoForm').reset(); $('#confirmBtns').hidden = false;
});

/* ---------- 7. PAGE 5: CAKE ---------- */
function buildStars() {
  const box = $('#stars'); box.innerHTML = '';
  for (let i = 0; i < 14; i++) {
    const s = document.createElement('span');
    s.textContent = '⭐'; s.hidden = true;
    s.style.cssText = `left:${rand(3, 92)}%;top:${rand(3, 90)}%;animation-delay:${rand(0, 1.4)}s`;
    box.append(s);
  }
}
let blown = false;
$('#bigCake').addEventListener('click', () => {
  if (blown) return;
  blown = true;
  const cake = $('#bigCake .cake');
  cake.classList.add('celebrate');                       // candles flare up
  setTimeout(() => cake.classList.add('out'), 1000);     // then get blown out
  confetti(); fireworks(3);
  $$('#stars span').forEach(s => { s.hidden = false; });  // glowing stars
  $('#cakeHint').hidden = true;
  $('#toLetter').hidden = false;
});

/* ---------- 8. PAGE 6: LETTER ---------- */
$('#env').addEventListener('click', () => {
  const env = $('#env'), letter = $('#letter');
  env.setAttribute('aria-expanded', 'true'); env.classList.add('gone');
  setTimeout(() => {
    env.hidden = true; letter.hidden = false;
    $$('p', letter).forEach((p, i) => { p.style.animationDelay = (reduceMotion ? 0 : i * .45) + 's'; });
    sparkleBurst(12); confetti();
    $('#toFinal').hidden = false;
    letter.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, reduceMotion ? 0 : 450);
});

/* ---------- 9. PAGE 7: FINAL HAPPY BIRTHDAY ---------- */
$('#againBtn').addEventListener('click', () => { fireworks(6); confetti(); sparkleBurst(12); });
