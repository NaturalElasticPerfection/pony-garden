/* =====================================================================
   SCREENS & GAME LOOP  (main.js)
   ===================================================================== */

const Main = {
  screen: 'title', seedsOpen: false, shopOpen: false, last: 0, fps: 60,

  init() {
    // wire the start button first, so it always works even if something below fails
    $('btn-play').onclick = () => { try { Sfx.unlock(); Sfx.click(); } catch (e) {} this.play(); };
    Render.init($('game'));
    UI.init();
    if (!Game.load()) Game.newGame();
    Render.camX = Game.player.x - Render.viewW / 2;
    $('btn-play').textContent = Game.hasSave() ? 'Continue my garden' : 'Start gardening';
    $('btn-play').onclick = () => { Sfx.unlock(); Sfx.click(); this.play(); };
    $('btn-help').onclick = () => { Sfx.unlock(); Sfx.click(); this.show('help'); };
    $('btn-help-back').onclick = () => { Sfx.click(); this.show(this.helpFrom || 'title'); };
    $('btn-menu').onclick = () => { Sfx.click(); this.pause(); };
    $('btn-resume').onclick = () => { Sfx.click(); this.play(); };
    $('btn-pause-help').onclick = () => { Sfx.click(); this.helpFrom = 'pause'; this.show('help'); };
    $('btn-sound').onclick = () => { Sfx.on = !Sfx.on; if (!Sfx.on) Music.stop(); Sfx.click(); this.syncSound(); try { localStorage.setItem('ponygarden_sound', Sfx.on ? '1' : '0'); } catch (e) {} };
    $('btn-new').onclick = () => { Sfx.click(); this.show('confirm'); };
    $('btn-confirm-no').onclick = () => { Sfx.click(); this.show('pause'); };
    $('btn-confirm-yes').onclick = () => { Sfx.click(); Game.wipeSave(); Game.newGame(); Game.save(); Render.camX = 0; UI.refresh(); this.play(); };
    try { Sfx.on = localStorage.getItem('ponygarden_sound') !== '0'; } catch (e) {}
    this.syncSound();
    document.addEventListener('visibilitychange', () => { if (document.hidden) { Game.save(); if (this.screen === 'play') this.pause(); } });
    window.addEventListener('pagehide', () => Game.save());
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
    UI.refresh();
    requestAnimationFrame(ts => this.loop(ts));
  },

  syncSound() { $('btn-sound').textContent = Sfx.on ? '🔊 Sound: on' : '🔈 Sound: off'; },

  show(name) {
    document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === 'screen-' + name));
    this.screen = name;
    $('hud').classList.toggle('hidden', name !== 'play');
    if (name !== 'help') this.helpFrom = name === 'pause' ? 'pause' : 'title';
  },
  play() { this.show('play'); UI.refresh(); },
  pause() { Game.input.left = Game.input.right = Game.input.fire = false; Game.save(); UI.closeSeeds(); UI.closeShop(); Music.stop(); this.show('pause'); },

  loop(ts) {
    const dt = Math.min(0.05, (ts - this.last) / 1000 || 0);
    this.last = ts;
    if (dt > 0) this.fps += (1 / dt - this.fps) * 0.05;
    // the world keeps living behind the title screen; it only stops when paused or the seed menu is open
    requestAnimationFrame(t => this.loop(t));   // keep going even if one frame fails
    try {
      if (this.screen === 'title' || (this.screen === 'play' && !this.seedsOpen && !this.shopOpen)) Game.update(dt);
      Render.draw(Game);
      if (this.screen === 'play') UI.refresh();
    } catch (e) {
      if (!this.reported) { this.reported = true; setTimeout(() => { throw e; }); }   // shows the error box once
    }
  },
};

window.addEventListener('load', () => Main.init());
