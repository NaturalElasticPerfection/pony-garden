/* =====================================================================
   PONIES, CHICKENS, SEAGULLS & BUTTERFLIES  (creatures.js)
   ---------------------------------------------------------------------
   All creatures are drawn by code for now (placeholder art).
   The pony colours are in PONY_LOOKS below, easy to change.
   ===================================================================== */

// Your pony's look.
const PLAYER_LOOK = { body: '#ffe3f1', mane: '#a685ff', mane2: '#7ad3ff', eye: '#5b3a8c', hat: 'straw' };

// Police and SWAT ponies.
const POLICE_LOOK = { body: '#dbe7ff', mane: '#1e3a8a', mane2: '#3b5bdb', eye: '#1e3a8a', hat: 'police', vest: '#1e3a8a', vestText: 'POLICE' };
const SWAT_LOOK   = { body: '#b8bfcc', mane: '#2b2f3a', mane2: '#4b5563', eye: '#111827', hat: 'swat', vest: '#111827', vestText: 'SWAT' };

// The villagers. Change names and colours freely.
const VILLAGERS = [
  { name: 'Clover Dew',     body: '#d9f7e0', mane: '#ff9ec7', mane2: '#ffd6e8', eye: '#2f7a5a' },
  { name: 'Pebble Bloom',   body: '#e8e0ff', mane: '#ffcf56', mane2: '#ff9770', eye: '#6a4c93' },
  { name: 'Sunny Thistle',  body: '#fff3c4', mane: '#7ad3ff', mane2: '#b8f2e6', eye: '#3a5a98' },
  { name: 'Marzipan',       body: '#ffe0cc', mane: '#c77dff', mane2: '#e0aaff', eye: '#7b2cbf' },
  { name: 'Plum Drizzle',   body: '#dcd0ff', mane: '#ff70a6', mane2: '#ffd670', eye: '#9d0208' },
  { name: 'Biscuit Breeze', body: '#f5e6d3', mane: '#70d6ff', mane2: '#ff70a6', eye: '#22577a' },
  { name: 'Lumi Sparkle',   body: '#ffffff', mane: '#a2d2ff', mane2: '#cdb4db', eye: '#5a189a' },
];

const LINE_COL = 'rgba(90,45,100,0.55)';

function ell(ctx, x, y, rx, ry, rot, fill, line = true) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
  if (line) { ctx.lineWidth = 1.3; ctx.strokeStyle = LINE_COL; ctx.stroke(); }
}

/* A side-view pony. (x, y) = between the hooves on the ground.
   facing 1 = right, -1 = left. phase = walking animation. */
