/* =====================================================================
   ACTION!  (action.js)  — version 2.5
   ---------------------------------------------------------------------
   Weapons, police / SWAT / special forces, helicopters, fighter jets,
   jumping & the jetpack, Jerska, Miro on the häkkivarasto, and the
   corner shop beer. Numbers to tweak are in config.js.
   ===================================================================== */

// Pictures made from the photos (in www/img/).
function loadImg(src) { const i = new Image(); i.src = src; return i; }
const IMG = { jerska: loadImg('img/jerska-face.png'), miro: loadImg('img/miro.png') };
function imgReady(i) { return i.complete && i.naturalWidth > 0; }

const MIRO_X = 3960;      // the häkkivarasto (wire storage cage) Miro plays on
const MARKET_X = 5140;    // the corner shop

const ANGRY_LINES = ['GRRR!', 'DROP IT!', 'Get that pony!', "YOU'RE GOING DOWN!", 'Freeze, flower thief!', 'Backup NOW!', 'Hooves in the air!'];
const HOE_LINES = ['This weed is under arrest!', 'Confiscating this plant!', 'Hungry plants are ILLEGAL!'];
const JERSKA_LINES = ['Missed me!', 'Too slow!', 'Hehe!', 'Not the face!', 'Can\'t catch me!', 'Nope!', 'Whoa!', 'Woooo!'];
const SPEC_LOOK = { body: '#c5cfa8', mane: '#344e41', mane2: '#588157', eye: '#283618', hat: 'beret', vest: '#3a5a40', vestText: 'SPEC' };

HATS.push(
  { id: 'beret', name: 'Special Forces Beret', price: 0, shop: false, draw(ctx) {
    ctx.beginPath(); ctx.ellipse(2, -1, 11, 4.5, -0.15, 0, Math.PI * 2); ctx.fillStyle = '#7f1d1d'; ctx.fill();
    ctx.strokeStyle = HAT_LINE; ctx.lineWidth = 1.2; ctx.stroke();
    hEll(ctx, -2, -2, 1.8, 1.8, '#ffd60a');
  } },
  { id: 'jerska', name: "Jerska's Legendary Top Hat", price: 0, shop: false, draw(ctx) {
    hEll(ctx, 0, 0, 14, 3.2, '#111111');
    ctx.beginPath(); ctx.rect(-10, -27, 20, 27); ctx.fillStyle = '#1a1a1a'; ctx.fill(); ctx.strokeStyle = HAT_LINE; ctx.stroke();
    hEll(ctx, 0, -27, 10, 2.4, '#2a2a2a');
    ctx.fillStyle = '#e63946'; ctx.fillRect(-10, -6, 20, 3.5);
    if (imgReady(IMG.jerska)) ctx.drawImage(IMG.jerska, -7.5, -25, 15, 18.6);
  } },
);
HAT_BY_ID.beret = HATS[HATS.length - 2]; HAT_BY_ID.jerska = HATS[HATS.length - 1];

WEAPONS.crossbow = { id: 'crossbow', name: 'Crossbow', icon: '🏹', priceKey: 'PRICE_CROSSBOW', blurb: 'Quiet. Pointy. Someone in town is scared of it...' };

