/* =====================================================================
   GAME RULES  (game.js)
   ---------------------------------------------------------------------
   Planting, growing, watering, poop, the hoe, seagulls, hungry plants,
   villagers, chickens, and saving your garden in the browser.
   ===================================================================== */

const SAVE_KEY = 'ponygarden_save_v1';

const GREETINGS = [
  'Hi {name}!', 'Lovely day for gardening!', 'Your hat is adorable!', 'Have you seen the seagulls today?',
  'The well water is extra sparkly!', 'I baked clover muffins!', 'Hello neighbour!', 'The chickens look busy!',
  'Watch out for the hungry plants!', 'What are you growing next?',
];
const GARDEN_LINES = [
  'Ooh, what is THAT plant?!', 'So pretty!', 'It smells like candy here!', 'Can I have a seed?',
  'Your garden is magical!', 'Wow, look how tall it got!',
];
const EEK_LINES = ['EEK!', 'Did that plant just EAT a gull?!', 'Oh my hooves!', 'Poor seagull...'];
const COP_LINES = ['Freeze!', 'Drop the weapon, pony!', 'Stop right there!', 'Put it down!', 'You have the right to stay cute!', 'Backup requested!'];
const COP_LEAVE_LINES = ['Good pony.', 'Okay... nobody panic.', 'Phew. Back to the station.', 'We will be watching you.'];
const PANIC_LINES = ['AAAH!', 'Is that LEGAL?!', 'My mane!', 'Run!', 'Not again!'];

const WEAPONS = {
  minigun: { id: 'minigun', name: 'Minigun', icon: '🔫', priceKey: 'PRICE_MINIGUN', blurb: 'Brrrrrt. Many tiny bullets.' },
  rocket:  { id: 'rocket',  name: 'Rocket launcher', icon: '🚀', priceKey: 'PRICE_ROCKET', blurb: 'One big KABOOM at a time.' },
};

function rand(a, b) { return a + Math.random() * (b - a); }
function pickOne(arr) { return arr[(Math.random() * arr.length) | 0]; }