function drawPony(ctx, x, y, L, facing, phase, moving, t, size = 1, opts = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(facing * size, size);
  const bob = moving ? -Math.abs(Math.sin(phase)) * 2.2 : Math.sin(t * 2) * 0.6;
  const swingT = Math.sin(t * 2.5) * 0.15;

  ell(ctx, 0, 1, 22, 4, 0, 'rgba(70,30,90,0.15)', false);

  // tail
  ctx.save(); ctx.translate(-17, -27 + bob); ctx.rotate(0.3 + swingT + (moving ? Math.sin(phase) * 0.15 : 0));
  ell(ctx, -4, 4, 5, 8, 0.4, L.mane);
  ell(ctx, -7, 12, 4.5, 7, 0.2, L.mane2);
  ell(ctx, -6, 19, 4, 5.5, -0.2, L.mane);
  ctx.restore();

  if (opts.jetpack) ActionArt.jetpack(ctx, opts.thrust, t);
  const leg = (lx, off, far) => {
    const sw = moving ? Math.sin(phase + off) * 5 : 0;
    const lift = moving ? Math.max(0, Math.cos(phase + off)) * 2.5 : 0;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(lx, -16 + bob); ctx.lineTo(lx + sw, -2 - lift);
    ctx.strokeStyle = LINE_COL; ctx.lineWidth = 7.5; ctx.stroke();
    ctx.strokeStyle = far ? shade(L.body.length === 7 ? L.body : '#ffffff', -0.12) : L.body; ctx.lineWidth = 5.5; ctx.stroke();
    ell(ctx, lx + sw, -1.5 - lift, 3.6, 2.3, 0, far ? '#c9a6c9' : '#e7c7e7');
  };
  leg(-11, Math.PI, true); leg(11, 0, true);

  // body
  ell(ctx, 0, -22 + bob, 19, 11.5, 0, L.body);
  leg(-13, 0, false); leg(9, Math.PI, false);
  ell(ctx, -5, -27 + bob, 8, 3, -0.1, 'rgba(255,255,255,0.45)', false);
  if (L.vest) {
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, -22 + bob, 19, 11.5, 0, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = L.vest; ctx.fillRect(-9, -36 + bob, 20, 30);
    ctx.fillStyle = '#ffd60a'; ctx.font = 'bold 4.5px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(L.vestText, 1, -20 + bob);
    ctx.restore();
  }

  // neck
  ctx.beginPath();
  ctx.moveTo(6, -29 + bob); ctx.lineTo(13, -47 + bob); ctx.lineTo(23, -44 + bob); ctx.lineTo(17, -24 + bob); ctx.closePath();
  ctx.fillStyle = L.body; ctx.fill();
  ctx.beginPath(); ctx.moveTo(6, -29 + bob); ctx.lineTo(13, -47 + bob); ctx.strokeStyle = LINE_COL; ctx.lineWidth = 1.3; ctx.stroke();

  // head
  ell(ctx, 20, -48 + bob, 10.5, 10, 0, L.body);
  ell(ctx, 28, -42 + bob, 7.5, 5.8, 0.2, L.body);
  ctx.beginPath(); ctx.ellipse(20, -48 + bob, 9.5, 9, 0, 0, Math.PI * 2); ctx.fillStyle = L.body; ctx.fill();
  // ear
  ctx.beginPath(); ctx.moveTo(14, -55 + bob); ctx.lineTo(16, -66 + bob); ctx.lineTo(21, -57 + bob); ctx.closePath();
  ctx.fillStyle = L.body; ctx.fill(); ctx.strokeStyle = LINE_COL; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(16, -57 + bob); ctx.lineTo(16.5, -62 + bob); ctx.lineTo(19, -57.5 + bob); ctx.closePath();
  ctx.fillStyle = '#ffc2dc'; ctx.fill();

  // mane along the neck
  const manes = [[12, -54, 6], [8, -46, 6.5], [5, -38, 6], [3, -31, 5]];
  manes.forEach(([mx, my, mr], i) => ell(ctx, mx + Math.sin(t * 3 + i) * 0.6, my + bob, mr, mr * 1.15, 0.3, i % 2 ? L.mane2 : L.mane));
  ell(ctx, 23, -57 + bob, 5.5, 4, -0.5, L.mane); // forelock

  // face
  if (opts.ko) {
    ctx.strokeStyle = '#3b2448'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(21, -50 + bob); ctx.lineTo(26, -45 + bob); ctx.moveTo(26, -50 + bob); ctx.lineTo(21, -45 + bob); ctx.stroke();
  } else {
    ell(ctx, 23, -48 + bob, 3.4, 4.4, 0, '#ffffff', false);
    ell(ctx, 23.8, -47.5 + bob, 2.6, 3.6, 0, L.eye, false);
    ell(ctx, 23, -49 + bob, 1.1, 1.3, 0, '#ffffff', false);
  }
  ctx.beginPath(); ctx.moveTo(20, -52 + bob); ctx.lineTo(18.5, -54 + bob); ctx.strokeStyle = '#3b2448'; ctx.lineWidth = 1; ctx.stroke();
  ell(ctx, 26, -42.5 + bob, 3.2, 2, 0, 'rgba(255,130,170,0.35)', false);
  ell(ctx, 33, -43 + bob, 0.9, 1.2, 0, '#7a4a6a', false);
  if (opts.angry) {
    ctx.strokeStyle = '#3b2448'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(19.5, -55 + bob); ctx.lineTo(27, -51 + bob); ctx.stroke();
    ctx.beginPath(); ctx.arc(30, -37 + bob, 2.6, 3.6, 5.2); ctx.lineWidth = 1.2; ctx.stroke();
    ell(ctx, 25, -42.5 + bob, 3.6, 2.2, 0, 'rgba(255,60,60,0.45)', false);
  } else {
    ctx.beginPath(); ctx.arc(30, -40 + bob, 2.6, 0.3, 1.7); ctx.strokeStyle = '#7a4a6a'; ctx.lineWidth = 1; ctx.stroke();
  }

  const hat = opts.hat || L.hat;
  if (hat) drawHat(ctx, hat, bob, t);
  if (opts.weapon) drawWeapon(ctx, opts.weapon, bob, t, opts.firing, opts.loaded);
  if (opts.beer) {
    ctx.save(); ctx.translate(34, -38 + bob); ctx.rotate(0.9);
    ctx.fillStyle = '#92400e'; ctx.beginPath(); ctx.roundRect(-3, -2, 6, 13, 2); ctx.fill();
    ctx.fillRect(-1.3, -6, 2.6, 5); ctx.fillStyle = '#fde68a'; ctx.fillRect(-3, 3, 6, 4);
    ctx.restore();
  }
  ctx.restore();
}