Object.assign(Game, {

  /* ================= jumping, jetpack, dizziness ================= */
  jump() {
    const P = this.player;
    if (P.h <= 0.5 && this.stun <= 0) { P.vy = CONFIG.JUMP_SPEED; Sfx.jump(); }
  },
  updateVertical(dt) {
    const C = CONFIG, P = this.player;
    if (this.jetCool > 0) this.jetCool -= dt;
    P.thrust = this.jetpack && this.input.up && this.jetCool <= 0 && this.stun <= 0 && (P.h > 0 || P.vy > 0);
    if (P.thrust) {
      P.vy = Math.min(P.vy + C.JETPACK_THRUST * dt, 430);
      if (Math.random() < 0.8) this.particle(P.x - P.facing * 14, PATH_Y - 26 - P.h, rand(-15, 15), rand(60, 140), 0.35, Math.random() < 0.5 ? '#ffb703' : '#fb5607', 3, 'fire');
    }
    P.vy -= C.GRAVITY * dt;
    P.h += P.vy * dt;
    if (P.h > C.FLY_MAX) { P.h = C.FLY_MAX; P.vy = Math.min(0, P.vy); }
    if (P.h <= 0) {
      if (P.vy < -800) { Render.shake = Math.max(Render.shake, 0.25); for (let i = 0; i < 10; i++) this.particle(P.x, PATH_Y, rand(-80, 80), rand(-60, -10), 0.5, '#e9dcff', 4, 'smoke'); }
      P.h = 0; P.vy = 0;
    }
    // the corner shop drink
    if (this.beer && this.zone(P.x) !== 'market') {
      this.beer = false; this.dizzy = CONFIG.DIZZY_S;
      this.text(P.x, PATH_Y - 70, '*glug glug glug*', '#b45309'); Sfx.glug();
    }
    if (this.dizzy > 0) {
      this.dizzy -= dt;
      const dz = Math.min(1, this.dizzy / 5);
      if (P.h <= 0) P.x += Math.sin(this.t * 1.7) * 60 * dz * dt;
      this.hicT = (this.hicT || 0) - dt;
      if (this.hicT <= 0) { this.hicT = rand(2, 4.5); this.text(P.x + rand(-10, 10), PATH_Y - 75 - P.h, '*hic*', '#db2777'); Sfx.hic(); }
    }
  },

  /* ================= shops ================= */
  actBeer() {
    if (this.beer) return;
    this.beer = true;
    UI.toast('🍺 You grabbed a drink. Walk out to drink it.');
    Sfx.collect();
  },
  buyJetpack() {
    if (this.jetpack) return;
    if (!this.pay(CONFIG.PRICE_JETPACK)) return;
    this.jetpack = true;
    UI.toast('🎒 Jetpack! Hold the ⤒ jump button to fly.');
  },

  /* ================= weapons ================= */
  updateWeapons(dt) {
    const C = CONFIG, P = this.player, f = P.facing;
    if (this.fireCool > 0) this.fireCool -= dt;
    const gunY = PATH_Y - 22 - P.h;
    if (this.weapon && this.input.fire && this.fireCool <= 0 && this.stun <= 0) {
      if (this.weapon === 'minigun') {
        this.fireCool = C.MINIGUN_FIRE_S;
        this.bullets.push({ x: P.x + f * 38, y: gunY + rand(-2.5, 2.5), vx: f * 760, vy: 0, life: 0.75, dmg: 1 });
        Sfx.shoot();
        if (Math.random() < 0.5) this.particle(P.x + f * 14, gunY + 2, -f * rand(20, 60), rand(-90, -50), 0.6, '#d4a017', 1.4, 'dirt');
      } else if (this.weapon === 'crossbow') {
        this.fireCool = C.CROSSBOW_FIRE_S;
        this.bullets.push({ x: P.x + f * 34, y: gunY - 4, vx: f * 620, vy: -40, life: 1.1, dmg: C.CROSSBOW_DAMAGE, bolt: true });
        Sfx.twang();
      } else {
        this.fireCool = C.ROCKET_FIRE_S;
        this.rockets.push({ x: P.x + f * 34, y: PATH_Y - 42 - P.h, vx: f * 120, dir: f, life: 2.2 });
        Render.shake = Math.max(Render.shake, 0.15);
        Sfx.rocket();
      }
      if (Math.random() < 0.08) this.panicNear(P.x, 400);
    }
    for (const b of this.bullets) {
      b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
      if (b.bolt) b.vy += 120 * dt;
      const t = this.targetAt(b.x, b.y, 14, b.bolt);
      if (t) {
        this.damage(t, b.dmg, Math.sign(b.vx));
        b.life = 0;
        this.particle(b.x, b.y, -Math.sign(b.vx) * rand(30, 80), rand(-60, 0), 0.25, '#fff3a8', 2, 'sparkle');
      }
    }
    this.bullets = this.bullets.filter(b => b.life > 0);
    for (const r of this.rockets) {
      r.vx += r.dir * 900 * dt; r.vx = Math.max(-560, Math.min(560, r.vx));
      r.x += r.vx * dt; r.life -= dt;
      if (Math.random() < 0.7) this.particle(r.x - r.dir * 12, r.y + rand(-2, 2), -r.dir * 20, rand(-15, 5), 0.6, '#d1d5db', 3, 'smoke');
      if (this.targetAt(r.x, r.y, 18, false) || r.life <= 0) { this.explode(r.x, r.y); r.life = 0; }
    }
    this.rockets = this.rockets.filter(r => r.life > 0);
  },

  // What does a shot at (x, y) hit? Police, helicopters, jets, and (only with bolts) Jerska.
  targetAt(x, y, rx, bolt) {
    for (const c of this.police) {
      if (c.state === 'down') continue;
      const cy = PATH_Y - 25 - c.h;
      if (Math.abs(c.x - x) < rx && Math.abs(cy - y) < 26) return { kind: 'cop', o: c };
    }
    for (const h of this.helis) if (!h.caught && Math.abs(h.x - x) < 42 && Math.abs(PATH_Y - h.h - y) < 22) return { kind: 'heli', o: h };
    for (const j of this.jets) if (Math.abs(j.x - x) < 32 && Math.abs(PATH_Y - j.h - y) < 18) return { kind: 'jet', o: j };
    const J = this.jerska;
    if (bolt && J && J.state === 'run' && Math.abs(J.x - x) < 14 && Math.abs(PATH_Y - 35 - J.h - y) < 34) return { kind: 'jerska', o: J };
    return null;
  },
  damage(t, dmg, dir) {
    if (t.kind === 'cop') this.hurt(t.o, dmg, dir);
    else if (t.kind === 'heli') { t.o.hp -= dmg; t.o.flash = 0.1; Sfx.hit(); if (t.o.hp <= 0) this.downHeli(t.o); }
    else if (t.kind === 'jet') { t.o.hp -= dmg; t.o.flash = 0.1; Sfx.hit(); if (t.o.hp <= 0) { t.o.gone = true; this.explode(t.o.x, PATH_Y - t.o.h); } }
    else if (t.kind === 'jerska') this.hitJerska();
  },

  explode(x, y) {
    const C = CONFIG;
    for (let i = 0; i < 34; i++) {
      const a = rand(0, Math.PI * 2), sp = rand(40, 220);
      this.particle(x, y, Math.cos(a) * sp, Math.sin(a) * sp - 40, rand(0.4, 0.9), ['#ffd60a', '#ff9f1c', '#ff595e', '#ffffff'][i % 4], rand(3, 6), 'fire');
    }
    for (let i = 0; i < 10; i++) this.particle(x + rand(-20, 20), y - rand(0, 20), rand(-30, 30), rand(-50, -20), rand(1, 1.8), '#cbd5e1', rand(6, 10), 'smoke');
    this.text(x, y - 40, 'KABOOM!', '#ff6d00', true);
    Render.shake = 0.5;
    Sfx.boom();
    for (const c of this.police) if (c.state !== 'down' && Math.abs(c.x - x) < C.ROCKET_BLAST && Math.abs(PATH_Y - 25 - c.h - y) < C.ROCKET_BLAST) this.hurt(c, 10, Math.sign(c.x - x) || 1);
    for (const h of this.helis) if (!h.caught && Math.hypot(h.x - x, PATH_Y - h.h - y) < C.ROCKET_BLAST) { h.hp -= 10; if (h.hp <= 0) this.downHeli(h); }
    for (const j of this.jets) if (Math.hypot(j.x - x, PATH_Y - j.h - y) < C.ROCKET_BLAST) j.gone = true;
    this.panicNear(x, 500);
  },

  panicNear(x, range) {
    for (const n of this.npcs) if (Math.abs(n.x - x) < range && n.talkCool <= 2) { n.bubble = { text: pickOne(PANIC_LINES), t: 2 }; n.talkCool = 5; }
  },

  hurt(c, dmg, dir) {
    if (c.state === 'down') return;
    c.hp -= dmg; c.flash = 0.12; c.x += dir * (dmg > 1 ? 30 : 3);
    Sfx.hit();
    if (c.hp <= 0) {
      c.state = 'down'; c.timer = CONFIG.BODY_TIME_S; c.bubble = null; c.fall = 0; c.h = 0;
      this.text(c.x, PATH_Y - 50, pickOne(['Oof!', 'Ouchie!', 'Bonk!', 'Not my hat!']), '#475569');
      Sfx.bonk();
    }
  },

  /* ================= police, SWAT & special forces ================= */
  spawnCop(kind, x, h) {
    const C = CONFIG;
    const left = this.police.filter(c => c.side < 0).length <= this.police.filter(c => c.side > 0).length;
    const side = left ? -1 : 1;
    if (x === undefined) x = side < 0 ? Render.camX - 50 - rand(0, 60) : Render.camX + Render.viewW + 50 + rand(0, 60);
    if (!kind) kind = this.wanted > C.SWAT_AFTER_S && Math.random() < Math.min(0.75, 0.3 + (this.wanted - C.SWAT_AFTER_S) / 40) ? 'swat' : 'police';
    const hp = { police: C.POLICE_HP, swat: C.SWAT_HP, spec: C.SPEC_HP }[kind];
    const speed = { police: C.POLICE_SPEED, swat: C.SWAT_SPEED, spec: C.SPEC_SPEED }[kind];
    this.police.push({
      x, side, kind, swat: kind !== 'police', state: h ? 'drop' : 'chase', h: h || 0, hp,
      speed: speed * rand(0.9, 1.1), facing: -side, phase: rand(0, 6),
      timer: 0, flash: 0, bubble: null, talkCool: rand(0.5, 3), moving: true,
      job: Math.random() < C.HOE_COP_CHANCE ? 'hoe' : 'chase', hoeT: 0,
    });
    if (!this.sirenDone) { this.sirenDone = true; Sfx.siren(); UI.toast('🚨 The police are coming!'); }
  },

  updatePolice(dt) {
    const C = CONFIG, P = this.player;
    if (this.weapon) {
      this.wanted += dt;
      this.spawnTimer -= dt;
      const alive = this.police.filter(c => c.state !== 'down' && c.state !== 'leave').length;
      // spawning gets faster and faster: twice as fast every POLICE_SPEEDUP_S seconds
      while (this.spawnTimer <= 0 && alive < C.POLICE_MAX) {
        this.spawnCop();
        this.spawnTimer += Math.max(0.08, C.POLICE_EVERY_S * Math.pow(0.5, this.wanted / C.POLICE_SPEEDUP_S));
      }
      if (this.spawnTimer < 0) this.spawnTimer = 0.5;
    } else { this.spawnTimer = 1.2; this.sirenDone = false; }

    let touching = 0;
    for (const c of this.police) {
      if (c.flash > 0) c.flash -= dt;
      if (c.bubble) { c.bubble.t -= dt; if (c.bubble.t <= 0) c.bubble = null; }
      c.talkCool -= dt;
      if (c.state === 'drop') { // parachuting down from a helicopter
        c.h -= 75 * dt; c.x += Math.sin(this.t * 2 + c.phase) * 15 * dt;
        if (c.h <= 0) { c.h = 0; c.state = this.weapon ? 'chase' : 'leave'; c.facing = Math.sign(P.x - c.x) || 1; }
      } else if (c.state === 'chase') {
        let goal = P.x;
        if (c.job === 'hoe') {
          const plant = this.nearestHungry(c.x, 700);
          if (!plant) c.job = 'chase';
          else {
            goal = plant.x;
            if (Math.abs(plant.x - c.x) < 12) {
              c.moving = false; c.hoeT += dt; c.hoeing = true;
              if (c.talkCool <= 0) { c.bubble = { text: pickOne(HOE_LINES), t: 2 }; c.talkCool = 5; }
              if (Math.random() < 0.15) this.particle(plant.x, GROUND_Y + 12, rand(-40, 40), rand(-80, -30), 0.5, '#b98a64', 2.5, 'dirt');
              // the plant fights back!
              if (plant.g >= C.SNAP_MIN_GROWTH && !plant.snap && plant.cool <= 0 && Math.random() < dt * 0.9) {
                plant.snap = { t: 0, kind: 'cop', target: c, tx: c.x - plant.x, ty: (PATH_Y - 32) - (GROUND_Y + plant.z), done: false };
              }
              if (c.hoeT >= C.HOE_TIME_S) {
                this.plants = this.plants.filter(p => p !== plant);
                for (let k = 0; k < 14; k++) this.particle(plant.x, GROUND_Y + 10, rand(-60, 60), rand(-120, -40), 0.8, '#b98a64', 3, 'dirt');
                this.text(plant.x, GROUND_Y - 30, 'Plant seized!', '#1e3a8a');
                Sfx.hoe();
                c.job = 'chase'; c.hoeing = false;
              }
              continue;
            }
          }
        }
        c.hoeing = false;
        const d = goal - c.x;
        c.facing = Math.sign(d) || 1;
        if (Math.abs(d) > 20 || goal !== P.x) { c.x += c.facing * c.speed * dt; c.phase += dt * 12; c.moving = true; }
        else { c.moving = false; if (P.h < 20) touching += c.swat ? 1.4 : 1; }
        if (c.talkCool <= 0 && Math.abs(P.x - c.x) < 350) { c.bubble = { text: pickOne(this.weapon ? ANGRY_LINES : COP_LINES), t: 1.8 }; c.talkCool = rand(4, 9); }
      } else if (c.state === 'stop') {
        c.moving = false; c.timer -= dt; c.hoeing = false;
        if (c.timer <= 0) {
          c.state = 'leave'; c.facing = c.x < P.x ? -1 : 1;
          if (Math.random() < 0.4) c.bubble = { text: pickOne(COP_LEAVE_LINES), t: 2.2 };
        }
      } else if (c.state === 'leave') {
        c.x += c.facing * 38 * dt; c.phase += dt * 5; c.moving = true;
        if (Math.abs(c.x - (Render.camX + Render.viewW / 2)) > Render.viewW) c.gone = true;
      } else if (c.state === 'down') {
        c.fall = Math.min(1, c.fall + dt * 5);
        c.timer -= dt;
        if (c.timer <= 0) {
          c.gone = true;
          this.bigPoops.push({ x: c.x });
          for (let i = 0; i < 16; i++) this.particle(c.x + rand(-15, 15), PATH_Y - rand(5, 30), rand(-40, 40), rand(-60, -10), 0.8, '#e5d3c0', 6, 'smoke');
          Sfx.poof();
        }
      }
    }
    this.police = this.police.filter(c => !c.gone);

    if (touching > 0 && this.stun <= 0) {
      this.subdue += touching * C.SUBDUE_SPEED * dt;
      if (this.subdue >= 1) this.subdued();
    } else this.subdue = Math.max(0, this.subdue - dt * 0.25);
  },

  nearestHungry(x, range) {
    let best = null, bd = range;
    for (const p of this.plants) if (SPECIES[p.sp].hungry && Math.abs(p.x - x) < bd) { best = p; bd = Math.abs(p.x - x); }
    return best;
  },

  subdued() {
    const lost = this.weapon;
    this.subdue = 0; this.stun = 2;
    if (lost) {
      this.weapons = this.weapons.filter(w => w !== lost);
      UI.toast(`🚓 Subdued! The police took your ${WEAPONS[lost].name}.`);
    }
    this.setWeapon(null);
    for (let i = 0; i < 10; i++) this.particle(this.player.x + rand(-15, 15), PATH_Y - 70, rand(-30, 30), rand(-30, 0), 1.5, '#ffd60a', 3, 'sparkle');
    Sfx.bonk();
  },

  /* ================= SWAT helicopters ================= */
  updateHelis(dt) {
    const C = CONFIG, P = this.player;
    if (this.weapon && this.wanted > C.HELI_AFTER_S) {
      this.heliTimer -= dt;
      if (this.heliTimer <= 0 && this.helis.filter(h => h.state !== 'leave').length < C.HELI_MAX) {
        this.heliTimer = Math.max(4, C.HELI_EVERY_S - (this.wanted - C.HELI_AFTER_S) * 0.1);
        const side = Math.random() < 0.5 ? -1 : 1;
        this.helis.push({ x: P.x + side * (Render.viewW * 0.6 + 120), h: rand(200, 265), state: 'fly', tx: P.x + rand(-160, 160),
          hp: C.HELI_HP, flash: 0, rotor: 0, timer: 0, rolled: new Set(), caught: false, dir: -side });
        if (!this.toldHeli) { this.toldHeli = true; UI.toast('🚁 SWAT helicopter incoming!'); }
      }
    } else this.heliTimer = 3;
    for (const h of this.helis) {
      h.rotor += dt * 40; if (h.flash > 0) h.flash -= dt;
      if (h.caught) continue;
      if (!this.weapon && h.state !== 'leave') { h.state = 'leave'; h.dir = h.x < P.x ? -1 : 1; }
      if (h.state === 'fly') {
        const d = h.tx - h.x; h.dir = Math.sign(d) || h.dir;
        h.x += Math.sign(d) * Math.min(Math.abs(d), 150 * dt);
        if (Math.abs(d) < 4) { h.state = 'hover'; h.timer = 1.3; }
      } else if (h.state === 'hover') {
        h.timer -= dt;
        if (h.timer <= 0) {
          const n = 2 + ((Math.random() * 2) | 0);
          for (let i = 0; i < n; i++) this.spawnCop('spec', h.x + (i - n / 2) * 18, h.h - 30 - i * 25);
          h.state = 'fly'; h.tx = Math.max(100, Math.min(C.WORLD_WIDTH - 100, P.x + rand(-300, 300)));
        }
      } else { h.x += h.dir * 170 * dt; if (Math.abs(h.x - P.x) > Render.viewW * 1.5) h.gone = true; }
      // hungry plants protect the garden: CHOMP the helicopter
      for (const p of this.plants) {
        if (!SPECIES[p.sp].hungry || p.g < C.SNAP_MIN_GROWTH || p.snap || p.cool > 0) continue;
        if (Math.abs(h.x - p.x) < 30 && !h.rolled.has(p)) {
          h.rolled.add(p);
          if (Math.random() < C.HELI_SNAP_CHANCE) {
            p.snap = { t: 0, kind: 'heli', target: h, tx: h.x - p.x, ty: (PATH_Y - h.h) - (GROUND_Y + p.z), done: false };
            h.caught = true; break;
          }
        }
      }
    }
    this.helis = this.helis.filter(h => !h.gone);
  },
  downHeli(h) {
    h.gone = true;
    this.explode(h.x, PATH_Y - h.h);
    this.text(h.x, PATH_Y - h.h - 20, 'Mayday!', '#1f2937');
  },

  /* ================= fighter jets (when you fly high) ================= */
  updateJets(dt) {
    const C = CONFIG, P = this.player;
    if (P.h > C.JET_ALT) {
      this.jetTimer -= dt;
      if (this.jetTimer <= 0 && this.jets.length < 6) {
        this.jetTimer = C.JET_EVERY_S * rand(0.6, 1.2);
        const side = Math.random() < 0.5 ? -1 : 1;
        this.jets.push({ x: P.x + side * (Render.viewW * 0.7 + 100), h: P.h + rand(-70, 70), dir: -side, hp: 3, flash: 0 });
        if (!this.toldJets) { this.toldJets = true; UI.toast('✈️ Fighter jet ponies! Fly lower to lose them.'); }
        Sfx.jet();
      }
    } else this.jetTimer = 1;
    for (const j of this.jets) {
      j.x += j.dir * C.JET_SPEED * dt;
      j.h += Math.sign(P.h - j.h) * Math.min(Math.abs(P.h - j.h), 110 * dt);
      if (j.flash > 0) j.flash -= dt;
      if (this.stun <= 0 && Math.abs(j.x - P.x) < 30 && Math.abs(j.h - P.h) < 32) this.subjugated();
      if ((j.dir > 0 && j.x > P.x + Render.viewW) || (j.dir < 0 && j.x < P.x - Render.viewW)) j.gone = true;
    }
    this.jets = this.jets.filter(j => !j.gone);
  },
  subjugated() {
    const C = CONFIG;
    this.stun = C.JET_STUN_S; this.jetCool = C.JET_STUN_S + 1.5;
    this.player.vy = -60;
    UI.toast('✈️ Subjugated by a fighter jet pony! Jetpack off for a moment.');
    this.text(this.player.x, PATH_Y - this.player.h - 70, 'SUBJUGATED!', '#1d4ed8', true);
    Sfx.bonk();
  },

  /* ================= Jerska (only shows up for the crossbow) ================= */
  updateJerska(dt) {
    const P = this.player, want = this.weapon === 'crossbow';
    let J = this.jerska;
    if (want && (!J || J.state === 'calm')) {
      if (!J) {
        const side = Math.random() < 0.5 ? -1 : 1;
        J = this.jerska = { x: P.x + side * Render.viewW * 0.55, h: 0, vy: 0, facing: -side, target: P.x, retarget: 0, phase: 0,
          hp: 3, flash: 0, state: 'run', timer: 0, talk: 1.5, seen: new Set(), bubble: { text: 'Uh oh. A crossbow?!', t: 2.5 } };
      } else { J.state = 'run'; J.hp = Math.max(J.hp, 1); J.bubble = { text: 'Not again!', t: 2 }; }
    }
    if (!J) return;
    if (J.bubble) { J.bubble.t -= dt; if (J.bubble.t <= 0) J.bubble = null; }
    if (J.flash > 0) J.flash -= dt;
    // gravity
    J.vy -= 1500 * dt; J.h += J.vy * dt; if (J.h <= 0) { J.h = 0; J.vy = 0; }
    if (J.state === 'run') {
      if (!want) { J.state = 'calm'; J.bubble = { text: 'Phew...', t: 2 }; return; }
      J.retarget -= dt;
      if (J.retarget <= 0) {
        J.retarget = rand(0.25, 0.8);
        let tx = P.x + rand(-280, 280);
        if (Math.abs(tx - P.x) < 80) tx = P.x + Math.sign(tx - P.x || 1) * 110;
        J.target = Math.max(40, Math.min(CONFIG.WORLD_WIDTH - 40, tx));
      }
      const d = J.target - J.x;
      J.facing = Math.sign(d) || J.facing;
      J.x += Math.sign(d) * Math.min(Math.abs(d), (420 + (3 - J.hp) * 90) * dt);
      J.phase += dt * 26;
      if (J.h <= 0 && Math.random() < dt * 1.6) J.vy = rand(330, 520);
      // dodge incoming bolts
      for (const b of this.bullets) {
        if (!b.bolt || J.seen.has(b)) continue;
        const dx = J.x - b.x;
        if (Math.sign(dx) === Math.sign(b.vx) && Math.abs(dx) < 150) {
          J.seen.add(b);
          if (J.h <= 0 && Math.random() < 0.72) { J.vy = rand(520, 620); if (Math.random() < 0.5) J.bubble = { text: pickOne(JERSKA_LINES), t: 1.2 }; }
        }
      }
      J.talk -= dt;
      if (J.talk <= 0) { J.talk = rand(2.5, 5); J.bubble = { text: pickOne(JERSKA_LINES), t: 1.4 }; }
    } else if (J.state === 'down') {
      J.timer -= dt;
      if (J.timer <= 0) { J.state = 'calm'; J.bubble = { text: 'OK OK, you got me. Keep the hat!', t: 3 }; }
    } else if (J.state === 'calm') {
      J.facing = J.x < P.x ? -1 : 1; J.x += J.facing * 70 * dt; J.phase += dt * 7;
      if (Math.abs(J.x - P.x) > Render.viewW * 1.2) this.jerska = null;
    }
  },
  hitJerska() {
    const J = this.jerska;
    J.hp--; J.flash = 0.25; J.vy = 300;
    Sfx.hit();
    if (J.hp > 0) { J.bubble = { text: pickOne(['OUCH!', 'Hey!', 'That tickles!', 'My butt!']), t: 1.2 }; return; }
    J.state = 'down'; J.timer = 4; J.bubble = { text: 'Ugh... you hunted me down!', t: 3 };
    Sfx.bonk();
    if (!this.hats.includes('jerska')) {
      this.bigPoops.push({ x: J.x + J.facing * 20, kind: 'hat' });
      UI.toast('🎩 Jerska dropped his legendary hat! Go grab it!');
    } else this.bigPoops.push({ x: J.x + J.facing * 20 });
  },

  /* ================= Miro's bass (background music near the cage) ================= */
  updateMiro(dt) {
    const d = Math.abs(this.player.x - MIRO_X);
    this.miroT = (this.miroT || 0) - dt;
    if (this.miroT > 0) return;
    this.miroT = 60 / 112 / 2; // eighth notes at 112 bpm
    this.miroStep = ((this.miroStep || 0) + 1) % 16;
    const NOTES = [40, 0, 52, 40, 0, 43, 45, 0, 40, 40, 52, 0, 47, 0, 45, 43];
    const n = NOTES[this.miroStep];
    if (n && d < 420 && !Music.playing) Sfx.slap(n, 0.16 * (1 - d / 420));
    if (n && d < Render.viewW && Math.random() < 0.4) this.particle(MIRO_X + rand(-10, 30), GROUND_Y - 190, rand(-20, 20), rand(-40, -20), 1.4, ['#ff70a6', '#70d6ff', '#ffd670'][this.miroStep % 3], 3, 'note');
  },

  updateAction(dt) {
    this.updateVertical(dt);
    this.updateHelis(dt);
    this.updateJets(dt);
    this.updateJerska(dt);
    this.updateMiro(dt);
    if (this.weapon && !Music.playing) Music.start();
    if (!this.weapon && Music.playing) Music.stop();
  },
});