const Game = {
  t: 0,
  player: { x: 0, facing: 1, moving: false, phase: 0 },
  plants: [], gulls: [], particles: [], texts: [], npcs: [], chickens: [], butterflies: [],
  water: 0, poop: 0, coopStore: 0, coopTimer: 0, gullTimer: 0, eaten: 0,
  tool: 'seed', selected: 0, saveTimer: 0, lastZone: '',
  weapons: [], weapon: null, hats: ['straw'], hat: 'straw', bigPoop: 0, bigPoops: [],
  police: [], bullets: [], rockets: [], wanted: 0, spawnTimer: 0, subdue: 0, fireCool: 0, stun: 0,
  input: { left: false, right: false, fire: false },

  newGame() {
    const C = CONFIG;
    this.player = { x: C.START_X, facing: 1, moving: false, phase: 0 };
    this.plants = []; this.gulls = []; this.particles = []; this.texts = [];
    this.water = 5; this.poop = C.START_POOP; this.coopStore = 2; this.coopTimer = 0;
    this.gullTimer = rand(6, 10); this.eaten = 0; this.tool = 'seed'; this.selected = 0;
    this.weapons = []; this.weapon = null; this.hats = ['straw']; this.hat = 'straw'; this.bigPoop = 0; this.bigPoops = [];
    this.police = []; this.bullets = []; this.rockets = []; this.wanted = 0; this.subdue = 0; this.stun = 0;
    this.spawnLife();
  },

  spawnLife() {
    const C = CONFIG;
    this.npcs = VILLAGERS.map((v, i) => ({
      look: v, name: v.name,
      x: C.VILLAGE_START + 80 + i * ((C.WORLD_WIDTH - C.VILLAGE_START - 160) / VILLAGERS.length),
      target: 0, speed: rand(35, 55), idle: rand(0, 4), facing: 1, phase: rand(0, 6), moving: false,
      bubble: null, talkCool: 0,
    }));
    this.chickens = [0, 1, 2].map(i => ({ x: C.COOP_X - 80 + i * 60, target: 0, idle: rand(0, 2), facing: 1, peck: 0 }));
    const cols = ['#ff8fab', '#ffd670', '#8fd3ff', '#c5a3ff', '#ffffff', '#9be58f'];
    this.butterflies = cols.map((c, i) => ({ col: c, x: 800 + i * 520, y: 230, vx: rand(-20, 20), vy: 0, flap: rand(0, 6) }));
  },

  /* ---------- where is the pony? ---------- */
  zone(x) {
    const C = CONFIG;
    if (Math.abs(x - C.WELL_X) < 60) return 'well';
    if (Math.abs(x - C.COOP_X) < 80) return 'coop';
    if (Math.abs(x - SHOP_HATS_X) < 45) return 'hatshop';
    if (Math.abs(x - SHOP_LEGAL_X) < 45) return 'legalshop';
    if (x >= C.VILLAGE_START - 40) return 'village';
    return 'garden';
  },
  targetX() { return this.player.x + this.player.facing * 26; },
  canPlantAt(x) {
    const C = CONFIG;
    if (x < 30 || x >= C.VILLAGE_START - 40) return false;
    if (Math.abs(x - C.WELL_X) < 50) return false;
    if (x > C.COOP_X - 55 && x < C.COOP_X + 75) return false;
    return true;
  },

  /* What the big round button does right now: [icon, label, function name]. */
  currentAction() {
    const z = this.zone(this.player.x);
    if (this.weapon) return ['🔥', 'FIRE!', 'actNothing'];
    if (z === 'hatshop') return ['🎩', 'Hat shop', 'actHatShop'];
    if (z === 'legalshop') return ['🕶️', 'Enter shop', 'actLegalShop'];
    if (z === 'well') return ['🪣', this.water >= CONFIG.WATER_MAX ? 'Can is full' : 'Fill water', 'actFill'];
    if (z === 'coop') return ['🐔', this.coopStore ? `Collect poop (${this.coopStore})` : 'Coop (empty)', 'actCollect'];
    if (this.tool === 'water') return ['💧', 'Water', 'actWater'];
    if (this.tool === 'poop') return ['💩', 'Fertilize', 'actPoop'];
    if (this.tool === 'hoe') return ['⛏', 'Dig up', 'actHoe'];
    if (this.tool === 'bigpoop') return ['🌟', 'Big poop!', 'actBigPoop'];
    return ['🌱', 'Plant', 'actPlant'];
  },
  doAction() { const a = this.currentAction(); this[a[2]](); },
  actNothing() {},
  actHatShop() { UI.openShop('hats'); },
  actLegalShop() { UI.openShop('legal'); },

  /* ---------- shops ---------- */
  pay(cost) {
    if (this.poop < cost) { UI.toast(`You need ${cost} 💩 (you have ${this.poop})`); Sfx.nope(); return false; }
    this.poop -= cost; Sfx.buy(); return true;
  },
  buyWeapon(id) {
    if (this.weapons.includes(id)) return;
    if (!this.pay(CONFIG[WEAPONS[id].priceKey])) return;
    this.weapons.push(id);
    UI.toast(`You got the ${WEAPONS[id].name}! Wield it with the button above FIRE.`);
  },
  buyHat(id) {
    if (this.hats.includes(id)) { this.hat = id; Sfx.click(); return; }
    if (!this.pay(HAT_BY_ID[id].price)) return;
    this.hats.push(id); this.hat = id;
  },
  // ✋ -> weapon 1 -> weapon 2 -> ✋
  cycleWeapon() {
    const list = [null, ...this.weapons];
    const i = list.indexOf(this.weapon);
    this.setWeapon(list[(i + 1) % list.length]);
  },
  setWeapon(w) {
    this.weapon = w; this.input.fire = false;
    if (!w) {
      // police stop, then slowly go away
      for (const c of this.police) if (c.state === 'chase') { c.state = 'stop'; c.timer = rand(1.5, 3); }
      this.wanted = 0;
    } else {
      for (const c of this.police) if (c.state === 'stop' || c.state === 'leave') c.state = 'chase';
      Sfx.click();
    }
  },

  /* ---------- actions ---------- */
  actPlant() {
    const x = this.targetX();
    if (!this.canPlantAt(x)) {
      UI.toast(this.zone(this.player.x) === 'village' ? 'Plant in your garden, not in the village 🏡' : "You can't plant right here");
      Sfx.nope(); return false;
    }
    if (this.plants.length >= CONFIG.MAX_PLANTS) { UI.toast('The garden is full! Dig some plants up with the hoe.'); Sfx.nope(); return false; }
    const s = SPECIES[this.selected];
    this.plants.push({ sp: s.id, x: x + rand(-6, 6), z: rand(2, 18), g: 0, wet: 0, fert: 0, sway: rand(0, 6),
      snap: null, chew: 0, cool: 0, dance: 0 });
    if (!this.toldPoop) { this.toldPoop = true; UI.toast('Plants only grow with 💩! Water makes them grow faster.'); }
    for (let i = 0; i < 8; i++) this.particle(x, GROUND_Y + 10, rand(-40, 40), rand(-80, -30), 0.6, '#b98a64', 2.5, 'dirt');
    Sfx.plant();
    return true;
  },

  plantsNear(x, reach) { return this.plants.filter(p => Math.abs(p.x - x) < reach); },

  actWater() {
    if (this.water <= 0) { UI.toast('Your watering can is empty. Fill it at the well ⬅'); Sfx.nope(); return; }
    const x = this.targetX();
    const near = this.plantsNear(x, CONFIG.REACH * 1.5);
    this.water--;
    near.forEach(p => { p.wet = CONFIG.WET_TIME_S; });
    for (let i = 0; i < 22; i++) this.particle(x + rand(-30, 30), rand(250, 275), rand(-10, 10), rand(40, 120), 0.7, '#7cc8ff', 2.2, 'drop');
    if (!near.length) UI.toast('Splash! No plants here though');
    Sfx.water();
  },

  actPoop() {
    if (this.poop <= 0) { UI.toast('No poop! Visit the chicken coop ⬅'); Sfx.nope(); return; }
    const x = this.targetX();
    const near = this.plantsNear(x, CONFIG.REACH * 1.5);
    if (!near.length) { UI.toast('Stand next to plants to fertilize them'); Sfx.nope(); return; }
    this.poop--;
    near.forEach(p => { p.fert = CONFIG.FERT_TIME_S; });
    for (let i = 0; i < 10; i++) this.particle(x + rand(-20, 20), GROUND_Y + rand(2, 14), rand(-15, 15), rand(-60, -20), 0.9, '#ffe066', 2, 'sparkle');
    this.text(x, GROUND_Y - 20, 'Yum!', '#9b6b4b');
    Sfx.poop();
  },

  actHoe() {
    const x = this.targetX();
    const near = this.plants.map((p, i) => [p, i]).filter(([p]) => Math.abs(p.x - x) < CONFIG.REACH);
    if (!near.length) { UI.toast('Nothing to dig up here'); Sfx.nope(); return; }
    const [p, i] = near[near.length - 1]; // the one in front (planted last)
    this.plants.splice(i, 1);
    const s = SPECIES[p.sp];
    for (let k = 0; k < 14; k++) this.particle(p.x, GROUND_Y + 10, rand(-60, 60), rand(-120, -40), 0.8, k % 2 ? '#b98a64' : s.c1 === '#ffffff' ? '#e8e8e8' : s.c1, 3, 'dirt');
    Sfx.hoe();
  },

  actBigPoop() {
    if (this.bigPoop <= 0) { UI.toast('No big poop. (Knocked-out police ponies leave some...)'); Sfx.nope(); return; }
    const x = this.targetX();
    const near = this.plantsNear(x, CONFIG.REACH * 2.5);
    if (!near.length) { UI.toast('Stand next to plants to use big poop'); Sfx.nope(); return; }
    this.bigPoop--;
    near.forEach(p => { p.dance = CONFIG.DANCE_TIME_S; p.fert = Math.max(p.fert, CONFIG.FERT_TIME_S * 2); p.g += CONFIG.BIG_POOP_GROW; });
    for (let i = 0; i < 26; i++) this.particle(x + rand(-50, 50), GROUND_Y - rand(0, 80), rand(-40, 40), rand(-80, -20), 1.4, RAINBOW[i % RAINBOW.length], 2.6, 'sparkle');
    this.text(x, GROUND_Y - 40, 'DANCE PARTY! 🎉', '#c026d3', true);
    Sfx.party();
  },

  actFill() {
    if (this.water >= CONFIG.WATER_MAX) { UI.toast('Your watering can is already full'); return; }
    this.water = CONFIG.WATER_MAX;
    for (let i = 0; i < 16; i++) this.particle(CONFIG.WELL_X + rand(-20, 20), GROUND_Y - 14, rand(-30, 30), rand(-90, -40), 0.7, '#7cc8ff', 2.2, 'drop');
    UI.toast('Watering can filled 💧');
    Sfx.fill();
  },

  actCollect() {
    if (!this.coopStore) { UI.toast('The chickens are still working on it 🐔'); Sfx.nope(); return; }
    const take = Math.min(this.coopStore, CONFIG.POOP_MAX - this.poop);
    if (take <= 0) { UI.toast('You cannot carry any more poop!'); Sfx.nope(); return; }
    this.poop += take; this.coopStore -= take;
    this.text(CONFIG.COOP_X + 60, GROUND_Y - 10, `+${take} 💩`, '#9b6b4b');
    Sfx.collect();
  },

  /* ---------- effects ---------- */
  particle(x, y, vx, vy, life, color, size, type) {
    if (this.particles.length > 300) return;
    this.particles.push({ x, y, vx, vy, life, max: life, color, size, type, rot: rand(0, 6) });
  },
  text(x, y, text, color = '#ff5d8f', big = false) { this.texts.push({ x, y, text, color, life: big ? 1.8 : 1.2, max: big ? 1.8 : 1.2, big }); },

  /* ---------- the main update, called every frame ---------- */
  update(dt) {
    const C = CONFIG;
    this.t += dt;
    const P = this.player;

    // move the pony
    if (this.stun > 0) this.stun -= dt;
    const dir = this.stun > 0 ? 0 : (this.input.right ? 1 : 0) - (this.input.left ? 1 : 0);
    P.moving = dir !== 0;
    if (dir) { P.facing = dir; P.x = Math.max(40, Math.min(C.WORLD_WIDTH - 40, P.x + dir * C.PONY_SPEED * dt)); P.phase += dt * 11; }

    // grow plants
    for (const p of this.plants) {
      const s = SPECIES[p.sp];
      if (p.fert > 0) {
        const was = p.g;
        const rate = (1 / C.GROW_TIME_S[s.size]) * (p.wet > 0 ? 1 : C.DRY_GROWTH) * (p.dance > 0 ? C.DANCE_GROWTH : 1);
        p.g += rate * dt;
        if (was < 1 && p.g >= 1) {
          for (let i = 0; i < 8; i++) this.particle(p.x + rand(-s.w / 2, s.w / 2), GROUND_Y - s.h * rand(0.3, 1), rand(-20, 20), rand(-40, -10), 1, '#fff6a8', 2.5, 'sparkle');
          if (Math.abs(p.x - P.x) < 300) Sfx.grown();
        }
      }
      if (p.wet > 0) p.wet -= dt;
      if (p.fert > 0) p.fert -= dt;
      if (p.cool > 0) p.cool -= dt;
      if (p.chew > 0) p.chew -= dt;
      if (p.dance > 0) p.dance -= dt;
      if (p.fert > 0 && Math.random() < dt * 1.5) this.particle(p.x + rand(-8, 8), GROUND_Y + p.z - 4, 0, -25, 0.8, '#ffe066', 1.6, 'sparkle');
      if (p.snap) this.updateSnap(p, dt);
    }

    // the coop makes poop
    if (this.coopStore < C.COOP_STORE_MAX) {
      this.coopTimer += dt;
      if (this.coopTimer >= C.COOP_POOP_EVERY_S) { this.coopTimer = 0; this.coopStore++; }
    }

    this.updateGulls(dt);
    this.updateWeapons(dt);
    this.updatePolice(dt);
    // big poops on the path: walk over them to pick them up
    for (const b of this.bigPoops) {
      if (Math.abs(b.x - P.x) < 22) {
        b.taken = true; this.bigPoop++;
        this.text(b.x, PATH_Y - 40, '+1 BIG 💩', '#9b6b4b'); Sfx.collect();
      }
    }
    this.bigPoops = this.bigPoops.filter(b => !b.taken);
    const chasing = this.police.some(c => c.state === 'chase');
    if (chasing && !Music.playing) Music.start();
    if (!chasing && Music.playing) Music.stop();
    this.updateNpcs(dt);
    this.updateChickens(dt);
    this.updateButterflies(dt);

    for (const q of this.particles) {
      q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.rot += dt * 3;
      if (q.type === 'dirt' || q.type === 'drop') q.vy += 300 * dt;
      if (q.type === 'feather') { q.vy = Math.min(q.vy + 40 * dt, 35); q.vx *= 0.98; q.x += Math.sin(q.life * 6) * 0.6; }
    }
    this.particles = this.particles.filter(q => q.life > 0);
    for (const tx of this.texts) { tx.life -= dt; tx.y -= 22 * dt; }
    this.texts = this.texts.filter(tx => tx.life > 0);

    // zone change messages
    const z = this.zone(P.x);
    if (z !== this.lastZone) {
      if (this.lastZone && z === 'village') UI.toast(`Welcome to ${C.VILLAGE_NAME}! 🏡`);
      this.lastZone = z;
    }

    this.saveTimer += dt;
    if (this.saveTimer > C.AUTOSAVE_S) { this.saveTimer = 0; this.save(); }
  },

  /* ---------- seagulls and the plants that eat them ---------- */
  updateGulls(dt) {
    const C = CONFIG;
    this.gullTimer -= dt;
    if (this.gullTimer <= 0) {
      this.gullTimer = rand(C.GULL_EVERY_MIN_S, C.GULL_EVERY_MAX_S);
      const dir = Math.random() < 0.5 ? 1 : -1;
      const camX = Render.camX, vw = Render.viewW;
      const x = dir > 0 ? camX - 80 : camX + vw + 80;
      this.gulls.push({ x, y0: rand(90, 200), y: 0, dir, flap: 0, wave: rand(0, 6), rolled: new Set(), caught: false, scared: 0 });
      Sfx.gull();
    }
    for (const g of this.gulls) {
      if (g.caught) continue;
      g.x += g.dir * C.GULL_SPEED * dt;
      g.flap += dt * 9; g.wave += dt;
      g.y = g.y0 + Math.sin(g.wave * 1.3) * 18;
      if (g.scared > 0) g.scared -= dt;
      // hungry plants look up and maybe snap
      for (const p of this.plants) {
        const s = SPECIES[p.sp];
        if (!s.hungry || p.g < C.SNAP_MIN_GROWTH || p.snap || p.cool > 0) continue;
        if (Math.abs(g.x - p.x) < 18 && !g.rolled.has(p)) {
          g.rolled.add(p);
          if (Math.random() < C.SNAP_CHANCE) {
            const by = GROUND_Y + p.z;
            p.snap = { t: 0, gull: g, tx: g.x - p.x, ty: g.y - by, done: false };
            g.caught = true; g.scared = 1;
            break;
          }
        }
      }
    }
    this.gulls = this.gulls.filter(g => g.caught || (g.x > -200 && g.x < C.WORLD_WIDTH + 200 && Math.abs(g.x - Render.camX - Render.viewW / 2) < Render.viewW + 600));
  },

  // where a hungry plant's head rests (relative to its root)
  headRest(p) {
    const s = SPECIES[p.sp], k = this.growScale(p.g);
    let hx = Math.sin(this.t * 1.2 + p.sway) * 4 * k, hy = -s.h * k;
    // lean towards a nearby gull
    for (const g of this.gulls) {
      if (g.caught) continue;
      const dx = g.x - p.x;
      if (Math.abs(dx) < 140) { hx += Math.max(-1, Math.min(1, dx / 140)) * 12 * k; hy -= 6 * k; }
    }
    return [hx, hy];
  },
  growScale(g) { return g >= 1 ? g : 0.12 + 0.88 * (1 - Math.pow(1 - g, 2)); },

  updateSnap(p, dt) {
    const S = p.snap;
    S.t += dt;
    if (!S.done && S.t >= 0.22) {
      S.done = true;
      const by = GROUND_Y + p.z;
      const gx = p.x + S.tx, gy = by + S.ty;
      this.gulls = this.gulls.filter(g => g !== S.gull);
      for (let i = 0; i < 12; i++) this.particle(gx, gy, rand(-70, 70), rand(-80, 10), rand(1.5, 2.6), i % 3 ? '#ffffff' : '#c9d2db', 3, 'feather');
      this.text(gx, gy - 10, 'CHOMP!', '#ff3d7f', true);
      this.eaten++;
      p.chew = 2.6; p.g = Math.min(1, p.g + 0.05);
      Sfx.chomp();
      for (const n of this.npcs) if (Math.abs(n.x - gx) < 260) { n.bubble = { text: pickOne(EEK_LINES), t: 2.5 }; n.talkCool = 6; }
    }
    if (S.t > 0.95) { p.snap = null; p.cool = 4; }
  },

  /* ---------- villagers ---------- */
  updateNpcs(dt) {
    const C = CONFIG, P = this.player;
    for (const n of this.npcs) {
      if (n.bubble) { n.bubble.t -= dt; if (n.bubble.t <= 0) n.bubble = null; }
      if (n.talkCool > 0) n.talkCool -= dt;
      if (n.idle > 0) {
        n.idle -= dt; n.moving = false;
        if (n.idle <= 0) {
          n.target = Math.random() < C.NPC_VISIT_CHANCE
            ? rand(C.COOP_X + 200, C.VILLAGE_START - 100)
            : rand(C.VILLAGE_START + 40, C.WORLD_WIDTH - 60);
        }
      } else {
        const d = n.target - n.x;
        if (Math.abs(d) < 4) { n.idle = rand(2, 7); n.moving = false; if (n.x < C.VILLAGE_START && Math.random() < 0.6) { n.bubble = { text: pickOne(GARDEN_LINES), t: 2.5 }; } }
        else { n.facing = Math.sign(d); n.x += n.facing * n.speed * dt; n.phase += dt * 8; n.moving = true; }
      }
      // say hello when you come close
      if (Math.abs(n.x - P.x) < 70 && n.talkCool <= 0 && this.t - (this.lastChat || -9) > 2.5) {
        this.lastChat = this.t;
        n.bubble = { text: pickOne(GREETINGS).replace('{name}', C.PLAYER_NAME), t: 2.8 };
        n.talkCool = rand(10, 18);
        if (!n.moving) n.facing = Math.sign(P.x - n.x) || 1;
        Sfx.chat();
      }
    }
  },

  updateChickens(dt) {
    const C = CONFIG;
    for (const c of this.chickens) {
      if (c.peck > 0) c.peck -= dt;
      if (c.idle > 0) {
        c.idle -= dt;
        if (Math.random() < dt * 0.8) c.peck = 0.3;
        if (c.idle <= 0) c.target = rand(C.COOP_X - 100, C.COOP_X + 120);
      } else {
        const d = c.target - c.x;
        if (Math.abs(d) < 3) c.idle = rand(1, 4);
        else { c.facing = Math.sign(d); c.x += c.facing * 30 * dt; }
      }
    }
  },

  updateButterflies(dt) {
    const C = CONFIG;
    for (const b of this.butterflies) {
      b.flap += dt * 14;
      b.vx += rand(-60, 60) * dt; b.vy += rand(-60, 60) * dt;
      b.vx = Math.max(-35, Math.min(35, b.vx)); b.vy = Math.max(-25, Math.min(25, b.vy));
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.y < 180) b.vy += 30 * dt; if (b.y > 290) b.vy -= 40 * dt;
      if (b.x < C.COOP_X + 100) b.vx += 20 * dt; if (b.x > C.WORLD_WIDTH - 100) b.vx -= 20 * dt;
    }
  },

  /* ---------- weapons ---------- */
  updateWeapons(dt) {
    const C = CONFIG, P = this.player, f = P.facing;
    if (this.fireCool > 0) this.fireCool -= dt;
    if (this.weapon && this.input.fire && this.fireCool <= 0 && this.stun <= 0) {
      if (this.weapon === 'minigun') {
        this.fireCool = C.MINIGUN_FIRE_S;
        this.bullets.push({ x: P.x + f * 38, y: PATH_Y - 22 + rand(-2.5, 2.5), vx: f * 760, life: 0.75 });
        Sfx.shoot();
        if (Math.random() < 0.5) this.particle(P.x + f * 14, PATH_Y - 20, -f * rand(20, 60), rand(-90, -50), 0.6, '#d4a017', 1.4, 'dirt');
      } else {
        this.fireCool = C.ROCKET_FIRE_S;
        this.rockets.push({ x: P.x + f * 34, y: PATH_Y - 42, vx: f * 120, dir: f, life: 2.2 });
        Render.shake = Math.max(Render.shake, 0.15);
        Sfx.rocket();
      }
      if (Math.random() < 0.08) this.panicNear(P.x, 400);
    }
    for (const b of this.bullets) {
      b.x += b.vx * dt; b.life -= dt;
      for (const c of this.police) {
        if (c.state === 'down' || Math.abs(c.x - b.x) > 14) continue;
        this.hurt(c, 1, Math.sign(b.vx)); b.life = 0;
        this.particle(b.x, b.y, -Math.sign(b.vx) * rand(30, 80), rand(-60, 0), 0.25, '#fff3a8', 2, 'sparkle');
        break;
      }
    }
    this.bullets = this.bullets.filter(b => b.life > 0);
    for (const r of this.rockets) {
      r.vx += r.dir * 900 * dt; r.vx = Math.max(-560, Math.min(560, r.vx));
      r.x += r.vx * dt; r.life -= dt;
      if (Math.random() < 0.7) this.particle(r.x - r.dir * 12, r.y + rand(-2, 2), -r.dir * 20, rand(-15, 5), 0.6, '#d1d5db', 3, 'smoke');
      const hit = this.police.some(c => c.state !== 'down' && Math.abs(c.x - r.x) < 16);
      if (hit || r.life <= 0) { this.explode(r.x, r.y + 12); r.life = 0; }
    }
    this.rockets = this.rockets.filter(r => r.life > 0);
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
    for (const c of this.police) if (c.state !== 'down' && Math.abs(c.x - x) < C.ROCKET_BLAST) this.hurt(c, 10, Math.sign(c.x - x) || 1);
    this.panicNear(x, 500);
  },

  panicNear(x, range) {
    for (const n of this.npcs) if (Math.abs(n.x - x) < range && n.talkCool <= 2) { n.bubble = { text: pickOne(PANIC_LINES), t: 2 }; n.talkCool = 5; }
  },

  hurt(c, dmg, dir) {
    c.hp -= dmg; c.flash = 0.12; c.x += dir * (dmg > 1 ? 30 : 3);
    Sfx.hit();
    if (c.hp <= 0) {
      c.state = 'down'; c.timer = CONFIG.BODY_TIME_S; c.bubble = null; c.fall = 0;
      this.text(c.x, PATH_Y - 50, pickOne(['Oof!', 'Ouchie!', 'Bonk!', 'Not my hat!']), '#475569');
      Sfx.bonk();
    }
  },

  /* ---------- police & SWAT ---------- */
  spawnCop() {
    const C = CONFIG, P = this.player;
    const left = this.police.filter(c => c.side < 0).length <= this.police.filter(c => c.side > 0).length;
    const side = left ? -1 : 1;
    let x = side < 0 ? Render.camX - 50 : Render.camX + Render.viewW + 50;
    const swat = this.wanted > C.SWAT_AFTER_S && Math.random() < Math.min(0.75, 0.3 + (this.wanted - C.SWAT_AFTER_S) / 40);
    this.police.push({
      x, side, swat, state: 'chase', hp: swat ? C.SWAT_HP : C.POLICE_HP,
      speed: (swat ? C.SWAT_SPEED : C.POLICE_SPEED) * rand(0.9, 1.1), facing: -side, phase: rand(0, 6),
      timer: 0, flash: 0, bubble: null, talkCool: rand(0.5, 3), moving: true,
    });
    if (!this.sirenDone) { this.sirenDone = true; Sfx.siren(); UI.toast('🚨 The police are coming!'); }
  },

  updatePolice(dt) {
    const C = CONFIG, P = this.player;
    if (this.weapon) {
      this.wanted += dt;
      this.spawnTimer -= dt;
      const chasing = this.police.filter(c => c.state === 'chase').length;
      if (this.spawnTimer <= 0 && chasing < C.POLICE_MAX) {
        this.spawnCop();
        this.spawnTimer = Math.max(1.1, C.POLICE_EVERY_S - this.wanted * 0.05);
      }
    } else { this.spawnTimer = 1.2; this.sirenDone = false; }

    let touching = 0;
    for (const c of this.police) {
      if (c.flash > 0) c.flash -= dt;
      if (c.bubble) { c.bubble.t -= dt; if (c.bubble.t <= 0) c.bubble = null; }
      c.talkCool -= dt;
      if (c.state === 'chase') {
        const d = P.x - c.x;
        c.facing = Math.sign(d) || 1;
        if (Math.abs(d) > 20) { c.x += c.facing * c.speed * dt; c.phase += dt * 12; c.moving = true; }
        else { c.moving = false; touching += c.swat ? 1.4 : 1; }
        if (c.talkCool <= 0 && Math.abs(d) < 350) { c.bubble = { text: pickOne(COP_LINES), t: 1.8 }; c.talkCool = rand(4, 8); }
      } else if (c.state === 'stop') {
        c.moving = false; c.timer -= dt;
        if (c.timer <= 0) {
          c.state = 'leave'; c.facing = c.x < P.x ? -1 : 1;
          if (Math.random() < 0.5) c.bubble = { text: pickOne(COP_LEAVE_LINES), t: 2.2 };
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

  /* ---------- saving your garden in the browser ---------- */
  save() {
    try {
      const data = {
        v: 1, x: this.player.x, facing: this.player.facing, water: this.water, poop: this.poop,
        coopStore: this.coopStore, eaten: this.eaten, tool: this.tool, selected: this.selected,
        weapons: this.weapons, hats: this.hats, hat: this.hat, bigPoop: this.bigPoop, bigPoops: this.bigPoops.map(b => Math.round(b.x)),
        toldPoop: !!this.toldPoop,
        plants: this.plants.map(p => [p.sp, Math.round(p.x * 10) / 10, Math.round(p.z * 10) / 10, Math.round(p.g * 1000) / 1000,
          Math.max(0, Math.round(p.wet)), Math.max(0, Math.round(p.fert)), Math.round(p.sway * 100) / 100, Math.max(0, Math.round(p.dance))]),
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch (e) { /* private browsing etc: just don't save */ }
  },
  hasSave() { try { return !!localStorage.getItem(SAVE_KEY); } catch (e) { return false; } },
  load() {
    try {
      const d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
      if (!d || d.v !== 1) return false;
      this.newGame();
      this.player.x = d.x; this.player.facing = d.facing || 1;
      this.water = d.water; this.poop = d.poop; this.coopStore = d.coopStore; this.eaten = d.eaten || 0;
      this.tool = d.tool || 'seed'; this.selected = Math.min(SPECIES.length - 1, d.selected || 0);
      this.plants = (d.plants || []).filter(a => SPECIES[a[0]]).map(a => ({ sp: a[0], x: a[1], z: a[2], g: a[3], wet: a[4], fert: a[5], sway: a[6] || 0, snap: null, chew: 0, cool: 0, dance: a[7] || 0 }));
      this.weapons = (d.weapons || []).filter(w => WEAPONS[w]);
      this.hats = (d.hats || ['straw']).filter(h => HAT_BY_ID[h]); if (!this.hats.includes('straw')) this.hats.unshift('straw');
      this.hat = this.hats.includes(d.hat) ? d.hat : 'straw';
      this.bigPoop = d.bigPoop || 0; this.bigPoops = (d.bigPoops || []).map(x => ({ x }));
      this.toldPoop = !!d.toldPoop;
      if (this.tool === 'bigpoop' && !this.bigPoop) this.tool = 'seed';
      return true;
    } catch (e) { return false; }
  },
  wipeSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} },
};
