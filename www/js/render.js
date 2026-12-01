/* =====================================================================
   DRAWING THE GAME  (render.js)
   ---------------------------------------------------------------------
   Puts everything on the screen each frame, back to front:
   sky -> hills -> ground -> buildings -> plants -> animals -> ponies -> effects
   ===================================================================== */

const Render = {
  canvas: null, ctx: null, dpr: 1, scale: 1, viewW: 800, viewH: VIEW_H, offY: 0, camX: 0,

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

    ctx.setTransform(px, 0, 0, px, 0, 0);
    World.drawBackground(ctx, camX, this.viewW, this.viewH, this.offY, t);

    ctx.save(); ctx.translate(0, this.offY);
    World.drawGround(ctx, camX, this.viewW);
    ctx.save(); ctx.translate(-camX, 0);
    World.drawStructures(ctx, camX, this.viewW, game, t);

    this.drawPlants(ctx, game, camX, px, t);

    // chickens
    for (const c of game.chickens) drawChicken(ctx, c.x, GROUND_Y + 20, c.facing, c.peck > 0, t);

    // target marker on the ground
    this.drawMarker(ctx, game, t);

    // villagers, then you in front
    const L = camX - 80, R = camX + this.viewW + 80;
    for (const n of game.npcs) if (n.x > L && n.x < R) drawPony(ctx, n.x, PATH_Y - 6, n.look, n.facing, n.phase, n.moving, t + n.x, 0.92);
    const P = game.player;
    drawPony(ctx, P.x, PATH_Y + 2, PLAYER_LOOK, P.facing, P.phase, P.moving, t);

    // butterflies, gulls
    for (const b of game.butterflies) if (b.x > L && b.x < R) drawButterfly(ctx, b.x, b.y, b.col, b.flap);
    for (const g of game.gulls) if (!g.caught) drawGull(ctx, g.x, g.y, g.dir, g.flap, g.scared > 0);

    this.drawParticles(ctx, game);
    this.drawBubbles(ctx, game);
    ctx.restore();
    ctx.restore();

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
      if (p.g < 0.06) { this.drawSprout(ctx, p.x, by, p.g / 0.06); continue; }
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
        const sp = SpriteCache.get(s, Math.min(px, 2.5));
        const sway = Math.sin(t * 1.4 + p.sway + p.x * 0.01) * (s.size === 'L' ? 0.012 : 0.03);
        ctx.translate(p.x, by); ctx.rotate(sway); ctx.scale(k, k);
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
      } else if (q.type === 'drop') { ctx.beginPath(); ctx.ellipse(q.x, q.y, q.size * 0.7, q.size * 1.3, 0, 0, 7); ctx.fill(); }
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
    for (const n of game.npcs) {
      if (!n.bubble) continue;
      const x = n.x, y = PATH_Y - 78;
      const w = ctx.measureText(n.bubble.text).width + 14;
      ctx.globalAlpha = Math.min(1, n.bubble.t * 3);
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = 'rgba(150,100,170,0.6)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.roundRect(x - w / 2, y - 16, w, 20, 8); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - 4, y + 4); ctx.lineTo(x + 2, y + 11); ctx.lineTo(x + 5, y + 4); ctx.fillStyle = '#ffffff'; ctx.fill();
      ctx.fillStyle = '#6a3d7a'; ctx.fillText(n.bubble.text, x, y - 2.5);
      ctx.font = '8px Trebuchet MS, sans-serif'; ctx.fillStyle = '#a07ab0'; ctx.fillText(n.name, x, PATH_Y + 10);
      ctx.font = 'bold 10px Trebuchet MS, sans-serif';
    }
    ctx.globalAlpha = 1;
  },
};