/* ================= drawing ================= */
const ActionArt = {

  heli(ctx, h, t) {
    const y = PATH_Y - h.h;
    ctx.save(); ctx.translate(h.x, y + Math.sin(t * 3 + h.x) * 2); ctx.scale(h.dir, 1);
    if (h.flash > 0) ctx.globalAlpha = 0.6;
    ctx.strokeStyle = '#111'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-18, 18); ctx.lineTo(24, 18); ctx.moveTo(-10, 12); ctx.lineTo(-12, 18); ctx.moveTo(14, 12); ctx.lineTo(16, 18); ctx.stroke();
    ctx.fillStyle = '#1f2937'; ctx.fillRect(-58, -5, 40, 6);
    ctx.beginPath(); ctx.ellipse(-58, -4, 3, 9 * Math.abs(Math.sin(h.rotor * 1.3)) + 1, 0, 0, 7); ctx.fillStyle = '#9ca3af'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, 0, 30, 14, 0, 0, 7); ctx.fillStyle = '#374151'; ctx.fill(); ctx.strokeStyle = LINE_COL; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(14, -2, 13, 9, 0, -1.4, 1.2); ctx.fillStyle = '#93c5fd'; ctx.fill();
    // little pony pilot
    ctx.beginPath(); ctx.arc(14, -2, 5, 0, 7); ctx.fillStyle = '#b8bfcc'; ctx.fill();
    ctx.beginPath(); ctx.arc(14, -5, 5, Math.PI, 0); ctx.fillStyle = '#111827'; ctx.fill();
    ctx.save(); ctx.scale(h.dir, 1); ctx.fillStyle = '#ffd60a'; ctx.font = 'bold 7px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('SWAT', -8 * h.dir, 3); ctx.restore();
    ctx.fillStyle = '#111'; ctx.fillRect(-2, -18, 4, 5);
    const rw = Math.abs(Math.cos(h.rotor)) * 44 + 6;
    ctx.fillStyle = 'rgba(30,30,30,0.7)'; ctx.fillRect(-rw, -19, rw * 2, 2.5);
    if (h.state === 'hover') { ctx.strokeStyle = '#a16207'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(0, 40); ctx.stroke(); }
    ctx.restore();
  },

  jet(ctx, j, t) {
    const y = PATH_Y - j.h;
    ctx.save(); ctx.translate(j.x, y); ctx.scale(j.dir, 1);
    if (j.flash > 0) ctx.globalAlpha = 0.6;
    for (let i = 0; i < 3; i++) { ctx.fillStyle = `rgba(255,255,255,${0.5 - i * 0.15})`; ctx.beginPath(); ctx.arc(-36 - i * 14, 0, 5 + i * 2, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#ff9f1c'; ctx.beginPath(); ctx.moveTo(-28, -3); ctx.lineTo(-38 - Math.random() * 8, 0); ctx.lineTo(-28, 3); ctx.fill();
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(-18, 16); ctx.lineTo(-10, 16); ctx.lineTo(8, 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-22, -2); ctx.lineTo(-28, -14); ctx.lineTo(-22, -14); ctx.lineTo(-14, -2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-28, -4); ctx.lineTo(18, -5); ctx.quadraticCurveTo(32, -2, 34, 1); ctx.lineTo(18, 5); ctx.lineTo(-28, 4); ctx.closePath();
    ctx.fillStyle = '#cbd5e1'; ctx.fill(); ctx.strokeStyle = LINE_COL; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = '#ff70a6'; ctx.fillRect(-12, -1, 18, 2);
    ctx.beginPath(); ctx.ellipse(10, -6, 8, 5, 0, Math.PI, 0); ctx.fillStyle = '#7dd3fc'; ctx.fill();
    ctx.beginPath(); ctx.arc(9, -7, 3.2, 0, 7); ctx.fillStyle = '#ffd6e8'; ctx.fill();
    ctx.fillStyle = '#1d4ed8'; ctx.fillRect(6, -10.5, 7, 2.5);
    ctx.restore();
  },

  // a cartoon Jerska: photo face on a little running body
  jerska(ctx, J, t) {
    const y = PATH_Y - 2 - J.h;
    ctx.save(); ctx.translate(J.x, y);
    if (J.state === 'down') ctx.rotate(-J.facing * 1.4);
    if (J.flash > 0 && (t * 30 | 0) % 2) ctx.globalAlpha = 0.4;
    const run = J.state === 'run' || J.state === 'calm';
    const sw = run ? Math.sin(J.phase) : 0;
    ctx.lineCap = 'round';
    // legs
    ctx.strokeStyle = '#1e3a5f'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(sw * 9, -1); ctx.moveTo(0, -26); ctx.lineTo(-sw * 9, -1); ctx.stroke();
    ctx.fillStyle = '#f5f5f5'; ctx.fillRect(sw * 9 - 4, -3, 8, 3.5); ctx.fillRect(-sw * 9 - 4, -3, 8, 3.5);
    // body (black longsleeve)
    ctx.fillStyle = '#151515'; ctx.beginPath(); ctx.roundRect(-9, -52, 18, 28, 6); ctx.fill();
    ctx.fillStyle = '#f4a261'; ctx.font = 'bold 4px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('SURREAL', 0, -34);
    // arms flailing
    ctx.strokeStyle = '#151515'; ctx.lineWidth = 5;
    const a = run ? Math.sin(J.phase + 1.5) * 12 : 4;
    ctx.beginPath(); ctx.moveTo(-6, -48); ctx.lineTo(-14, -38 - a); ctx.moveTo(6, -48); ctx.lineTo(14, -38 + a); ctx.stroke();
    ctx.fillStyle = '#e8b796'; ctx.beginPath(); ctx.arc(-14, -38 - a, 2.6, 0, 7); ctx.arc(14, -38 + a, 2.6, 0, 7); ctx.fill();
    // hair
    ctx.fillStyle = '#4a3020'; ctx.beginPath(); ctx.ellipse(-2, -58, 13, 14, 0, 0, 7); ctx.fill();
    // photo head
    if (imgReady(IMG.jerska)) ctx.drawImage(IMG.jerska, -14, -84, 28, 35);
    else { ctx.fillStyle = '#e8b796'; ctx.beginPath(); ctx.ellipse(0, -66, 13, 16, 0, 0, 7); ctx.fill(); }
    ctx.restore();
    if (J.state === 'down') for (let i = 0; i < 3; i++) { const an = t * 4 + i * 2.1; sparkle(ctx, J.x + Math.cos(an) * 16, PATH_Y - 30 + Math.sin(an) * 4, 3, '#ffd60a'); }
    if (J.bubble) ActionArt.bubble(ctx, J.x, PATH_Y - 96 - J.h, J.bubble.text, J.bubble.t);
  },

  bubble(ctx, x, y, text, life) {
    ctx.font = 'bold 10px Trebuchet MS, sans-serif'; ctx.textAlign = 'center';
    const w = ctx.measureText(text).width + 14;
    ctx.globalAlpha = Math.min(1, life * 3);
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = 'rgba(150,100,170,0.6)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.roundRect(x - w / 2, y - 16, w, 20, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#6a3d7a'; ctx.fillText(text, x, y - 2.5);
    ctx.globalAlpha = 1;
  },

  // the häkkivarasto (wire-mesh storage cage) with Miro on the roof
  miro(ctx, t) {
    const x = MIRO_X, y = GROUND_Y + 6, w = 120, h = 92;
    ctx.fillStyle = '#d6d3d1'; ctx.fillRect(x - w / 2, y - h, w, h);
    // stuff inside
    ctx.fillStyle = '#c08552'; ctx.fillRect(x - 48, y - 30, 28, 24); ctx.fillRect(x - 44, y - 50, 22, 20);
    ctx.fillStyle = '#4b5563'; ctx.beginPath(); ctx.arc(x + 25, y - 22, 16, 0, 7); ctx.lineWidth = 3; ctx.strokeStyle = '#374151'; ctx.stroke();
    ctx.fillStyle = '#60a5fa'; ctx.fillRect(x - 10, y - 40, 18, 34);
    // wire mesh
    ctx.save(); ctx.beginPath(); ctx.rect(x - w / 2, y - h, w, h); ctx.clip();
    ctx.strokeStyle = 'rgba(80,80,90,0.55)'; ctx.lineWidth = 0.8;
    for (let k = -h; k < w + h; k += 8) {
      ctx.beginPath(); ctx.moveTo(x - w / 2 + k, y - h); ctx.lineTo(x - w / 2 + k + h, y); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - w / 2 + k, y - h); ctx.lineTo(x - w / 2 + k - h, y); ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle = '#6b7280'; ctx.lineWidth = 3; ctx.strokeRect(x - w / 2, y - h, w, h);
    ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x, y); ctx.stroke();
    ctx.fillStyle = '#fbbf24'; ctx.fillRect(x + 4, y - 50, 7, 8);
    ctx.fillStyle = '#fff'; ctx.fillRect(x - 32, y - h + 6, 64, 11); ctx.fillStyle = '#374151'; ctx.font = 'bold 7.5px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('HÄKKIVARASTO', x, y - h + 14.5);
    // Miro slapping bass on top
    const beat = Math.abs(Math.sin(t * Math.PI * 112 / 60));
    if (imgReady(IMG.miro)) {
      const ih = 125, iw = ih * IMG.miro.naturalWidth / IMG.miro.naturalHeight;
      ctx.save(); ctx.translate(x, y - h); ctx.rotate(Math.sin(t * Math.PI * 112 / 120) * 0.05);
      ctx.drawImage(IMG.miro, -iw / 2, -ih - beat * 3, iw, ih);
      ctx.restore();
    }
    ctx.fillStyle = '#9ca3af'; ctx.fillRect(x + 36, y - h - 22, 18, 22); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(x + 45, y - h - 11, 6 + beat * 1.5, 0, 7); ctx.fill(); // amp
  },

  // the corner shop (kulmakauppa) extras drawn over its house
  market(ctx, hs, t) {
    const x = hs.x, y = GROUND_Y + 4, w = hs.w, h = hs.h;
    ctx.fillStyle = '#dff6ff'; ctx.fillRect(x - w / 2 + 8, y - h * 0.75, w * 0.5, h * 0.48);
    ctx.strokeStyle = LINE_COL; ctx.lineWidth = 1.2; ctx.strokeRect(x - w / 2 + 8, y - h * 0.75, w * 0.5, h * 0.48);
    const cols = ['#e76f51', '#2a9d8f', '#e9c46a', '#f4a261', '#8ab17d'];
    for (let r = 0; r < 3; r++) { ctx.fillStyle = '#b08968'; ctx.fillRect(x - w / 2 + 10, y - h * 0.75 + 12 + r * 13, w * 0.5 - 4, 1.6);
      for (let i = 0; i < 6; i++) { ctx.fillStyle = cols[(i + r) % 5]; ctx.fillRect(x - w / 2 + 12 + i * 8, y - h * 0.75 + 3 + r * 13, 5, 9); } }
    for (let i = 0; i < 7; i++) { ctx.fillStyle = i % 2 ? '#ffffff' : '#2a9d8f'; ctx.fillRect(x - w / 2 + i * (w / 7), y - h * 0.75 - 9, w / 7, 7); }
    ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.roundRect(x + w * 0.05, y - h * 0.62, 26, 11, 3); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 7px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('AUKI', x + w * 0.05 + 13, y - h * 0.62 + 8.5);
    // crate of bottles
    ctx.fillStyle = '#facc15'; ctx.fillRect(x - w / 2 - 22, y - 12, 24, 12);
    for (let i = 0; i < 4; i++) { ctx.fillStyle = '#92400e'; ctx.fillRect(x - w / 2 - 20 + i * 6, y - 19, 3.5, 9); }
  },

  jetpack(ctx, thrust, t) { // pony coordinates
    ctx.fillStyle = '#94a3b8'; ctx.strokeStyle = LINE_COL; ctx.lineWidth = 1;
    for (const dx of [-12, -5]) { ctx.beginPath(); ctx.roundRect(dx - 3, -40, 7, 18, 3); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = '#e11d48'; ctx.fillRect(-15, -40, 14, 3);
    if (thrust) for (const dx of [-12, -5]) {
      ctx.fillStyle = (t * 30 | 0) % 2 ? '#ffb703' : '#fb5607';
      ctx.beginPath(); ctx.moveTo(dx - 3, -22); ctx.lineTo(dx + 0.5, -10 - Math.random() * 8); ctx.lineTo(dx + 4, -22); ctx.fill();
    }
  },
};
