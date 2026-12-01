/* =====================================================================
   THE LANDSCAPE  (world.js)
   ---------------------------------------------------------------------
   Sky, rainbow, hills, the well, the chicken coop and the village.
   Everything here is placeholder art drawn by code.
   The screen is 360 "world pixels" tall:
     GROUND_Y  = where the grass begins (plants grow from here)
     PATH_Y    = where the ponies walk
   ===================================================================== */

const VIEW_H = 360;
const GROUND_Y = 300;
const PATH_Y = 340;

// Village houses: position, size and colours.
const HOUSES = [
  { x: 4430, w: 110, h: 88,  wall: '#fff1c9', roof: '#ff8fab' },
  { x: 4610, w: 80,  h: 120, wall: '#d8f3ff', roof: '#8f7bff', tower: true },
  { x: 4790, w: 124, h: 92,  wall: '#ffe0f0', roof: '#ff70a6', sign: 'HATS & MORE HATS', signCol: '#ff3d8b', shop: 'hats' },
  { x: 5140, w: 112, h: 96,  wall: '#fff7e0', roof: '#2a9d8f', sign: 'KULMAKAUPPA', signCol: '#e76f51', shop: 'market' },
  { x: 5320, w: 136, h: 92,  wall: '#5b5f73', roof: '#2b2d42', sign: 'TOTALLY LEGAL SHOP', signCol: '#39ff14', shop: 'legal' },
  { x: 5490, w: 80,  h: 125, wall: '#ffe9d6', roof: '#ff7b9c', tower: true },
];
const FOUNTAIN_X = 4965;
const SHOP_HATS_X = 4790;
const SHOP_LEGAL_X = 5320;

function hash(n) { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); }

