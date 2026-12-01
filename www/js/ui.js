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

    // the big action button: tap, or hold to repeat (handy for planting lots)
    const act = $('btn-action');
    let rep = null;
    const stop = () => { clearTimeout(rep); clearInterval(rep); rep = null; act.classList.remove('down'); };
    act.addEventListener('pointerdown', e => {
      e.preventDefault(); act.classList.add('down');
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
      if ((k === ' ' || k === 'enter') && !e.repeat) { e.preventDefault(); Game.doAction(); this.refresh(); }
      if (k === '1') Game.tool = 'seed'; if (k === '2') Game.tool = 'water'; if (k === '3') Game.tool = 'poop'; if (k === '4') Game.tool = 'hoe';
      if (k === 'e') this.openSeeds();
      if (k === 'escape') Main.pause();
      this.refresh();
    });
    window.addEventListener('keyup', e => {
      const k = e.key.toLowerCase();
      if (k === 'arrowleft' || k === 'a') Game.input.left = false;
      if (k === 'arrowright' || k === 'd') Game.input.right = false;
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
    document.querySelectorAll('.tool').forEach(b => b.classList.toggle('on', b.dataset.tool === G.tool));
    const s = SPECIES[G.selected];
    if (this.lastSeed !== s.id) { this.lastSeed = s.id; drawThumb($('seed-thumb'), s); set('seed-name', s.name); }
    const [icon, label] = G.currentAction();
    const key = icon + label;
    if (key !== this.lastAction) { this.lastAction = key; set('action-icon', icon); set('action-label', label); }
    const z = G.zone(G.player.x);
    set('where', { well: '🪣 The well', coop: '🐔 Chicken coop', village: `🏡 ${CONFIG.VILLAGE_NAME}`, garden: '🌷 Your garden' }[z]);
  },
};
