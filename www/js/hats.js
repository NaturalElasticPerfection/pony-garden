/* =====================================================================
   HATS  (hats.js)
   ---------------------------------------------------------------------
   Every hat: id, name, price in chicken poop, and a drawing recipe.
   The recipe draws the hat with its brim centred at (0,0) on top of
   the pony's head. shop: false = not for sale (police gear).
   To change a price, just edit the number.
   ===================================================================== */

const HAT_LINE = 'rgba(90,45,100,0.55)';
function hEll(ctx, x, y, rx, ry, col, line = true) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill();
  if (line) { ctx.strokeStyle = HAT_LINE; ctx.lineWidth = 1.2; ctx.stroke(); }
}
function hDome(ctx, x, y, rx, ry, col) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, Math.PI, 0); ctx.closePath();
  ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = HAT_LINE; ctx.lineWidth = 1.2; ctx.stroke();
}
function hPath(ctx, pts, col) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i];
    if (p.length === 4) ctx.quadraticCurveTo(p[0], p[1], p[2], p[3]); else ctx.lineTo(p[0], p[1]);
  }
  ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = HAT_LINE; ctx.lineWidth = 1.2; ctx.stroke();
}

const HATS = [
  { id: 'straw', name: "Gardener's Straw Hat", price: 0, draw(ctx) {
    hEll(ctx, 0, 0, 14, 3.2, '#ffe08a'); hDome(ctx, 0, -1, 8, 7, '#ffe9a8');
    ctx.fillStyle = '#ff8fab'; ctx.fillRect(-8, -3.5, 16, 2.6);
    hEll(ctx, 6, -4, 2.8, 2.8, '#ffffff'); hEll(ctx, 6, -4, 1.1, 1.1, '#ffd84d', false);
  } },
  { id: 'fedora', name: "Treasure Hunter's Fedora", price: 4, draw(ctx) {
    hEll(ctx, 0, 0, 15, 3.4, '#7f5539');
    hPath(ctx, [[-9, 0], [-8, -10], [0, -14, 8, -10], [9, 0]], '#9c6644');
    ctx.fillStyle = '#3b2418'; ctx.fillRect(-9, -4, 18, 3);
  } },
  { id: 'pirate', name: 'Rubber Pirate Straw Hat', price: 6, draw(ctx) {
    hEll(ctx, 0, 0, 18, 3.8, '#ffd166'); hDome(ctx, 0, -1, 8.5, 8, '#ffe08a');
    ctx.fillStyle = '#e63946'; ctx.fillRect(-8.5, -4.2, 17, 3.2);
  } },
  { id: 'wizard', name: 'Grey Wanderer Wizard Hat', price: 6, draw(ctx) {
    hEll(ctx, 0, 0, 18, 3.6, '#8d99ae');
    hPath(ctx, [[-9, -1], [-2, -18, 3, -31], [11, -33, 15, -25], [7, -22, 9, -1]], '#8d99ae');
  } },
  { id: 'witch', name: 'Little Witch Hat', price: 5, draw(ctx) {
    hEll(ctx, 0, 0, 17, 3.4, '#3d2b56');
    hPath(ctx, [[-9, -1], [0, -14, 6, -28], [14, -24], [6, -16, 9, -1]], '#3d2b56');
    ctx.fillStyle = '#c77dff'; ctx.fillRect(-9, -5, 18, 3.5);
    ctx.strokeStyle = '#ffd60a'; ctx.lineWidth = 1.3; ctx.strokeRect(-2, -5.5, 4.5, 4.5);
  } },
  { id: 'tophat', name: 'Chocolate Factory Top Hat', price: 7, draw(ctx) {
    hEll(ctx, 0, 0, 13, 3, '#5a189a');
    ctx.beginPath(); ctx.rect(-8, -20, 16, 20); ctx.fillStyle = '#7b2cbf'; ctx.fill(); ctx.strokeStyle = HAT_LINE; ctx.stroke();
    hEll(ctx, 0, -20, 8, 2, '#9d4edd');
    ctx.fillStyle = '#ffd60a'; ctx.fillRect(-8, -6, 16, 3.5);
  } },
  { id: 'cowboy', name: 'Space Cowboy Hat', price: 5, draw(ctx) {
    hPath(ctx, [[-8, 0], [-7, -11], [0, -7, 7, -11], [8, 0]], '#d4a373');
    hPath(ctx, [[-18, -5], [0, 7, 18, -5], [0, 2, -18, -5]], '#bc8a5f');
    ctx.fillStyle = '#6f4518'; ctx.fillRect(-7.5, -3.5, 15, 2.6);
  } },
  { id: 'ninja', name: 'Hidden Leaf Ninja Headband', price: 4, draw(ctx, t) {
    ctx.fillStyle = '#1d4ed8'; ctx.fillRect(-10, 4, 20, 5);
    ctx.strokeStyle = '#1d4ed8'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    for (const k of [0, 1]) {
      ctx.beginPath(); ctx.moveTo(-10, 6 + k * 2);
      ctx.quadraticCurveTo(-16, 6 + Math.sin(t * 6 + k) * 3, -22 - k * 2, 10 + Math.sin(t * 6 + k + 1) * 3); ctx.stroke();
    }
    ctx.fillStyle = '#d1d5db'; ctx.fillRect(-5, 4.4, 10, 4.2);
    ctx.strokeStyle = '#6b7280'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.arc(0, 6.5, 1.4, 0, 5); ctx.stroke();
  } },
  { id: 'kasa', name: 'Wandering Samurai Kasa', price: 5, draw(ctx) {
    hPath(ctx, [[-19, 2], [0, -12], [19, 2], [0, 5, -19, 2]], '#e9c46a');
    ctx.strokeStyle = 'rgba(160,110,40,0.6)'; ctx.lineWidth = 0.8;
    for (const x of [-10, -4, 4, 10]) { ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(x * 1.7, 2.5); ctx.stroke(); }
  } },
  { id: 'detective', name: 'Great Detective Deerstalker', price: 6, draw(ctx) {
    hEll(ctx, -9, 1, 5, 2, '#a98467'); hEll(ctx, 9, 1, 5, 2, '#a98467');
    hDome(ctx, 0, 1, 9.5, 9, '#b08968');
    ctx.strokeStyle = 'rgba(90,60,40,0.5)'; ctx.lineWidth = 0.8;
    for (let x = -8; x <= 8; x += 3) { ctx.beginPath(); ctx.moveTo(x, 1); ctx.lineTo(x, -7); ctx.stroke(); }
    for (let y = -6; y <= 0; y += 3) { ctx.beginPath(); ctx.moveTo(-9, y); ctx.lineTo(9, y); ctx.stroke(); }
  } },
  { id: 'viking', name: 'Mighty Viking Helmet', price: 8, draw(ctx) {
    for (const s of [-1, 1]) hPath(ctx, [[s * 8, -3], [s * 17, -6, s * 15, -17], [s * 12, -9, s * 6, -7]], '#fff3e0');
    hDome(ctx, 0, 1, 9.5, 10, '#adb5bd');
    ctx.fillStyle = '#8d6e63'; ctx.fillRect(-9.5, -2, 19, 3);
  } },
  { id: 'crown', name: 'Royal Crown', price: 15, draw(ctx) {
    hPath(ctx, [[-8, 0], [-9, -11], [-4, -5], [0, -13], [4, -5], [9, -11], [8, 0]], '#ffd60a');
    hEll(ctx, 0, -3, 1.8, 1.8, '#e63946'); hEll(ctx, -5, -3, 1.3, 1.3, '#3a86ff'); hEll(ctx, 5, -3, 1.3, 1.3, '#2dc653');
  } },
  { id: 'chef', name: 'Tiny Chef Toque', price: 4, draw(ctx) {
    for (const [x, y, r] of [[-5, -10, 5], [5, -10, 5], [0, -14, 6]]) hEll(ctx, x, y, r, r, '#ffffff');
    ctx.beginPath(); ctx.rect(-7, -6, 14, 6); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = HAT_LINE; ctx.stroke();
  } },
  { id: 'propeller', name: 'Propeller Beanie', price: 3, draw(ctx, t) {
    hDome(ctx, 0, 1, 9, 8.5, '#ff595e');
    ctx.fillStyle = '#ffca3a'; ctx.beginPath(); ctx.ellipse(0, 1, 9, 8.5, 0, Math.PI * 1.33, Math.PI * 1.66); ctx.lineTo(0, 1); ctx.fill();
    ctx.fillStyle = '#555'; ctx.fillRect(-0.6, -11, 1.2, 4);
    hEll(ctx, 0, -11, Math.abs(Math.cos(t * 18)) * 10 + 1, 1.6, '#1982c4');
  } },
  { id: 'catears', name: 'Magical Girl Cat Ears', price: 3, draw(ctx) {
    ctx.strokeStyle = '#ff8fab'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(0, 6, 10, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    for (const s of [-1, 1]) {
      hPath(ctx, [[s * 9, -1], [s * 8, -12], [s * 2, -4]], '#ffb3d9');
      hPath(ctx, [[s * 7.5, -2], [s * 7.2, -9], [s * 3.5, -4]], '#ff70a6');
    }
  } },
  { id: 'santa', name: 'Jolly Holiday Hat', price: 4, draw(ctx) {
    hPath(ctx, [[-8, -2], [-2, -16, 10, -18], [16, -8], [6, -12, 8, -2]], '#e63946');
    hEll(ctx, 16, -8, 3, 3, '#ffffff');
    ctx.beginPath(); ctx.roundRect(-10, -4, 20, 5, 2.5); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = HAT_LINE; ctx.stroke();
  } },

  // ---- police gear (not for sale) ----
  { id: 'police', name: 'Police Cap', price: 0, shop: false, draw(ctx) {
    hEll(ctx, 5, 0, 10, 2.4, '#111827');
    hDome(ctx, 0, 0, 9.5, 7, '#1e3a8a');
    hEll(ctx, 0, -3.5, 2, 2, '#ffd60a');
  } },
  { id: 'swat', name: 'SWAT Helmet', price: 0, shop: false, draw(ctx) {
    hDome(ctx, 1, 3, 11.5, 11, '#1f2937');
    ctx.globalAlpha = 0.75; ctx.fillStyle = '#7dd3fc'; ctx.fillRect(4, 1, 9, 6); ctx.globalAlpha = 1;
    ctx.fillStyle = '#e5e7eb'; ctx.font = 'bold 4px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('SWAT', -3, -2);
  } },
];
const HAT_BY_ID = Object.fromEntries(HATS.map(h => [h.id, h]));

/* Draw a hat on a pony head (called from drawPony). */
function drawHat(ctx, id, bob, t) {
  const h = HAT_BY_ID[id]; if (!h) return;
  ctx.save(); ctx.translate(18, -58 + bob); ctx.rotate(-0.15);
  h.draw(ctx, t);
  ctx.restore();
}