const World = {

  /* ---------- far away things (move slower than you = depth) ---------- */
  drawBackground(ctx, camX, viewW, viewH, offY, t) {
    // sky
    const g = ctx.createLinearGradient(0, 0, 0, viewH);
    g.addColorStop(0, '#8fd3ff'); g.addColorStop(0.55, '#c9e9ff'); g.addColorStop(0.85, '#ffe3f3'); g.addColorStop(1, '#ffeef8');
    ctx.fillStyle = g; ctx.fillRect(0, 0, viewW, viewH);
    ctx.save(); ctx.translate(0, offY);

    // sun
    const sx = viewW * 0.82, sy = 60;
    const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, 70);
    sg.addColorStop(0, 'rgba(255,250,200,1)'); sg.addColorStop(0.35, 'rgba(255,240,170,0.8)'); sg.addColorStop(1, 'rgba(255,240,170,0)');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx, sy, 70, 0, 7); ctx.fill();

    // rainbow
    const rx = 900 - camX * 0.05, ry = 330;
    const cols = ['#ff8fab', '#ffb86b', '#fff07a', '#9be58f', '#8fd3ff', '#b79cff'];
    ctx.globalAlpha = 0.42; ctx.lineWidth = 13;
    cols.forEach((c, i) => { ctx.beginPath(); ctx.arc(rx, ry, 300 - i * 13, Math.PI, 0); ctx.strokeStyle = c; ctx.stroke(); });
    ctx.globalAlpha = 1;

    // clouds
    for (let i = 0; i < 12; i++) {
      const span = 5600 * 0.1 + viewW + 300;
      let x = (i * 330 + t * (4 + hash(i) * 5) - camX * 0.1) % span;
      if (x < 0) x += span;
      x -= 150;
      const y = 30 + hash(i + 7) * 110, s = 0.6 + hash(i + 3) * 0.7;
      this.cloud(ctx, x, y, s);
    }

    // castle far away (parallax)
    this.castle(ctx, 1250 - camX * 0.15, 238);

    // far hills
    this.hills(ctx, camX * 0.25, viewW, 236, 26, '#bfe8cf', 0.0035, 1);
    // little round trees on the near hills
    this.hills(ctx, camX * 0.45, viewW, 262, 20, '#9ddcaa', 0.006, 2);
    const off = camX * 0.45;
    for (let u = Math.floor(off / 90) * 90; u < off + viewW + 90; u += 90) {
      if (hash(u) < 0.45) continue;
      const x = u - off + hash(u + 1) * 40, y = 262 - this.hillY(u, 20, 0.006, 2) + 4;
      const c = ['#7fcf8f', '#ffb3cf', '#8fd8c0', '#c5a3ff'][(hash(u + 2) * 4) | 0];
      ctx.fillStyle = '#b08b78'; ctx.fillRect(x - 1.5, y - 14, 3, 14);
      ctx.beginPath(); ctx.arc(x, y - 18, 9 + hash(u + 3) * 5, 0, 7); ctx.fillStyle = c; ctx.fill();
    }
    ctx.restore();
  },

  hillY(u, amp, f, seed) { return Math.sin(u * f + seed) * amp + Math.sin(u * f * 2.7 + seed * 3) * amp * 0.4 + amp; },
  hills(ctx, off, viewW, base, amp, col, f, seed) {
    ctx.beginPath(); ctx.moveTo(0, VIEW_H);
    for (let x = 0; x <= viewW + 8; x += 8) ctx.lineTo(x, base - this.hillY(x + off, amp, f, seed));
    ctx.lineTo(viewW + 8, VIEW_H); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  },

  cloud(ctx, x, y, s) {
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    for (const [dx, dy, r] of [[-22, 4, 14], [-6, -6, 18], [14, -2, 15], [28, 6, 11], [2, 8, 14]]) {
      ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, 7); ctx.fill();
    }
  },

  castle(ctx, x, y) {
    ctx.save(); ctx.globalAlpha = 0.85;
    const pink = '#f6b3dc', dark = '#e48cc4', roof = '#c77dff';
    const tower = (tx, w, h) => {
      ctx.fillStyle = pink; ctx.fillRect(tx - w / 2, y - h, w, h);
      ctx.beginPath(); ctx.moveTo(tx - w / 2 - 3, y - h); ctx.lineTo(tx, y - h - w * 1.6); ctx.lineTo(tx + w / 2 + 3, y - h); ctx.closePath();
      ctx.fillStyle = roof; ctx.fill();
      ctx.fillStyle = dark; ctx.fillRect(tx - 2, y - h * 0.7, 4, 7);
      ctx.strokeStyle = '#ff8fab'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(tx, y - h - w * 1.6); ctx.lineTo(tx, y - h - w * 1.6 - 9); ctx.stroke();
      ctx.fillStyle = '#ffd670'; ctx.fillRect(tx, y - h - w * 1.6 - 9, 7, 4);
    };
    ctx.fillStyle = pink; ctx.fillRect(x - 40, y - 45, 80, 45);
    tower(x - 46, 16, 70); tower(x + 46, 16, 64); tower(x - 16, 18, 95); tower(x + 18, 14, 82);
    ctx.fillStyle = dark; ctx.beginPath(); ctx.arc(x, y - 10, 9, Math.PI, 0); ctx.fillRect(x - 9, y - 10, 18, 10); ctx.fill();
    ctx.restore();
  },

  /* ---------- the ground you walk on ---------- */
  drawGround(ctx, camX, viewW) {
    // grass
    ctx.fillStyle = '#a5e89a'; ctx.fillRect(0, GROUND_Y - 4, viewW, VIEW_H - GROUND_Y + 4);
    ctx.beginPath(); ctx.moveTo(0, GROUND_Y);
    const start = Math.floor(camX / 14) * 14;
    for (let u = start; u < camX + viewW + 14; u += 14) ctx.quadraticCurveTo(u - camX + 7, GROUND_Y - 7 - hash(u) * 4, u - camX + 14, GROUND_Y - 2);
    ctx.lineTo(viewW, GROUND_Y + 4); ctx.lineTo(0, GROUND_Y + 4); ctx.closePath(); ctx.fillStyle = '#b4efa7'; ctx.fill();
    // a darker band low in the grass
    ctx.fillStyle = '#93dc8b'; ctx.fillRect(0, 318, viewW, 8);
    // the lavender path
    ctx.fillStyle = '#dccbff'; ctx.fillRect(0, 326, viewW, 24);
    ctx.fillStyle = '#c9b2fb'; ctx.fillRect(0, 326, viewW, 2.5); ctx.fillRect(0, 347.5, viewW, 2.5);
    for (let u = Math.floor(camX / 34) * 34; u < camX + viewW + 34; u += 34) {
      const x = u - camX + hash(u) * 10, y = 333 + hash(u + 5) * 10;
      ctx.beginPath(); ctx.ellipse(x, y, 9 + hash(u + 2) * 5, 3.6, 0, 0, 7); ctx.fillStyle = '#efe5ff'; ctx.fill();
    }
    // front grass with tiny flowers
    ctx.fillStyle = '#8fd987'; ctx.fillRect(0, 350, viewW, 10);
    for (let u = Math.floor(camX / 23) * 23; u < camX + viewW + 23; u += 23) {
      if (hash(u + 9) < 0.5) continue;
      const x = u - camX, y = 354 + hash(u) * 4;
      ctx.fillStyle = ['#ffffff', '#ffd6e8', '#fff3a8', '#d6ccff'][(hash(u + 4) * 4) | 0];
      ctx.beginPath(); ctx.arc(x, y, 1.8, 0, 7); ctx.fill();
    }
  },

  /* ---------- buildings (drawn in world coordinates) ---------- */
  drawWell(ctx, x, water) {
    const y = GROUND_Y + 8;
    // posts and roof
    ctx.fillStyle = '#b07d5f'; ctx.fillRect(x - 30, y - 70, 6, 52); ctx.fillRect(x + 24, y - 70, 6, 52);
    ctx.beginPath(); ctx.moveTo(x - 44, y - 64); ctx.lineTo(x, y - 96); ctx.lineTo(x + 44, y - 64); ctx.closePath();
    ctx.fillStyle = '#ff9fc4'; ctx.fill(); ctx.strokeStyle = LINE_COL; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#ffc6dc'; ctx.beginPath(); ctx.moveTo(x - 36, y - 66); ctx.lineTo(x, y - 90); ctx.lineTo(x - 6, y - 66); ctx.fill();
    // crank and rope
    ctx.fillStyle = '#8d5f48'; ctx.fillRect(x - 26, y - 58, 52, 4);
    ctx.strokeStyle = '#c8a27a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x + 6, y - 56); ctx.lineTo(x + 6, y - 36); ctx.stroke();
    // bucket
    ctx.fillStyle = '#9fb7c9'; ctx.beginPath(); ctx.moveTo(x, y - 36); ctx.lineTo(x + 12, y - 36); ctx.lineTo(x + 10, y - 26); ctx.lineTo(x + 2, y - 26); ctx.closePath(); ctx.fill(); ctx.stroke();
    // stone ring
    ctx.beginPath(); ctx.ellipse(x, y - 20, 34, 8, 0, 0, 7); ctx.fillStyle = '#5a8fc9'; ctx.fill();
    ctx.fillStyle = '#e4dcef'; ctx.fillRect(x - 34, y - 20, 68, 22);
    ctx.beginPath(); ctx.ellipse(x, y + 2, 34, 6, 0, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = '#c7bbd8'; ctx.lineWidth = 1.2;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) {
      ctx.strokeRect(x - 34 + c * 11.3 + (r % 2) * 5.6, y - 20 + r * 7, 11.3, 7);
    }
    ctx.beginPath(); ctx.ellipse(x, y - 20, 34, 8, 0, 0, 7); ctx.strokeStyle = LINE_COL; ctx.lineWidth = 1.5; ctx.stroke();
    // sign
    ctx.fillStyle = '#fff'; ctx.font = 'bold 9px Trebuchet MS, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('WELL', x, y - 72);
  },

  drawCoop(ctx, x, store, t) {
    const y = GROUND_Y + 6;
    // fence behind the yard
    ctx.fillStyle = '#f7e3c4'; ctx.strokeStyle = LINE_COL; ctx.lineWidth = 1;
    for (let fx = x - 110; fx <= x + 130; fx += 16) { ctx.fillRect(fx - 2.5, y - 22, 5, 24); }
    ctx.fillRect(x - 112, y - 18, 244, 3.5); ctx.fillRect(x - 112, y - 8, 244, 3.5);
    // house on legs
    ctx.fillStyle = '#b07d5f'; ctx.fillRect(x - 36, y - 18, 5, 18); ctx.fillRect(x + 31, y - 18, 5, 18);
    ctx.fillStyle = '#f3c98b'; ctx.fillRect(x - 40, y - 68, 80, 50);
    ctx.strokeStyle = '#d9a866'; ctx.lineWidth = 1;
    for (let k = 1; k < 5; k++) { ctx.beginPath(); ctx.moveTo(x - 40, y - 68 + k * 10); ctx.lineTo(x + 40, y - 68 + k * 10); ctx.stroke(); }
    ctx.strokeStyle = LINE_COL; ctx.strokeRect(x - 40, y - 68, 80, 50);
    ctx.beginPath(); ctx.moveTo(x - 50, y - 66); ctx.lineTo(x, y - 98); ctx.lineTo(x + 50, y - 66); ctx.closePath();
    ctx.fillStyle = '#ff8080'; ctx.fill(); ctx.stroke();
    // door hole and ramp
    ctx.beginPath(); ctx.arc(x + 14, y - 30, 9, Math.PI, 0); ctx.lineTo(x + 23, y - 18); ctx.lineTo(x + 5, y - 18); ctx.closePath();
    ctx.fillStyle = '#5b3b2e'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + 6, y - 18); ctx.lineTo(x + 24, y - 18); ctx.lineTo(x + 46, y); ctx.lineTo(x + 30, y); ctx.closePath();
    ctx.fillStyle = '#c9925f'; ctx.fill(); ctx.stroke();
    // window with heart
    ctx.fillStyle = '#fff6d6'; ctx.fillRect(x - 28, y - 56, 16, 14); ctx.strokeRect(x - 28, y - 56, 16, 14);
    ctx.fillStyle = '#ff8fab'; ctx.font = '10px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('♥', x - 20, y - 45);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 9px Trebuchet MS, sans-serif'; ctx.fillText('COOP', x, y - 73);
    // poop piles waiting to be collected
    for (let i = 0; i < store; i++) this.poop(ctx, x + 52 + (i % 3) * 11, y + 6 - Math.floor(i / 3) * 7, 1);
  },

  poop(ctx, x, y, s) {
    ctx.fillStyle = '#9b6b4b';
    ctx.beginPath(); ctx.ellipse(x, y, 5 * s, 2.6 * s, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x, y - 2.4 * s, 3.6 * s, 2.1 * s, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 0.5 * s, y - 4.3 * s, 2 * s, 1.6 * s, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.arc(x - 1.5 * s, y - 3 * s, 0.9 * s, 0, 7); ctx.fill();
  },

  drawSign(ctx, x, text, arrow) {
    const y = GROUND_Y + 8;
    ctx.fillStyle = '#b07d5f'; ctx.fillRect(x - 2.5, y - 44, 5, 44);
    ctx.font = 'bold 10px Trebuchet MS, sans-serif'; ctx.textAlign = 'center';
    const w = ctx.measureText(text).width + 18;
    ctx.fillStyle = '#ffe9c7'; ctx.strokeStyle = LINE_COL; ctx.lineWidth = 1.3;
    ctx.beginPath();
    if (arrow > 0) { ctx.moveTo(x - w / 2, y - 56); ctx.lineTo(x + w / 2, y - 56); ctx.lineTo(x + w / 2 + 8, y - 47); ctx.lineTo(x + w / 2, y - 38); ctx.lineTo(x - w / 2, y - 38); }
    else if (arrow < 0) { ctx.moveTo(x + w / 2, y - 56); ctx.lineTo(x - w / 2, y - 56); ctx.lineTo(x - w / 2 - 8, y - 47); ctx.lineTo(x - w / 2, y - 38); ctx.lineTo(x + w / 2, y - 38); }
    else { ctx.rect(x - w / 2, y - 56, w, 18); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#8a4f6f'; ctx.fillText(text, x, y - 43.5);
  },

  drawHouse(ctx, hs, t) {
    const y = GROUND_Y + 4, x = hs.x, w = hs.w, h = hs.h;
    ctx.strokeStyle = LINE_COL; ctx.lineWidth = 1.5;
    // chimney + smoke
    if (!hs.tower) {
      ctx.fillStyle = '#d98f8f'; ctx.fillRect(x + w * 0.22, y - h - w * 0.32, 12, 26); ctx.strokeRect(x + w * 0.22, y - h - w * 0.32, 12, 26);
      for (let i = 0; i < 3; i++) {
        const p = ((t * 0.35 + i / 3) % 1);
        ctx.fillStyle = `rgba(255,255,255,${0.75 * (1 - p)})`;
        ctx.beginPath(); ctx.arc(x + w * 0.22 + 6 + Math.sin(p * 6 + i) * 5, y - h - w * 0.32 - p * 40, 4 + p * 7, 0, 7); ctx.fill();
      }
    }
    // walls
    ctx.fillStyle = hs.wall;
    ctx.beginPath(); ctx.roundRect(x - w / 2, y - h, w, h, 6); ctx.fill(); ctx.stroke();
    // roof
    ctx.fillStyle = hs.roof; ctx.beginPath();
    if (hs.tower) { ctx.moveTo(x - w / 2 - 10, y - h + 2); ctx.lineTo(x, y - h - w * 1.1); ctx.lineTo(x + w / 2 + 10, y - h + 2); }
    else { ctx.moveTo(x - w / 2 - 12, y - h + 4); ctx.lineTo(x - w * 0.1, y - h - w * 0.42); ctx.lineTo(x + w * 0.1, y - h - w * 0.42); ctx.lineTo(x + w / 2 + 12, y - h + 4); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // roof scallops
    ctx.fillStyle = shade(hs.roof, 0.25);
    const left = x - w / 2 - (hs.tower ? 10 : 12), right = x + w / 2 + (hs.tower ? 10 : 12);
    for (let sx = left; sx < right - 2; sx += 10) { ctx.beginPath(); ctx.arc(sx + 5, y - h + 3, 5, 0, Math.PI); ctx.fill(); }
    if (hs.tower) {
      ctx.strokeStyle = '#8a6a8a'; ctx.beginPath(); ctx.moveTo(x, y - h - w * 1.1); ctx.lineTo(x, y - h - w * 1.1 - 16); ctx.stroke();
      ctx.fillStyle = '#ffd670'; ctx.beginPath(); ctx.moveTo(x, y - h - w * 1.1 - 16);
      ctx.lineTo(x + 12 + Math.sin(t * 4) * 2, y - h - w * 1.1 - 12); ctx.lineTo(x, y - h - w * 1.1 - 8); ctx.fill();
      ctx.strokeStyle = LINE_COL;
    }
    // round window with flower box
    const wy = y - h * 0.62;
    ctx.fillStyle = '#bfe6ff'; ctx.beginPath(); ctx.arc(x - w * 0.22, wy, 11, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - w * 0.22 - 11, wy); ctx.lineTo(x - w * 0.22 + 11, wy); ctx.moveTo(x - w * 0.22, wy - 11); ctx.lineTo(x - w * 0.22, wy + 11); ctx.stroke();
    ctx.fillStyle = '#b07d5f'; ctx.fillRect(x - w * 0.22 - 13, wy + 11, 26, 6);
    for (let i = 0; i < 4; i++) { ctx.fillStyle = ['#ff8fab', '#ffd670', '#c5a3ff', '#ffffff'][i]; ctx.beginPath(); ctx.arc(x - w * 0.22 - 9 + i * 6, wy + 10, 3, 0, 7); ctx.fill(); }
    // door
    const dx = x + w * 0.2;
    ctx.fillStyle = shade(hs.roof, -0.15);
    ctx.beginPath(); ctx.moveTo(dx - 10, y); ctx.lineTo(dx - 10, y - 24); ctx.arc(dx, y - 24, 10, Math.PI, 0); ctx.lineTo(dx + 10, y); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.arc(dx + 5, y - 14, 1.8, 0, 7); ctx.fill();
    if (hs.sign) {
      const flick = hs.shop === 'legal' && Math.sin(t * 13) > 0.93 ? 0.35 : 1;
      ctx.fillStyle = hs.shop === 'legal' ? '#111' : '#fff6fb'; ctx.strokeStyle = LINE_COL; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.roundRect(x - w / 2 + 5, y - h - 14, w - 10, 17, 4); ctx.fill(); ctx.stroke();
      ctx.globalAlpha = flick; ctx.fillStyle = hs.signCol; ctx.font = 'bold 9.5px Trebuchet MS, sans-serif'; ctx.textAlign = 'center';
      if (hs.shop === 'legal') { ctx.shadowColor = hs.signCol; ctx.shadowBlur = 6; }
      ctx.fillText(hs.sign, x, y - h - 2.5); ctx.shadowBlur = 0; ctx.globalAlpha = 1;
      if (hs.shop === 'hats') { ctx.save(); ctx.translate(x - w * 0.22 - 18, y - h * 0.62 - 6); drawHat(ctx, 'tophat', 58, t); ctx.restore(); }
      if (hs.shop === 'market') ActionArt.market(ctx, hs, t);
      if (hs.shop === 'legal') { ctx.fillStyle = '#fff'; ctx.font = 'bold 6px sans-serif'; ctx.fillText('no questions', x - w * 0.22, y - h * 0.3); ctx.fillText('asked :)', x - w * 0.22, y - h * 0.3 + 7); }
    }
  },

  bigPoop(ctx, x, y, t) {
    const w = 1 + Math.sin(t * 4 + x) * 0.04;
    ctx.save(); ctx.translate(x, y); ctx.scale(w, 2 - w);
    this.poop(ctx, 0, 0, 2.6);
    ctx.restore();
    sparkle(ctx, x + 10, y - 16 + Math.sin(t * 3 + x) * 2, 3, '#fff6a8');
    for (let i = 0; i < 2; i++) { // cartoon flies
      const a = t * 5 + i * 3 + x;
      ctx.fillStyle = '#333'; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 12, y - 18 + Math.sin(a * 1.3) * 5, 1, 0, 7); ctx.fill();
    }
  },

  drawFountain(ctx, x, t) {
    const y = GROUND_Y + 10;
    ctx.strokeStyle = LINE_COL; ctx.lineWidth = 1.5;
    ctx.fillStyle = '#e8ddf7'; ctx.beginPath(); ctx.ellipse(x, y - 6, 46, 10, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillRect(x - 46, y - 18, 92, 12);
    ctx.fillStyle = '#9fd8ff'; ctx.beginPath(); ctx.ellipse(x, y - 18, 46, 9, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e8ddf7'; ctx.fillRect(x - 5, y - 52, 10, 34); ctx.strokeRect(x - 5, y - 52, 10, 34);
    ctx.beginPath(); ctx.ellipse(x, y - 52, 18, 5, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(140,200,255,0.85)'; ctx.lineWidth = 2;
    for (const d of [-1, 1]) for (let k = 0; k < 3; k++) {
      ctx.beginPath(); ctx.moveTo(x, y - 60);
      ctx.quadraticCurveTo(x + d * (14 + k * 7), y - 76 - k * 3, x + d * (26 + k * 7), y - 20);
      ctx.stroke();
    }
    for (let i = 0; i < 6; i++) {
      const p = (t * 0.9 + i / 6) % 1;
      ctx.fillStyle = 'rgba(200,235,255,0.9)';
      ctx.beginPath(); ctx.arc(x + Math.sin(i * 2.3) * 30 * p, y - 60 - Math.sin(p * Math.PI) * 18 + p * 40, 1.6, 0, 7); ctx.fill();
    }
  },

  drawBunting(ctx, x0, x1, y, t) {
    ctx.strokeStyle = '#9c7a9c'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x0, y); ctx.quadraticCurveTo((x0 + x1) / 2, y + 22, x1, y); ctx.stroke();
    const cols = ['#ff8fab', '#ffd670', '#8fd3ff', '#b79cff', '#9be58f'];
    const n = Math.floor((x1 - x0) / 16);
    for (let i = 1; i < n; i++) {
      const [px, py] = qPoint(x0, y, (x0 + x1) / 2, y + 22, x1, y, i / n);
      ctx.fillStyle = cols[i % cols.length];
      ctx.beginPath(); ctx.moveTo(px - 5, py); ctx.lineTo(px + 5, py); ctx.lineTo(px + Math.sin(t * 3 + i) * 1.5, py + 11); ctx.closePath(); ctx.fill();
    }
  },

  drawLamp(ctx, x) {
    const y = GROUND_Y + 8;
    ctx.fillStyle = '#8a6a8a'; ctx.fillRect(x - 2, y - 62, 4, 62);
    ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(x, y - 66, 6, 0, 7); ctx.fill();
    ctx.strokeStyle = LINE_COL; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = '#8a6a8a'; ctx.beginPath(); ctx.moveTo(x - 8, y - 70); ctx.lineTo(x, y - 78); ctx.lineTo(x + 8, y - 70); ctx.closePath(); ctx.fill();
  },

  /* Everything that stands at the back of the ground, in world coordinates. */
  drawStructures(ctx, camX, viewW, game, t) {
    const L = camX - 200, R = camX + viewW + 200;
    const C = CONFIG;
    if (C.WELL_X > L && C.WELL_X < R) this.drawWell(ctx, C.WELL_X, game.water);
    if (C.COOP_X > L - 100 && C.COOP_X < R + 100) this.drawCoop(ctx, C.COOP_X, game.coopStore, t);
    if (MIRO_X > L - 100 && MIRO_X < R + 100) ActionArt.miro(ctx, t);
    if (110 > L && 110 < R) this.drawSign(ctx, 110, CONFIG.PLAYER_NAME + "'s Garden", 0);
    const vs = C.VILLAGE_START - 60;
    if (vs > L && vs < R) this.drawSign(ctx, vs, C.VILLAGE_NAME, 1);
    if (C.VILLAGE_START > R || C.WORLD_WIDTH < L) return;
    for (let i = 0; i < HOUSES.length - 1; i++) {
      const a = HOUSES[i], b = HOUSES[i + 1];
      if (b.x > L && a.x < R) this.drawBunting(ctx, a.x + a.w / 2 - 4, b.x - b.w / 2 + 4, GROUND_Y - 74, t);
    }
    for (const hs of HOUSES) if (hs.x > L && hs.x < R) this.drawHouse(ctx, hs, t);
    if (FOUNTAIN_X > L && FOUNTAIN_X < R) this.drawFountain(ctx, FOUNTAIN_X, t);
    for (const lx of [4340, 4700, 5040, 5240, 5560]) if (lx > L && lx < R) this.drawLamp(ctx, lx);
  },
};
