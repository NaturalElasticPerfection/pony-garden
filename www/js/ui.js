/* =====================================================================
   BUTTONS, SEED MENU & MESSAGES  (ui.js)
   ===================================================================== */

function $(id) { return document.getElementById(id); }

const UI = {
  filter: 'all', thumbsMade: false, toastTimer: 0, lastAction: '',

  init() {
    // hold-to-walk buttons
    const hold = (el, key) => {
      const on = e => { e.preventDefault(); Game.input[key] = true; el.classList.add('down'); };
      const off = e => { Game.input[key] = false; el.classList.remove('down'); };
      el.addEventListener('pointerdown', on);
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => el.addEventListener(n, off));
      el.addEventListener('contextmenu', e => e.preventDefault());
    };
    hold($('btn-left'), 'left'); hold($('btn-right'), 'right');
    const jb = $('btn-jump');
    jb.addEventListener('pointerdown', e => { e.preventDefault(); jb.classList.add('down'); Game.jump(); Game.input.up = true; });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => jb.addEventListener(n, () => { Game.input.up = false; jb.classList.remove('down'); }));
    jb.addEventListener('contextmenu', e => e.preventDefault());

    // the big action button: tap, or hold to repeat (handy for planting lots)
    const act = $('btn-action');
    let rep = null;
    const stop = () => { clearTimeout(rep); clearInterval(rep); rep = null; act.classList.remove('down'); Game.input.fire = false; };
    act.addEventListener('pointerdown', e => {
      e.preventDefault(); act.classList.add('down');
      if (Game.weapon) { Game.input.fire = true; return; }
      Game.doAction(); this.refresh();
      rep = setTimeout(() => { rep = setInterval(() => { Game.doAction(); this.refresh(); }, 260); }, 450);
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => act.addEventListener(n, stop));
    act.addEventListener('contextmenu', e => e.preventDefault());

    // tools
    document.querySelectorAll('.tool').forEach(b => b.addEventListener('click', () => {
      const tool = b.dataset.tool;
      Sfx.click();
      if (tool === 'seed' && Game.tool === 'seed') this.openSeeds();
      else Game.tool = tool;
      this.refresh();
    }));
    $('btn-seeds').onclick = () => { Sfx.click(); this.openSeeds(); };
    $('btn-weapon').onclick = () => { Game.cycleWeapon(); this.refresh(); };
    $('btn-shop-close').onclick = () => { Sfx.click(); this.closeShop(); };

    // seed menu
    const tabs = $('seed-tabs');
    CATEGORIES.forEach(c => {
      const b = document.createElement('button');
      b.className = 'tab' + (c.id === this.filter ? ' on' : '');
      b.textContent = `${c.icon} ${c.label}`; b.dataset.cat = c.id;
      b.onclick = () => { Sfx.click(); this.filter = c.id; this.applyFilter(); };
      tabs.appendChild(b);
    });
    const grid = $('seed-grid');
    SPECIES.forEach(s => {
      const card = document.createElement('button');
      card.className = 'seed-card'; card.dataset.cat = s.cat; card.dataset.id = s.id;
      card.innerHTML = `<canvas width="120" height="120"></canvas><span class="sname">${s.name}</span><span class="ssize ${s.size}">${SIZE_LABEL[s.size]}${s.hungry ? ' · eats gulls!' : ''}</span>`;
      card.onclick = () => { Sfx.plant(); Game.selected = s.id; Game.tool = 'seed'; this.closeSeeds(); this.refresh(); };
      grid.appendChild(card);
    });
    $('btn-seeds-close').onclick = () => { Sfx.click(); this.closeSeeds(); };

    // keyboard (for computers)
    window.addEventListener('keydown', e => {
      if (Main.screen !== 'play') return;
      const k = e.key.toLowerCase();
      if (k === 'arrowleft' || k === 'a') Game.input.left = true;
      if (k === 'arrowright' || k === 'd') Game.input.right = true;
      if ((k === 'arrowup' || k === 'w') && !e.repeat) { Game.jump(); Game.input.up = true; }
      if (k === ' ' || k === 'enter') {
        e.preventDefault();
        if (Game.weapon) Game.input.fire = true;
        else if (!e.repeat) { Game.doAction(); this.refresh(); }
      }
      if (k === 'q' && Game.weapons.length) Game.cycleWeapon();
      if (k === '5' && Game.bigPoop) Game.tool = 'bigpoop';
      if (k === '1') Game.tool = 'seed'; if (k === '2') Game.tool = 'water'; if (k === '3') Game.tool = 'poop'; if (k === '4') Game.tool = 'hoe';
      if (k === 'e') this.openSeeds();
      if (k === 'escape') Main.pause();
      this.refresh();
    });
    window.addEventListener('keyup', e => {
      const k = e.key.toLowerCase();
      if (k === 'arrowleft' || k === 'a') Game.input.left = false;
 if (k === 'arrowright' || k === 'd') Game.input.right = false;
      if (k === 'arrowup' || k === 'w') Game.input.up = false;
      if (k === ' ' || k === 'enter') Game.input.fire = false;
    });
  },

  openSeeds() {
    if (!this.thumbsMade) {
      document.querySelectorAll('.seed-card').forEach(c => drawThumb(c.querySelector('canvas'), SPECIES[+c.dataset.id]));
      this.thumbsMade = true;
    }
    document.querySelectorAll('.seed-card').forEach(c => c.classList.toggle('sel', +c.dataset.id === Game.selected));
    this.applyFilter();
    Game.input.left = Game.input.right = false;
    $('screen-seeds').classList.add('active');
    Main.seedsOpen = true;
  },
  closeSeeds() { $('screen-seeds').classList.remove('active'); Main.seedsOpen = false; },
  applyFilter() {
    document.querySelectorAll('#seed-tabs .tab').forEach(b => b.classList.toggle('on', b.dataset.cat === this.filter));
    let n = 0;
    document.querySelectorAll('.seed-card').forEach(c => {
      const show = this.filter === 'all' || c.dataset.cat === this.filter;
      c.style.display = show ? '' : 'none'; if (show) n++;
    });
    $('seed-count').textContent = `${n} seeds`;
  },

  /* ---------- shops ---------- */
  openShop(kind) {
    this.shopKind = kind;
    Game.input.left = Game.input.right = Game.input.fire = false;
    $('shop-title').textContent = kind === 'hats' ? '🎩 Hats & More Hats' : '🕶️ Totally Legal Shop';
    $('shop-sub').textContent = kind === 'hats'
      ? 'Famous hats from movies and anime (well... hats that look a lot like them). Paid in chicken poop.'
      : '"Nothing to see here. Totally legal. We only take chicken poop." Careful: wielding these outside makes the police come.';
    $('screen-shop').classList.toggle('legal', kind === 'legal');
    this.renderShop();
    $('screen-shop').classList.add('active');
    Main.shopOpen = true;
  },
  closeShop() { $('screen-shop').classList.remove('active'); Main.shopOpen = false; this.refresh(); },
  renderShop() {
    const list = $('shop-list'); list.innerHTML = '';
    $('shop-poop').textContent = `You have 💩 ${Game.poop}`;
    const items = this.shopKind === 'hats'
      ? HATS.filter(h => h.shop !== false || Game.hats.includes(h.id)).map(h => ({ id: h.id, name: h.name, price: h.price, owned: Game.hats.includes(h.id), on: Game.hat === h.id,
          look: { hat: h.id }, act: () => Game.buyHat(h.id) }))
      : Object.values(WEAPONS).map(w => ({ id: w.id, name: w.name, price: CONFIG[w.priceKey], owned: Game.weapons.includes(w.id), on: Game.weapon === w.id,
          blurb: w.blurb, look: { weapon: w.id, loaded: true }, act: () => Game.buyWeapon(w.id) }))
        .concat([{ id: 'jetpack', name: 'Jetpack', price: CONFIG.PRICE_JETPACK, owned: Game.jetpack, on: false,
          blurb: 'Hold ⤒ to fly. Fly too high and the air force comes.', look: { jetpack: true, thrust: true }, act: () => Game.buyJetpack() }]);
    for (const it of items) {
      const card = document.createElement('div'); card.className = 'shop-card' + (it.on ? ' on' : '');
      const cv = document.createElement('canvas'); cv.width = 180; cv.height = 150; card.appendChild(cv);
      const nm = document.createElement('div'); nm.className = 'sname'; nm.textContent = it.name; card.appendChild(nm);
      if (it.blurb) { const bl = document.createElement('div'); bl.className = 'ssize'; bl.textContent = it.blurb; card.appendChild(bl); }
      const b = document.createElement('button'); b.className = 'buy';
      if (this.shopKind === 'hats') b.textContent = it.on ? 'Wearing ✓' : it.owned ? 'Wear' : `Buy · ${it.price} 💩`;
      else b.textContent = it.owned ? 'Owned ✓' : `Buy · ${it.price} 💩`;
      b.disabled = (this.shopKind === 'legal' && it.owned) || it.on;
      b.onclick = () => { it.act(); this.renderShop(); this.refresh(); };
      card.appendChild(b);
      list.appendChild(card);
      const c = cv.getContext('2d');
      if (this.shopKind === 'hats') { c.scale(2.6, 2.6); drawPony(c, 16, 98, PLAYER_LOOK, 1, 0, false, 0, 1, it.look); }
      else { c.scale(2.2, 2.2); drawPony(c, 30, 64, PLAYER_LOOK, 1, 0, false, 0, 1, { ...it.look, hat: Game.hat }); }
    }
  },

  toast(msg) {
    const el = $('toast');
    el.textContent = msg; el.classList.add('show');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  },

  /* Update numbers and button labels (called often, only touches what changed). */
  refresh() {
    const G = Game;
    const set = (id, txt) => { const el = $(id); if (el.textContent !== txt) el.textContent = txt; };
    set('res-water', `💧 ${G.water}/${CONFIG.WATER_MAX}`);
    set('res-poop', `💩 ${G.poop}`);
    set('res-gulls', `🐦 ${G.eaten}`);
    set('res-big', `🌟 ${G.bigPoop}`);
    $('res-big').classList.toggle('hidden', !G.bigPoop);
    $('tool-big').classList.toggle('hidden', !G.bigPoop && G.tool !== 'bigpoop');
    if (G.tool === 'bigpoop' && !G.bigPoop) G.tool = 'seed';
    const wb = $('btn-weapon');
    wb.classList.toggle('hidden', !G.weapons.length);
    set('btn-weapon', G.weapon ? WEAPONS[G.weapon].icon : '✋');
    wb.classList.toggle('armed', !!G.weapon);
    $('btn-action').classList.toggle('fire', !!G.weapon);
    document.querySelectorAll('.tool').forEach(b => b.classList.toggle('on', b.dataset.tool === G.tool));
    const s = SPECIES[G.selected];
    if (this.lastSeed !== s.id) { this.lastSeed = s.id; drawThumb($('seed-thumb'), s); set('seed-name', s.name); }
    const [icon, label] = G.currentAction();
    const key = icon + label;
    if (key !== this.lastAction) { this.lastAction = key; set('action-icon', icon); set('action-label', label); }
    const z = G.zone(G.player.x);
    set('where', { well: '🪣 The well', coop: '🐔 Chicken coop', village: `🏡 ${CONFIG.VILLAGE_NAME}`, garden: '🌷 Your garden', hatshop: '🎩 Hat shop', legalshop: '🕶️ Totally Legal Shop', market: '🍺 Kulmakauppa' }[z]);
  },
};
