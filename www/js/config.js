/* =====================================================================
   PONY GARDEN — GAME SETTINGS  (config.js)
   ---------------------------------------------------------------------
   This is the file to edit when you want to change how the game feels.
   Every value has a comment that says what it does.
   After you change something, save the file and reload the page.

   Units used in this file:
     px  = "world pixels". The screen is always 360 world pixels tall,
           so a pony is about 60 px long and a big tree about 200 px.
     s   = real seconds
   ===================================================================== */

const CONFIG = {

  /* ---------------- NAMES ---------------- */

  // Your pony's name. Shown when villagers greet you.
  PLAYER_NAME: 'Mussukka',

  // Name of the little village at the far right.
  VILLAGE_NAME: 'Clover Hollow',

  /* ---------------- THE MAP ---------------- */

  // How long the whole map is, from the far left to the far right.
  WORLD_WIDTH: 5600,

  // Where things stand on the map (distance from the left edge).
  WELL_X: 250,            // the water well
  COOP_X: 560,            // the chicken coop
  VILLAGE_START: 4300,    // where the village begins (no planting after this)
  START_X: 380,           // where your pony stands in a new game

  /* ---------------- YOUR PONY ---------------- */

  PONY_SPEED: 170,        // walking speed, px per second
  REACH: 38,              // how far (px) the tools reach left/right of the target spot

  /* ---------------- WATER & POOP ---------------- */

  WATER_MAX: 10,          // how many waterings fit in the watering can
  POOP_MAX: 40,           // how much chicken poop you can carry
  START_POOP: 5,          // poop you have in a new game
  COOP_STORE_MAX: 10,     // the coop holds at most this much poop waiting for you
  COOP_POOP_EVERY_S: 6,   // the chickens make one poop every this many seconds

  WET_TIME_S: 60,         // a watered plant stays wet this long
  FERT_TIME_S: 90,        // poop keeps helping a plant this long

  /* ---------------- GROWING ----------------
     Plants ONLY grow while poop is helping them. There is no size limit:
     keep giving poop and water and they keep getting bigger. */

  // Seconds a plant with poop AND water needs to reach its normal full size, by size.
  // After that it keeps growing at the same speed (2x size takes the same time again).
  GROW_TIME_S: { S: 20, M: 40, L: 75 },

  DRY_GROWTH: 0.3,        // speed multiplier when the plant has poop but no water
  DANCE_TIME_S: 25,       // how long plants dance after a big poop
  DANCE_GROWTH: 2,        // dancing plants grow this many times faster
  BIG_POOP_GROW: 0.5,     // a big poop instantly adds this much growth (1 = one full size)
  MAX_PLANTS: 500,        // the garden holds at most this many plants (keeps phones fast)

  /* ---------------- SEAGULLS & HUNGRY PLANTS ---------------- */

  GULL_EVERY_MIN_S: 10,   // shortest wait between seagulls
  GULL_EVERY_MAX_S: 28,   // longest wait between seagulls
  GULL_SPEED: 95,         // seagull flying speed, px per second
  SNAP_CHANCE: 0.65,      // chance (0..1) a grown hungry plant snaps a gull flying over it
  SNAP_MIN_GROWTH: 0.5,   // a hungry plant must be at least this grown (0..1) to snap

  /* ---------------- SHOPS (prices in chicken poop) ---------------- */

  PRICE_MINIGUN: 8,
  PRICE_ROCKET: 12,
  // Hat prices are in hats.js

  /* ---------------- WEAPONS & POLICE ---------------- */

  MINIGUN_FIRE_S: 0.07,   // seconds between minigun bullets
  ROCKET_FIRE_S: 0.9,     // seconds between rockets
  ROCKET_BLAST: 75,       // explosion size, px
  POLICE_HP: 4,           // minigun bullets a police pony takes
  SWAT_HP: 10,            // minigun bullets a SWAT pony takes (a rocket does 10)
  POLICE_SPEED: 105,      // px per second (your pony walks 170, so you can run away)
  SWAT_SPEED: 88,
  POLICE_EVERY_S: 3.2,    // a new police pony arrives this often while you are armed (gets faster)
  POLICE_MAX: 10,         // at most this many chasing at once
  SWAT_AFTER_S: 12,       // SWAT ponies start coming after this many seconds of being armed
  SUBDUE_SPEED: 0.35,     // how fast one police pony touching you fills the "subdued" bar (1 = full)
  BODY_TIME_S: 3.5,       // a knocked-out pony lies there this long before turning into a big poop

  /* ---------------- VILLAGE ---------------- */

  NPC_VISIT_CHANCE: 0.25, // chance a villager walks over to look at your garden

  /* ---------------- OTHER ---------------- */

  AUTOSAVE_S: 5,          // the garden is saved in the browser this often
  DEBUG: false,           // true shows frame rate and plant count
};