/* Weapons held by the pony (pony coordinates, facing right). */
function drawWeapon(ctx, w, bob, t, firing, loaded) {
  ctx.save();
  if (w === 'minigun') {
    ctx.translate(12, -24 + bob + (firing ? Math.sin(t * 90) * 0.8 : 0));
    ctx.fillStyle = '#4b5563'; ctx.fillRect(-2, 3, 4, 8);
    ctx.beginPath(); ctx.roundRect(-8, -5, 18, 10, 2); ctx.fillStyle = '#6b7280'; ctx.fill(); ctx.strokeStyle = LINE_COL; ctx.stroke();
    const spin = firing ? (t * 40) % 3 | 0 : 0;
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = (i + spin) % 3 === 0 ? '#d1d5db' : '#9ca3af';
      ctx.fillRect(10, -4 + i * 3, 17, 2.2);
    }
    ctx.fillStyle = '#374151'; ctx.fillRect(10, -5, 3, 10); ctx.fillRect(24, -5, 3, 10);
    ctx.fillStyle = '#d4a017'; for (let i = 0; i < 4; i++) ctx.fillRect(-6 + i * 3, 5, 2, 4);
    if (firing && (t * 30 | 0) % 2) {
      ctx.fillStyle = '#ffd60a'; ctx.beginPath();
      ctx.moveTo(28, 0); ctx.lineTo(36, -5); ctx.lineTo(34, 0); ctx.lineTo(38, 4); ctx.closePath(); ctx.fill();
    }
  } else if (w === 'crossbow') {
    ctx.translate(14, -28 + bob);
    ctx.fillStyle = '#8b5a2b'; ctx.beginPath(); ctx.roundRect(-8, -2, 26, 4, 2); ctx.fill(); ctx.strokeStyle = LINE_COL; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = '#5c3a1e'; ctx.fillRect(-6, 2, 4, 7);
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(10, 0, 12, -1.1, 1.1); ctx.stroke();
    ctx.strokeStyle = '#e5e7eb'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(15, -11); ctx.lineTo(loaded ? 2 : 8, 0); ctx.lineTo(15, 11); ctx.stroke();
    if (loaded) { ctx.strokeStyle = '#78350f'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(2, 0); ctx.lineTo(24, 0); ctx.stroke();
      ctx.fillStyle = '#9ca3af'; ctx.beginPath(); ctx.moveTo(24, -2.5); ctx.lineTo(29, 0); ctx.lineTo(24, 2.5); ctx.fill(); }
  } else if (w === 'rocket') {
    ctx.translate(0, -40 + bob); ctx.rotate(-0.06);
    ctx.fillStyle = '#365314'; ctx.fillRect(4, 3, 3, 7);
    ctx.beginPath(); ctx.roundRect(-16, -4.5, 44, 9, 3); ctx.fillStyle = '#4d7c0f'; ctx.fill(); ctx.strokeStyle = LINE_COL; ctx.stroke();
    ctx.fillStyle = '#3f6212'; ctx.fillRect(-16, -5, 4, 10); ctx.fillRect(24, -5.5, 4, 11);
    ctx.fillStyle = '#ffd60a'; ctx.fillRect(0, -4.5, 3, 9);
    if (loaded) {
      ctx.fillStyle = '#e63946'; ctx.beginPath(); ctx.moveTo(28, -3.5); ctx.lineTo(35, 0); ctx.lineTo(28, 3.5); ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();
}

function drawChicken(ctx, x, y, facing, peck, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(facing, 1);
  ell(ctx, 0, 0.5, 8, 2, 0, 'rgba(70,30,90,0.15)', false);
  ctx.strokeStyle = '#f4a340'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(-2, -4); ctx.lineTo(-3, 0); ctx.moveTo(2, -4); ctx.lineTo(2, 0); ctx.stroke();
  ell(ctx, 0, -8, 8, 6, 0, '#fffaf0');
  ell(ctx, -6, -11, 3, 4, -0.6, '#fffaf0');
  ell(ctx, -1, -8, 4, 2.6, 0.2, '#f1e6d6', false);
  const hy = peck ? -6 : -14, hx = peck ? 9 : 6;
  ell(ctx, hx, hy, 4, 4, 0, '#fffaf0');
  ell(ctx, hx - 0.5, hy - 4, 1.6, 1.8, 0, '#ff5d73', false);
  ell(ctx, hx + 1.5, hy - 4.4, 1.4, 1.6, 0, '#ff5d73', false);
  ctx.beginPath(); ctx.moveTo(hx + 3.5, hy - 0.5); ctx.lineTo(hx + 7, hy + 0.5); ctx.lineTo(hx + 3.5, hy + 1.5); ctx.closePath();
  ctx.fillStyle = '#f4a340'; ctx.fill();
  ell(ctx, hx + 3.6, hy + 2.6, 1.1, 1.6, 0, '#ff5d73', false);
  ell(ctx, hx + 1.2, hy - 1, 1, 1, 0, '#2b1a33', false);
  ctx.restore();
}

function drawGull(ctx, x, y, dir, flap, scared) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
  const w = Math.sin(flap) * 9;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-2, -1); ctx.quadraticCurveTo(-8, -6 - w, -15, -2 - w * 1.3);
  ctx.strokeStyle = '#b8c2cc'; ctx.lineWidth = 4; ctx.stroke();
  ell(ctx, 0, 0, 10, 4.5, 0, '#ffffff');
  ctx.beginPath(); ctx.moveTo(-9, -1); ctx.lineTo(-15, -3); ctx.lineTo(-14, 2); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill();
  ell(ctx, 9, -3, 4.2, 3.8, 0, '#ffffff');
  ctx.beginPath(); ctx.moveTo(12.5, -3); ctx.lineTo(18, -2); ctx.lineTo(12.5, -0.5); ctx.closePath(); ctx.fillStyle = '#ffb020'; ctx.fill();
  ell(ctx, 10, -4, 0.9, scared ? 1.6 : 0.9, 0, '#222', false);
  ctx.beginPath(); ctx.moveTo(2, -1); ctx.quadraticCurveTo(-3, -7 + w, -10, -4 + w * 1.5);
  ctx.strokeStyle = '#d5dde5'; ctx.lineWidth = 4.5; ctx.stroke();
  ctx.restore();
}

function drawButterfly(ctx, x, y, col, flap) {
  const s = Math.abs(Math.sin(flap));
  ctx.save(); ctx.translate(x, y);
  ell(ctx, -3 * s, -2, 3.6 * s + 0.5, 4, -0.4, col);
  ell(ctx, 3 * s, -2, 3.6 * s + 0.5, 4, 0.4, col);
  ell(ctx, 0, 0, 0.9, 3, 0, '#4a2c5a', false);
  ctx.restore();
}
