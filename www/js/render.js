/* =====================================================================
   DRAWING THE GAME  (render.js)
   ---------------------------------------------------------------------
   Puts everything on the screen each frame, back to front:
   sky -> hills -> ground -> buildings -> plants -> animals -> ponies -> effects
   ===================================================================== */

const Render = {
  canvas: null, ctx: null, shake: 0, camY: 0, dpr: 1, scale: 1, viewW: 800, viewH: VIEW_H, offY: 0, camX: 0,

  init(canvas) {
    this.canvas = canvas; this.ctx = canvas.getContext('2d');
    this.resize();
    window.addEventListener('resize', () => this.resize());
  },

  resize() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = window.innerWidth, H = window.innerHeight;
    this.canvas.width = Math.round(W * this.dpr); this.canvas.height = Math.round(H * this.dpr);
    this.canvas.style.width = W + 'px'; this.canvas.style.height = H + 'px';
    // fit 360 world pixels in height, but when the phone is upright show at least 300 wide
    this.scale = Math.min(H / VIEW_H, W / 300);
    this.viewW = W / this.scale; this.viewH = H / this.scale;
    this.offY = this.viewH - VIEW_H;
  },

  draw(game) {
    const ctx = this.ctx, t = game.t;
    const px = this.scale * this.dpr;
    // camera follows the pony
    const want = game.player.x - this.viewW / 2;
    this.camX += (want - this.camX) * 0.12;
    this.camX = Math.max(0, Math.min(CONFIG.WORLD_WIDTH - this.viewW, this.camX));
    if (CONFIG.WORLD_WIDTH < this.viewW) this.camX = 0;
    const camX = this.camX;
    // when you fly up, the camera follows you
    this.camY += (Math.max(0, game.player.h - 130) - this.camY) * 0.15;
    const camY = this.camY;

    ctx.setTransform(px, 0, 0, px, 0, 0);
    const dz = game.dizzy > 0 ? Math.min(1, game.dizzy / 5) : 0;
    if (dz) { // dizzy: the whole world sways
      ctx.translate(this.viewW / 2, this.viewH / 2); ctx.rotate(Math.sin(t * 1.3) * 0.045 * dz); ctx.scale(1 + 0.06 * dz, 1 + 0.06 * dz + Math.sin(t * 2.1) * 0.02 * dz);
      ctx.translate(-this.viewW / 2, -this.viewH / 2);
    }
    World.drawBackground(ctx, camX, this.viewW, this.viewH, this.offY + camY * 0.3, t);
    if (camY > 60) { ctx.fillStyle = `rgba(40,60,150,${Math.min(0.5, (camY - 60) / 2600)})`; ctx.fillRect(0, 0, this.viewW, this.viewH); } // higher = darker sky

    let sx = 0, sy = 0;
    if (this.shake > 0) { this.shake -= 1 / 60; sx = (Math.random() - 0.5) * 14 * this.shake; sy = (Math.random() - 0.5) * 14 * this.shake; }
    ctx.save(); ctx.translate(sx, this.offY + camY + sy);
    World.drawGround(ctx, camX, this.viewW);
    ctx.save(); ctx.translate(-camX, 0);
    World.drawStructures(ctx, camX, this.viewW, game, t);

    this.drawPlants(ctx, game, camX, px, t);

    // chickens
    for (const c of game.chickens) drawChicken(ctx, c.x, GROUND_Y + 20, c.facing, c.peck > 0, t);

    // target marker on the ground
    this.drawMarker(ctx, game, t);

    // big poops waiting on the path
    const L = camX - 80, R = camX + this.viewW + 80;
    for (const b of game.bigPoops) {
      if (b.x < L || b.x > R) continue;
      if (b.kind === 'hat') { ctx.save(); ctx.translate(b.x - 18, PATH_Y - 4 + 58 - Math.abs(Math.sin(t * 3)) * 6); drawHat(ctx, 'jerska', 0, t); ctx.restore(); sparkle(ctx, b.x + 12, PATH_Y - 30, 4, '#fff6a8'); }
      else World.bigPoop(ctx, b.x, PATH_Y - 2, t);
    }

    // villagers, police, then you in front
    for (const n of game.npcs) if (n.x > L && n.x < R) drawPony(ctx, n.x, PATH_Y - 6, n.look, n.facing, n.phase, n.moving, t + n.x, 0.92);
    for (const c of game.police) {
      if (c.x < L || c.x > R) continue;
      const look = c.kind === 'spec' ? SPEC_LOOK : c.swat ? SWAT_LOOK : POLICE_LOOK;
      ctx.save();
      if (c.flash > 0) ctx.globalAlpha = 0.5;
      if (c.state === 'down') {
        ctx.translate(c.x, PATH_Y - 2); ctx.rotate(-c.facing * 1.5 * c.fall);
        drawPony(ctx, 0, 0, look, c.facing, 0, false, 0, c.swat ? 1 : 0.95, { ko: true });
        if (c.timer < 1) { ctx.globalAlpha = 1 - c.timer; }
      } else {
        const cy = PATH_Y - 1 - c.h;
        if (c.state === 'drop') { // parachute
          ctx.fillStyle = '#4d7c0f'; ctx.beginPath(); ctx.arc(c.x, cy - 92, 26, Math.PI, 0); ctx.fill();
          ctx.strokeStyle = '#555'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(c.x - 26, cy - 92); ctx.lineTo(c.x - 4, cy - 40); ctx.moveTo(c.x + 26, cy - 92); ctx.lineTo(c.x + 4, cy - 40); ctx.stroke();
        }
        drawPony(ctx, c.x, cy, look, c.facing, c.phase, c.moving, t + c.x, c.swat ? 1 : 0.95, { angry: !!game.weapon && c.state !== 'leave' });
        if (c.hoeing) { // digging up a hungry plant
          const a = Math.sin(t * 14) * 0.6;
          ctx.save(); ctx.translate(c.x + c.facing * 18, cy - 30); ctx.rotate(c.facing * (0.6 + a));
          ctx.strokeStyle = '#8b5a2b'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 30); ctx.stroke();
          ctx.fillStyle = '#9ca3af'; ctx.fillRect(-6, 28, 10, 4); ctx.restore();
        }
      }
      ctx.restore();
      if (c.state === 'down') { // little stars
        for (let i = 0; i < 3; i++) { const a = t * 4 + i * 2.1; sparkle(ctx, c.x + Math.cos(a) * 14, PATH_Y - 26 + Math.sin(a) * 4, 3, '#ffd60a'); }
      }
    }
    if (game.jerska) ActionArt.jerska(ctx, game.jerska, t);
    const P = game.player, py = PATH_Y + 2 - P.h;
    ctx.save();
    if (dz) { ctx.translate(P.x, py); ctx.rotate(Math.sin(t * 2.3) * 0.15 * dz); ctx.translate(-P.x, -py); }
    drawPony(ctx, P.x, py, PLAYER_LOOK, P.facing, P.phase, P.moving && P.h <= 0, t, 1,
      { hat: game.hat, weapon: game.weapon, firing: game.input.fire && !!game.weapon, loaded: game.fireCool <= 0,
        jetpack: game.jetpack, thrust: P.thrust, beer: game.beer });
    ctx.restore();
    if (game.stun > 0) for (let i = 0; i < 4; i++) { const a = t * 5 + i * 1.6; sparkle(ctx, P.x + Math.cos(a) * 16, py - 72 + Math.sin(a) * 4, 3.5, '#ffd60a'); }
    for (const h of game.helis) ActionArt.heli(ctx, h, t);
    for (const j of game.jets) ActionArt.jet(ctx, j, t);
    if (game.subdue > 0.02) {
      ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.roundRect(P.x - 24, PATH_Y - 84, 48, 8, 4); ctx.fill();
      ctx.fillStyle = '#3b5bdb'; ctx.beginPath(); ctx.roundRect(P.x - 23, PATH_Y - 83, 46 * Math.min(1, game.subdue), 6, 3); ctx.fill();
      ctx.font = 'bold 8px Trebuchet MS, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#1e3a8a'; ctx.fillText('getting subdued!', P.x, PATH_Y - 88);
    }

    // bullets and rockets
    ctx.strokeStyle = '#ffd60a'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (const b of game.bullets) {
      if (b.bolt) {
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(Math.atan2(b.vy, b.vx));
        ctx.strokeStyle = '#78350f'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(0, 0); ctx.stroke();
        ctx.fillStyle = '#9ca3af'; ctx.beginPath(); ctx.moveTo(0, -2.5); ctx.lineTo(5, 0); ctx.lineTo(0, 2.5); ctx.fill();
        ctx.fillStyle = '#ef4444'; ctx.fillRect(-17, -2, 4, 4); ctx.restore();
        ctx.strokeStyle = '#ffd60a'; ctx.lineWidth = 2;
      } else { ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x - Math.sign(b.vx) * 10, b.y); ctx.stroke(); }
    }
    for (const r of game.rockets) {
      ctx.save(); ctx.translate(r.x, r.y); ctx.scale(r.dir, 1);
      ctx.fillStyle = '#ff9f1c'; ctx.beginPath(); ctx.moveTo(-10, -3); ctx.lineTo(-18 - Math.random() * 8, 0); ctx.lineTo(-10, 3); ctx.fill();
      ctx.fillStyle = '#9ca3af'; ctx.fillRect(-10, -3, 14, 6);
      ctx.fillStyle = '#e63946'; ctx.beginPath(); ctx.moveTo(4, -3); ctx.lineTo(10, 0); ctx.lineTo(4, 3); ctx.fill();
      ctx.restore();
    }

    // butterflies, gulls
    for (const b of game.butterflies) if (b.x > L && b.x < R) drawButterfly(ctx, b.x, b.y, b.col, b.flap);
    for (const g of game.gulls) if (!g.caught) drawGull(ctx, g.x, g.y, g.dir, g.flap, g.scared > 0);

    this.drawParticles(ctx, game);
    this.drawBubbles(ctx, game);
    ctx.restore();
    ctx.restore();
    if (dz) { ctx.setTransform(px, 0, 0, px, 0, 0); ctx.fillStyle = `rgba(255,120,200,${0.07 * dz + Math.sin(t * 2) * 0.03 * dz})`; ctx.fillRect(0, 0, this.viewW, this.viewH); }

    if (CONFIG.DEBUG) {
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.fillStyle = '#000'; ctx.font = '12px monospace'; ctx.textAlign = 'left';
      ctx.fillText(`plants ${game.plants.length}  x ${game.player.x | 0}  fps ${Main.fps | 0}`, 10, window.innerHeight - 10);
    }
  },

  drawPlants(ctx, game, camX, px, t) {
    const L = camX - 160, R = camX + this.viewW + 160;
    const hoeTarget = game.tool === 'hoe' && game.zone(game.player.x) === 'garden' ? this.hoeTarget(game) : null;
    for (const p of game.plants) {
      if (p.x < L || p.x > R) continue;
      const s = SPECIES[p.sp];
      const by = GROUND_Y + p.z;
      // wet soil and poop under the plant
      if (p.wet > 0) { ctx.fillStyle = 'rgba(110,80,60,0.28)'; ctx.beginPath(); ctx.ellipse(p.x, by + 1, 12, 3.2, 0, 0, 7); ctx.fill(); }
      if (p.fert > 0) World.poop(ctx, p.x + 9, by + 2, 0.6);
      if (p.g < 0.06) {
        this.drawSprout(ctx, p.x, by, p.g / 0.06);
        if (p.fert <= 0) { ctx.globalAlpha = 0.6 + Math.sin(t * 4) * 0.3; ctx.font = '9px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('💩?', p.x, by - 14); ctx.globalAlpha = 1; }
        continue;
      }
      const dance = p.dance > 0 ? Math.min(1, p.dance) : 0;
      const k = game.growScale(p.g);
      ctx.save();
      if (p === hoeTarget) ctx.globalAlpha = 0.55 + Math.sin(t * 10) * 0.25;
      if (s.hungry) {
        ctx.translate(p.x, by);
        let [hx, hy] = game.headRest(p);
        let open = 0.25 + Math.sin(t * 1.6 + p.sway) * 0.12;
        if (game.gulls.some(g => !g.caught && Math.abs(g.x - p.x) < 140)) open = 0.7;
        let lookX = hx, lookY = hy - 40;
        for (const g of game.gulls) if (!g.caught && Math.abs(g.x - p.x) < 200) { lookX = g.x - p.x; lookY = g.y - by; }
        if (dance) { hx += Math.sin(t * 7 + p.sway) * 18 * k * dance; hy += Math.abs(Math.sin(t * 14)) * 6 * k * dance; }
        if (p.snap) {
          const S = p.snap;
          if (S.t < 0.22) { const e = 1 - Math.pow(1 - S.t / 0.22, 3); hx += (S.tx - hx) * e; hy += (S.ty - hy) * e; open = 1; }
          else { const e = Math.min(1, (S.t - 0.22) / 0.7); const ee = e * e * (3 - 2 * e); hx = S.tx + (hx - S.tx) * ee; hy = S.ty + (hy - S.ty) * ee; open = 0; }
          lookX = hx; lookY = hy - 30;
        } else if (p.chew > 0) {
          open = Math.abs(Math.sin(p.chew * 12)) * 0.18; hx += Math.sin(p.chew * 18) * 2;
        }
        drawHungry(ctx, s, k, hx, hy, open, lookX, lookY, t);
      } else {
        const sp = SpriteCache.get(s, Math.min(px, 2.5), k > 1.5);
        const sway = Math.sin(t * 1.4 + p.sway + p.x * 0.01) * (s.size === 'L' ? 0.012 : 0.03) + Math.sin(t * 7 + p.sway) * 0.3 * dance;
        const hop = 1 - Math.abs(Math.sin(t * 14 + p.sway)) * 0.08 * dance;
        ctx.translate(p.x, by); ctx.rotate(sway); ctx.scale(k * (2 - hop), k * hop);
        ctx.drawImage(sp.canvas, -sp.ox, -sp.oy, sp.w, sp.h);
      }
      ctx.restore();
    }
  },

  hoeTarget(game) {
    const x = game.targetX();
    let found = null;
    for (const p of game.plants) if (Math.abs(p.x - x) < CONFIG.REACH) found = p;
    return found;
  },

  drawSprout(ctx, x, y, a) {
    ctx.fillStyle = '#9b6b4b'; ctx.beginPath(); ctx.ellipse(x, y + 1, 7, 2.5, 0, 0, 7); ctx.fill();
    const h = 3 + a * 6;
    ctx.strokeStyle = '#5fb86a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - h); ctx.stroke();
    ctx.fillStyle = '#7fd67f';
    ctx.beginPath(); ctx.ellipse(x - 3, y - h, 3, 1.6, -0.5, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 3, y - h, 3, 1.6, 0.5, 0, 7); ctx.fill();
  },

  drawMarker(ctx, game, t) {
    const z = game.zone(game.player.x);
    if (z !== 'garden') return;
    const x = game.targetX(), y = GROUND_Y + 12;
    const col = { seed: '#ff8fab', water: '#5ab8ff', poop: '#c08a5a', hoe: '#ff5d5d' }[game.tool];
    const okHere = game.tool !== 'seed' || game.canPlantAt(x);
    ctx.save();
    ctx.globalAlpha = 0.55 + Math.sin(t * 5) * 0.2;
    ctx.strokeStyle = okHere ? col : '#999'; ctx.lineWidth = 2; ctx.setLineDash([4, 4]);
    const r = game.tool === 'seed' || game.tool === 'hoe' ? CONFIG.REACH * 0.6 : CONFIG.REACH * 1.5;
    ctx.beginPath(); ctx.ellipse(x, y, r, 5, 0, 0, 7); ctx.stroke();
    ctx.restore();
  },

  drawParticles(ctx, game) {
    for (const q of game.particles) {
      const a = Math.max(0, Math.min(1, q.life / q.max * 1.5));
      ctx.globalAlpha = a; ctx.fillStyle = q.color;
      if (q.type === 'sparkle') sparkle(ctx, q.x, q.y, q.size * 1.6, q.color);
      else if (q.type === 'feather') {
        ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(Math.sin(q.rot) * 0.8);
        ctx.beginPath(); ctx.ellipse(0, 0, 5, 1.8, 0, 0, 7); ctx.fill();
        ctx.strokeStyle = '#b8c2cc'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(5, 0); ctx.stroke();
        ctx.restore();
      } else if (q.type === 'note') { ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('♪', q.x, q.y); }
      else if (q.type === 'smoke') { ctx.globalAlpha = a * 0.6; ctx.beginPath(); ctx.arc(q.x, q.y, q.size * (1.6 - q.life / q.max), 0, 7); ctx.fill(); }
      else if (q.type === 'fire') { ctx.beginPath(); ctx.arc(q.x, q.y, q.size * (q.life / q.max + 0.3), 0, 7); ctx.fill(); }
      else if (q.type === 'drop') { ctx.beginPath(); ctx.ellipse(q.x, q.y, q.size * 0.7, q.size * 1.3, 0, 0, 7); ctx.fill(); }
      else { ctx.beginPath(); ctx.arc(q.x, q.y, q.size, 0, 7); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center';
    for (const tx of game.texts) {
      const a = Math.min(1, tx.life / tx.max * 2);
      const pop = tx.big ? 1 + Math.max(0, (tx.life - tx.max + 0.25)) * 3 : 1;
      ctx.globalAlpha = a;
      ctx.font = `bold ${Math.round((tx.big ? 22 : 13) * pop)}px Trebuchet MS, sans-serif`;
      ctx.lineWidth = 4; ctx.strokeStyle = '#ffffff'; ctx.strokeText(tx.text, tx.x, tx.y);
      ctx.fillStyle = tx.color; ctx.fillText(tx.text, tx.x, tx.y);
    }
    ctx.globalAlpha = 1;
  },

  drawBubbles(ctx, game) {
    ctx.font = 'bold 10px Trebuchet MS, sans-serif'; ctx.textAlign = 'center';
    for (const n of [...game.npcs, ...game.police]) {
      if (!n.bubble) continue;
      const x = n.x, y = PATH_Y - 78;
      const w = ctx.measureText(n.bubble.text).width + 14;
      ctx.globalAlpha = Math.min(1, n.bubble.t * 3);
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = 'rgba(150,100,170,0.6)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.roundRect(x - w / 2, y - 16, w, 20, 8); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - 4, y + 4); ctx.lineTo(x + 2, y + 11); ctx.lineTo(x + 5, y + 4); ctx.fillStyle = '#ffffff'; ctx.fill();
      ctx.fillStyle = '#6a3d7a'; ctx.fillText(n.bubble.text, x, y - 2.5);
      ctx.font = '8px Trebuchet MS, sans-serif'; ctx.fillStyle = '#a07ab0'; if (n.name) ctx.fillText(n.name, x, PATH_Y + 10);
      ctx.font = 'bold 10px Trebuchet MS, sans-serif';
    }
    ctx.globalAlpha = 1;
  },
};
