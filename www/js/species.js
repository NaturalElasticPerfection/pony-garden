/* =====================================================================
   THE 100 PLANT SPECIES  (species.js)
   ---------------------------------------------------------------------
   Each line is:  [ 'Name', 'shape', 'size', 'colour 1', 'colour 2' ]

     shape   which drawing recipe is used (the list is in SHAPES below)
     size    S = small, M = medium, L = big
     colours normal web colours (#rrggbb). Colour 2 may also be 'multi'
             for a random rainbow of fruit / dots.

   To add your own plant, copy a line, change it, and reload the page.
   All plant art is drawn by code for now. When real pictures are made,
   this is the file that will point to them.
   ===================================================================== */

const SPECIES_TABLE = [
  // ---------- FLOWERS ----------
  ['Moonpetal Daisy',       'flower',    'S', '#f6f2ff', '#ffd84d'],
  ['Starlight Rose',        'flower',    'M', '#ff7eb6', '#ffe36e'],
  ['Honeydrop Bloom',       'flower',    'S', '#ffc94d', '#ff8c42'],
  ['Whisperbell',           'bells',     'M', '#b89cff', '#ffffff'],
  ['Fairy Thimble',         'bells',     'S', '#ff9ad5', '#fff3a8'],
  ['Rainbow Tulip',         'tulip',     'S', '#ff6b8b', '#ffd166'],
  ['Cotton Candy Poppy',    'flower',    'S', '#ffb3d9', '#9ad7ff'],
  ['Glimmer Lily',          'tulip',     'M', '#ffffff', '#ffb3e6'],
  ['Sugarplum Iris',        'flower',    'M', '#9b6bff', '#ffe066'],
  ['Dewdrop Clover',        'tuft',      'S', '#7ee081', '#ffffff'],
  ['Twinkle Pansy',         'flower',    'S', '#6c63ff', '#ffd23f'],
  ['Sleepy Snapdragon',     'bells',     'M', '#ff8fab', '#ffe5ec'],
  ['Velvet Moonflower',     'flower',    'M', '#c7d2ff', '#fffbe0'],
  ['Bubblegum Bluebell',    'bells',     'S', '#79b8ff', '#ffc2e2'],
  ['Sunny Giggleweed',      'tuft',      'S', '#c6f37a', '#ffef5c'],
  ['Marshmallow Peony',     'flower',    'M', '#ffe0ec', '#ff9ec4'],
  ['Peppermint Petunia',    'tulip',     'S', '#ffffff', '#ff5d73'],
  ['Lullaby Lavender',      'spike',     'S', '#b28dff', '#e2d4ff'],
  ['Comet Foxglove',        'spike',     'M', '#ff86c8', '#fff2a8'],
  ['Silkwing Orchid',       'flower',    'M', '#f5a3ff', '#ffffff'],
  ['Crystal Crocus',        'tulip',     'S', '#a7f3ff', '#ffffff'],
  ['Puddle Primrose',       'flower',    'S', '#fff59d', '#ff9e80'],
  ['Glowberry Bell',        'bells',     'M', '#ffb703', '#ff4d6d'],
  ['Pixie Forget-me-not',   'tuft',      'S', '#8ecbff', '#fff275'],
  ['Rosy Cloudpuff',        'flower',    'M', '#ffc8dd', '#ffffff'],
  ['Dragonbreath Marigold', 'flower',    'M', '#ff7b00', '#ffd000'],
  ['Wishing Dandelion',     'flower',    'S', '#fffef0', '#e6e6e6'],
  ['Sapphire Starbloom',    'flower',    'S', '#3a86ff', '#ffffff'],
  ['Blushing Buttercup',    'tulip',     'S', '#ffe066', '#ff8fa3'],
  ['Mermaid Hyacinth',      'spike',     'M', '#48cae4', '#caf0f8'],
  ['Giant Sunshine Flower', 'sunflower', 'L', '#ffd60a', '#8a5a2b'],
  ['Moonbeam Sunflower',    'sunflower', 'L', '#fff3b0', '#6d597a'],
  ['Hummingbloom',          'flower',    'M', '#ff4d94', '#ffd6e8'],
  ['Singing Reeds',         'spike',     'M', '#95d5b2', '#fefae0'],
  ['Twirlgrass',            'tuft',      'S', '#b5e48c', '#ffadad'],

  // ---------- MUSHROOMS ----------
  ['Pink Puffcap',          'mushroom',  'S', '#ff8fab', '#ffffff'],
  ['Glowshroom',            'mushroom',  'S', '#7df9ff', '#e0ffff'],
  ['Giant Toadstool Tower', 'mushroom',  'L', '#ff4d4d', '#ffffff'],
  ['Jellycap',              'mushroom',  'M', '#c77dff', '#ffd6ff'],
  ['Biscuit Morel',         'mushroom',  'S', '#d4a373', '#fefae0'],
  ['Starcap Mushroom',      'mushroom',  'M', '#4361ee', '#ffd60a'],
  ['Fairy Ring Button',     'mushroom',  'S', '#ffd6a5', '#ffffff'],
  ['Umbrella Fungus',       'mushroom',  'L', '#2ec4b6', '#ffffff'],

  // ---------- BUSHES, FERNS & CACTI ----------
  ['Cuddleberry Bush',      'bush',      'M', '#6bcb77', '#ff5c8a'],
  ['Snowpuff Shrub',        'bush',      'M', '#b7e4c7', '#ffffff'],
  ['Candyfloss Bush',       'bush',      'M', '#ffafcc', '#ffffff'],
  ['Lemon Drop Hedge',      'bush',      'M', '#80b918', '#ffe74c'],
  ['Starberry Shrub',       'bush',      'S', '#52b788', '#ffd60a'],
  ['Blueberry Bubble Bush', 'bush',      'S', '#74c69d', '#4361ee'],
  ['Rose Thicket',          'bush',      'M', '#2d6a4f', '#ff4d6d'],
  ['Cloud Hedge',           'bush',      'L', '#e0fbfc', '#ffd6e8'],
  ['Sparkleleaf Fern',      'fern',      'M', '#57cc99', '#c7f9cc'],
  ['Feather Fern',          'fern',      'S', '#80ed99', '#ffffff'],
  ['Rainbow Fern',          'fern',      'M', '#ff70a6', '#70d6ff'],
  ['Gumdrop Cactus',        'cactus',    'S', '#74c69d', '#ff70a6'],
  ['Pricklepuff Cactus',    'cactus',    'M', '#40916c', '#ffd60a'],
  ['Starfruit Cactus',      'cactus',    'L', '#52b788', '#ff9f1c'],

  // ---------- MAGIC PLANTS ----------
  ['Amethyst Sprout',       'crystal',   'S', '#b388ff', '#e9d5ff'],
  ['Frost Crystal Bloom',   'crystal',   'M', '#a2d2ff', '#ffffff'],
  ['Rose Quartz Spire',     'crystal',   'L', '#ffafcc', '#ffffff'],
  ['Emerald Gemstalk',      'crystal',   'M', '#2dc653', '#b7efc5'],
  ['Sunstone Cluster',      'crystal',   'S', '#ffb703', '#fff3b0'],
  ['Rainbow Beanstalk',     'stalk',     'L', '#57cc99', '#ff70a6'],
  ['Sky Ladder Vine',       'stalk',     'L', '#80b918', '#ffffff'],
  ['Corkscrew Reed',        'stalk',     'M', '#b5e48c', '#ffd6ff'],
  ['Lollipop Vine',         'stalk',     'M', '#7bd389', '#ff4d6d'],
  ['Lantern Lily',          'lantern',   'M', '#ffcf56', '#ff7b9c'],
  ['Firefly Lanternbush',   'lantern',   'M', '#fff07a', '#6ee7b7'],
  ['Bubble Blossom',        'lantern',   'M', '#9bf6ff', '#ffc6ff'],
  ['Wishing Wisp',          'lantern',   'S', '#ffffff', '#c8b6ff'],

  // ---------- TREES ----------
  ['Cherry Cloud Tree',     'tree',      'L', '#ffafcc', '#ff4d8d'],
  ['Apple Heart Tree',      'tree',      'L', '#52b788', '#ff4d6d'],
  ['Cotton Cloud Tree',     'cloudtree', 'L', '#ffffff', '#ffc8dd'],
  ['Peach Blossom Tree',    'tree',      'L', '#ffc8a2', '#ff8fab'],
  ['Lemon Sherbet Tree',    'tree',      'L', '#80b918', '#ffe74c'],
  ['Moonlight Willow',      'willow',    'L', '#b8c0ff', '#ffffff'],
  ['Weeping Wisteria',      'willow',    'L', '#c77dff', '#e0aaff'],
  ['Candy Pine',            'pine',      'L', '#ff8fab', '#ffffff'],
  ['Frosted Fir',           'pine',      'L', '#a8dadc', '#ffffff'],
  ['Starlight Pine',        'pine',      'L', '#3a7d5a', '#ffd60a'],
  ['Rainbow Oak',           'tree',      'L', '#70e000', 'multi'],
  ['Sugar Palm',            'palm',      'L', '#57cc99', '#ffb703'],
  ['Coconut Cream Palm',    'palm',      'L', '#74c69d', '#fff4e0'],
  ['Bonbon Tree',           'tree',      'M', '#ff99c8', '#fcf6bd'],
  ['Little Plum Tree',      'tree',      'M', '#95d5b2', '#7b2cbf'],
  ['Golden Pear Tree',      'tree',      'M', '#74c69d', '#ffd60a'],
  ['Pocket Willow',         'willow',    'M', '#95d5b2', '#ffffff'],
  ['Gumball Tree',          'tree',      'L', '#52b788', 'multi'],
  ['Pastel Puff Tree',      'cloudtree', 'L', '#e0c3fc', '#a2d2ff'],
  ['Elder Dreamtree',       'tree',      'L', '#6a994e', '#c77dff'],
  ['Sapling Sproutling',    'tree',      'S', '#95d5b2', '#ffafcc'],
  ['Mini Bonsai Puff',      'cloudtree', 'S', '#52b788', '#ffc8dd'],

  // ---------- HUNGRY PLANTS (they eat seagulls!) ----------
  ['Gobblejaw Flytrap',     'trap',      'M', '#57cc99', '#ff4d6d'],
  ['Snapdragon Rex',        'trap',      'L', '#2d6a4f', '#ff006e'],
  ['Gulpgulp Pitcher',      'pitcher',   'M', '#9ef01a', '#b5179e'],
  ['Grinning Gullgrabber',  'trap',      'L', '#8338ec', '#ffbe0b'],
  ['Nibbler Sprout',        'trap',      'S', '#80ed99', '#ff5d8f'],
  ['Hungry Hollyhock',      'trap',      'M', '#ff70a6', '#9d0208'],
  ['Big Bertha Beakbiter',  'trap',      'L', '#386641', '#f94144'],
  ['Swallowbell Pitcher',   'pitcher',   'L', '#06d6a0', '#ef476f'],
];

/* Menu categories, in the order the tabs are shown. */
const CATEGORIES = [
  { id: 'all',       label: 'All',       icon: '✨' },
  { id: 'flowers',   label: 'Flowers',   icon: '🌸' },
  { id: 'mushrooms', label: 'Mushrooms', icon: '🍄' },
  { id: 'bushes',    label: 'Bushes',    icon: '🌿' },
  { id: 'magic',     label: 'Magic',     icon: '🔮' },
  { id: 'trees',     label: 'Trees',     icon: '🌳' },
  { id: 'hungry',    label: 'Hungry!',   icon: '😋' },
];

/* hMul / wMul: height and width compared to the size class. */
const SHAPES = {
  flower:    { cat: 'flowers',   hMul: 1.0,  wMul: 0.6 },
  tulip:     { cat: 'flowers',   hMul: 0.9,  wMul: 0.5 },
  bells:     { cat: 'flowers',   hMul: 1.0,  wMul: 0.8 },
  spike:     { cat: 'flowers',   hMul: 1.05, wMul: 0.55 },
  tuft:      { cat: 'flowers',   hMul: 0.65, wMul: 1.1 },
  sunflower: { cat: 'flowers',   hMul: 0.85, wMul: 0.4 },
  lantern:   { cat: 'magic',     hMul: 1.0,  wMul: 0.8 },
  mushroom:  { cat: 'mushrooms', hMul: 0.75, wMul: 0.9 },
  bush:      { cat: 'bushes',    hMul: 0.65, wMul: 1.5 },
  fern:      { cat: 'bushes',    hMul: 0.8,  wMul: 1.2 },
  cactus:    { cat: 'bushes',    hMul: 0.9,  wMul: 0.6 },
  crystal:   { cat: 'magic',     hMul: 0.8,  wMul: 0.8 },
  stalk:     { cat: 'magic',     hMul: 1.1,  wMul: 0.4 },
  tree:      { cat: 'trees',     hMul: 1.0,  wMul: 0.8 },
  pine:      { cat: 'trees',     hMul: 1.0,  wMul: 0.5 },
  willow:    { cat: 'trees',     hMul: 1.0,  wMul: 0.8 },
  palm:      { cat: 'trees',     hMul: 1.0,  wMul: 0.7 },
  cloudtree: { cat: 'trees',     hMul: 0.95, wMul: 0.85 },
  trap:      { cat: 'hungry',    hMul: 0.8,  wMul: 0.6 },
  pitcher:   { cat: 'hungry',    hMul: 0.7,  wMul: 0.5 },
};
const SIZE_RANGE = { S: [36, 60], M: [80, 130], L: [175, 250] };
const SIZE_LABEL = { S: 'Small', M: 'Medium', L: 'Big' };

/* ---------------- small helpers ---------------- */

// Repeatable random numbers: the same seed always gives the same plant.
function mkRng(seed) {
  return function () {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Make a colour lighter (amt > 0) or darker (amt < 0). amt goes -1..1.
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const t = amt < 0 ? 0 : 255, p = Math.abs(amt);
  r = Math.round(r + (t - r) * p); g = Math.round(g + (t - g) * p); b = Math.round(b + (t - b) * p);
  return `rgb(${r},${g},${b})`;
}

const RAINBOW = ['#ff70a6', '#ff9770', '#ffd670', '#e9ff70', '#70d6ff', '#a98bff', '#ff8fab'];
const OUTLINE = 'rgba(90,45,90,0.45)';
const STEM = '#5fb86a';
const LEAF = '#72cc76';
const TRUNK = '#a0705a';

const SPECIES = SPECIES_TABLE.map((row, i) => {
  const [name, shape, size, c1, c2] = row;
  const info = SHAPES[shape];
  const r = mkRng(i * 977 + 13);
  const [a, b] = SIZE_RANGE[size];
  const h = (a + (b - a) * r()) * info.hMul;
  return { id: i, name, shape, size, c1, c2, h, w: h * info.wMul, cat: info.cat,
    hungry: info.cat === 'hungry', seed: i * 7919 + 1 };
});

/* ---------------- drawing building blocks ---------------- */

function fillStroke(ctx, fill, lw = 1.2) {
  ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = lw; ctx.strokeStyle = OUTLINE; ctx.stroke();
}
function circle(ctx, x, y, r, fill, outline = true) {
  ctx.beginPath(); ctx.arc(x, y, Math.max(0.5, r), 0, Math.PI * 2);
  if (outline) fillStroke(ctx, fill); else { ctx.fillStyle = fill; ctx.fill(); }
}
function oval(ctx, x, y, rx, ry, rot, fill, outline = true) {
  ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), rot, 0, Math.PI * 2);
  if (outline) fillStroke(ctx, fill); else { ctx.fillStyle = fill; ctx.fill(); }
}
function stem(ctx, x0, y0, cx, cy, x1, y1, w, col) {
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, x1, y1);
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = w + 2; ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
}
function leaf(ctx, x, y, ang, len, col) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ctx.beginPath(); ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.5, -len * 0.38, len, 0);
  ctx.quadraticCurveTo(len * 0.5, len * 0.38, 0, 0);
  fillStroke(ctx, col, 1);
  ctx.beginPath(); ctx.moveTo(len * 0.1, 0); ctx.lineTo(len * 0.8, 0);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.restore();
}
function qPoint(x0, y0, cx, cy, x1, y1, t) {
  const u = 1 - t;
  return [u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1];
}
function petalRing(ctx, x, y, n, r, col, center, rot) {
  for (let k = 0; k < n; k++) {
    const a = rot + (k / n) * Math.PI * 2;
    oval(ctx, x + Math.cos(a) * r * 0.58, y + Math.sin(a) * r * 0.58, r * 0.55, r * 0.33, a, col);
  }
  for (let k = 0; k < n; k++) {
    const a = rot + (k / n) * Math.PI * 2;
    oval(ctx, x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, r * 0.25, r * 0.12, a, 'rgba(255,255,255,0.35)', false);
  }
  circle(ctx, x, y, r * 0.36, center);
  circle(ctx, x - r * 0.1, y - r * 0.12, r * 0.12, 'rgba(255,255,255,0.6)', false);
}
function pick(r, c2) { return c2 === 'multi' ? RAINBOW[(r() * RAINBOW.length) | 0] : c2; }
function sparkle(ctx, x, y, s, col = '#ffffff') {
  ctx.beginPath();
  ctx.moveTo(x, y - s); ctx.quadraticCurveTo(x, y, x + s, y); ctx.quadraticCurveTo(x, y, x, y + s);
  ctx.quadraticCurveTo(x, y, x - s, y); ctx.quadraticCurveTo(x, y, x, y - s);
  ctx.fillStyle = col; ctx.fill();
}

/* ---------------- the drawing recipes ----------------
   Every recipe draws one fully grown plant with its root at (0,0),
   growing upwards (negative y). s = species, r = random numbers. */

const DRAW = {

  flower(ctx, s, r) {
    const n = s.h < 70 ? 1 + ((r() * 2) | 0) : 1 + ((r() * 3) | 0);
    const petals = 5 + ((r() * 4) | 0);
    const heads = [];
    for (let i = 0; i < n; i++) {
      const hx = n === 1 ? (r() - 0.5) * s.w * 0.2 : (i / (n - 1) - 0.5) * s.w * 0.8;
      const hy = -s.h * (i === 0 ? 0.88 : 0.6 + r() * 0.25);
      heads.push([hx, hy, Math.max(5, s.h * (n === 1 ? 0.17 : 0.13)), r() * Math.PI]);
    }
    for (const [hx, hy] of heads) stem(ctx, 0, 0, hx * 0.1, hy * 0.55, hx, hy, Math.max(2, s.h * 0.035), STEM);
    leaf(ctx, 0, -s.h * 0.2, -0.5, s.h * 0.28, LEAF);
    leaf(ctx, 0, -s.h * 0.35, Math.PI + 0.5, s.h * 0.24, LEAF);
    for (const [hx, hy, pr, rot] of heads) petalRing(ctx, hx, hy, petals, pr, s.c1, s.c2, rot);
  },

  tulip(ctx, s, r) {
    const n = 1 + ((r() * 3) | 0);
    leaf(ctx, 0, 0, -Math.PI / 2 - 0.35, s.h * 0.6, LEAF);
    leaf(ctx, 0, 0, -Math.PI / 2 + 0.4, s.h * 0.5, LEAF);
    for (let i = 0; i < n; i++) {
      const hx = n === 1 ? 0 : (i / (n - 1) - 0.5) * s.w * 0.9;
      const hy = -s.h * (0.75 + r() * 0.2);
      const rr = Math.max(5, s.h * 0.15);
      stem(ctx, 0, 0, hx * 0.2, hy * 0.5, hx, hy + rr * 0.6, Math.max(2, s.h * 0.035), STEM);
      ctx.save(); ctx.translate(hx, hy);
      ctx.beginPath();
      ctx.moveTo(-rr, -rr * 0.9); ctx.lineTo(-rr * 0.45, -rr * 0.35); ctx.lineTo(0, -rr * 1.1);
      ctx.lineTo(rr * 0.45, -rr * 0.35); ctx.lineTo(rr, -rr * 0.9);
      ctx.quadraticCurveTo(rr * 1.05, rr * 0.6, 0, rr * 0.75);
      ctx.quadraticCurveTo(-rr * 1.05, rr * 0.6, -rr, -rr * 0.9);
      ctx.closePath(); fillStroke(ctx, s.c1);
      ctx.beginPath(); ctx.moveTo(0, -rr * 0.85); ctx.quadraticCurveTo(rr * 0.4, 0, 0, rr * 0.6);
      ctx.quadraticCurveTo(-rr * 0.4, 0, 0, -rr * 0.85);
      ctx.globalAlpha = 0.7; ctx.fillStyle = s.c2; ctx.fill(); ctx.globalAlpha = 1;
      ctx.restore();
    }
  },

  bells(ctx, s, r) {
    const dir = r() < 0.5 ? -1 : 1;
    const arcs = s.h > 70 ? 2 : 1;
    leaf(ctx, 0, -2, -Math.PI / 2 - 0.6, s.h * 0.35, LEAF);
    leaf(ctx, 0, -2, -Math.PI / 2 + 0.6, s.h * 0.3, LEAF);
    for (let a = 0; a < arcs; a++) {
      const d = a === 0 ? dir : -dir;
      const hh = a === 0 ? s.h : s.h * 0.75;
      const x1 = d * s.w * 0.45, y1 = -hh * 0.72, cx = 0, cy = -hh * 1.15;
      stem(ctx, 0, 0, cx, cy, x1, y1, Math.max(1.8, s.h * 0.03), STEM);
      const nb = 3 + ((r() * 3) | 0);
      for (let i = 0; i < nb; i++) {
        const t = 0.45 + (i / nb) * 0.55;
        const [bx, by] = qPoint(0, 0, cx, cy, x1, y1, t);
        const br = Math.max(4, s.h * 0.09) * (0.75 + t * 0.35);
        ctx.save(); ctx.translate(bx, by);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, br * 0.4);
        ctx.strokeStyle = STEM; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.translate(0, br * 0.35);
        ctx.beginPath(); ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-br * 0.7, 0, -br * 0.55, br * 0.9, -br * 0.95, br * 1.25);
        ctx.quadraticCurveTo(0, br * 0.95, br * 0.95, br * 1.25);
        ctx.bezierCurveTo(br * 0.55, br * 0.9, br * 0.7, 0, 0, 0);
        fillStroke(ctx, s.c1);
        circle(ctx, 0, br * 1.2, br * 0.2, s.c2);
        oval(ctx, -br * 0.3, br * 0.5, br * 0.12, br * 0.3, 0.3, 'rgba(255,255,255,0.45)', false);
        ctx.restore();
      }
    }
  },

  spike(ctx, s, r) {
    const n = 1 + ((r() * 3) | 0);
    leaf(ctx, 0, 0, -Math.PI / 2 - 0.7, s.h * 0.3, LEAF);
    leaf(ctx, 0, 0, -Math.PI / 2 + 0.7, s.h * 0.3, LEAF);
    for (let i = 0; i < n; i++) {
      const lean = n === 1 ? 0 : (i / (n - 1) - 0.5) * s.w * 0.7;
      const top = -s.h * (i === 0 || n === 1 ? 1 : 0.75 + r() * 0.2);
      stem(ctx, 0, 0, lean * 0.2, top * 0.5, lean, top, Math.max(1.6, s.h * 0.025), STEM);
      const steps = 9;
      for (let k = 0; k < steps; k++) {
        const t = 0.45 + (k / steps) * 0.55;
        const [px, py] = qPoint(0, 0, lean * 0.2, top * 0.5, lean, top, t);
        const fr = Math.max(2.2, s.h * 0.06) * (1.15 - t * 0.6);
        const side = k % 2 ? 1 : -1;
        circle(ctx, px + side * fr * 0.6, py, fr, t > 0.85 ? s.c2 : s.c1);
      }
    }
  },

  tuft(ctx, s, r) {
    const n = 9 + ((r() * 6) | 0);
    const tips = [];
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i / (n - 1) - 0.5) * 1.6;
      const len = s.h * (0.6 + r() * 0.45);
      const x1 = Math.cos(a) * len, y1 = Math.sin(a) * len;
      stem(ctx, (i / n - 0.5) * s.w * 0.3, 0, x1 * 0.3, y1 * 0.7, x1, y1, Math.max(1.4, s.h * 0.04), i % 2 ? s.c1 : shade(s.c1, -0.15));
      tips.push([x1, y1]);
    }
    const nf = 3 + ((r() * 4) | 0);
    for (let i = 0; i < nf; i++) {
      const [x, y] = tips[(r() * tips.length) | 0];
      petalRing(ctx, x, y, 5, Math.max(3.5, s.h * 0.12), s.c2, '#ffd84d', r() * 3);
    }
  },

  sunflower(ctx, s, r) {
    const hx = (r() - 0.5) * s.w * 0.3, hy = -s.h * 0.86;
    stem(ctx, 0, 0, hx * 0.2, hy * 0.5, hx, hy, Math.max(3, s.h * 0.03), STEM);
    leaf(ctx, 0, -s.h * 0.3, -0.4, s.h * 0.25, LEAF);
    leaf(ctx, 0, -s.h * 0.5, Math.PI + 0.4, s.h * 0.22, LEAF);
    leaf(ctx, 0, -s.h * 0.15, Math.PI + 0.2, s.h * 0.2, LEAF);
    const R = s.h * 0.16;
    for (let k = 0; k < 18; k++) {
      const a = (k / 18) * Math.PI * 2;
      oval(ctx, hx + Math.cos(a) * R * 0.85, hy + Math.sin(a) * R * 0.85, R * 0.5, R * 0.2, a, s.c1);
    }
    circle(ctx, hx, hy, R * 0.6, s.c2);
    for (let k = 0; k < 14; k++) {
      const a = k * 2.4, d = Math.sqrt(k / 14) * R * 0.5;
      circle(ctx, hx + Math.cos(a) * d, hy + Math.sin(a) * d, R * 0.05, shade(s.c2, 0.35), false);
    }
    // a happy face
    ctx.beginPath(); ctx.arc(hx, hy + R * 0.05, R * 0.25, 0.2, Math.PI - 0.2);
    ctx.strokeStyle = 'rgba(40,20,20,0.6)'; ctx.lineWidth = 1.5; ctx.stroke();
    circle(ctx, hx - R * 0.18, hy - R * 0.15, R * 0.06, 'rgba(40,20,20,0.7)', false);
    circle(ctx, hx + R * 0.18, hy - R * 0.15, R * 0.06, 'rgba(40,20,20,0.7)', false);
  },

  lantern(ctx, s, r) {
    leaf(ctx, 0, -2, -Math.PI / 2 - 0.7, s.h * 0.3, LEAF);
    leaf(ctx, 0, -2, -Math.PI / 2 + 0.7, s.h * 0.3, LEAF);
    const arcs = 2;
    for (let a = 0; a < arcs; a++) {
      const d = a === 0 ? 1 : -1;
      const hh = a === 0 ? s.h : s.h * 0.8;
      const x1 = d * s.w * 0.42, y1 = -hh * 0.75, cx = d * s.w * 0.05, cy = -hh * 1.15;
      stem(ctx, 0, 0, cx, cy, x1, y1, Math.max(1.6, s.h * 0.025), STEM);
      const nb = 2 + ((r() * 3) | 0);
      for (let i = 0; i < nb; i++) {
        const t = 0.5 + (i / nb) * 0.5;
        const [bx, by] = qPoint(0, 0, cx, cy, x1, y1, t);
        const br = Math.max(3.5, s.h * 0.075);
        const oy = by + br * 1.3;
        ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, oy - br);
        ctx.strokeStyle = STEM; ctx.lineWidth = 1; ctx.stroke();
        const g = ctx.createRadialGradient(bx, oy, 0, bx, oy, br * 2.4);
        g.addColorStop(0, 'rgba(255,255,230,0.75)'); g.addColorStop(1, 'rgba(255,255,230,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(bx, oy, br * 2.4, 0, 7); ctx.fill();
        circle(ctx, bx, oy, br, s.c1);
        circle(ctx, bx, oy, br * 0.55, s.c2, false);
        circle(ctx, bx - br * 0.35, oy - br * 0.35, br * 0.25, 'rgba(255,255,255,0.8)', false);
      }
    }
  },

  mushroom(ctx, s, r) {
    const n = s.size === 'L' ? 2 + ((r() * 2) | 0) : 1 + ((r() * 3) | 0);
    const list = [];
    for (let i = 0; i < n; i++) {
      const k = i === 0 ? 1 : 0.4 + r() * 0.4;
      list.push({ x: i === 0 ? 0 : (r() - 0.5) * s.w * 1.1, h: s.h * k, cw: s.w * 0.62 * k });
    }
    list.sort((a, b) => b.h - a.h);
    for (const m of list) {
      const sw = Math.max(3, m.cw * 0.28);
      ctx.beginPath();
      ctx.moveTo(m.x - sw * 0.6, 0); ctx.quadraticCurveTo(m.x - sw * 0.4, -m.h * 0.5, m.x - sw * 0.45, -m.h * 0.78);
      ctx.lineTo(m.x + sw * 0.45, -m.h * 0.78); ctx.quadraticCurveTo(m.x + sw * 0.4, -m.h * 0.5, m.x + sw * 0.6, 0);
      ctx.closePath(); fillStroke(ctx, '#fff4e0');
      const cy = -m.h * 0.72;
      ctx.beginPath(); ctx.ellipse(m.x, cy, m.cw, m.cw * 0.75, 0, Math.PI, 0); ctx.closePath();
      fillStroke(ctx, s.c1);
      oval(ctx, m.x, cy, m.cw, m.cw * 0.12, 0, shade(s.c1, -0.25));
      for (let k = 0; k < 5; k++) {
        const a = Math.PI + 0.35 + (k / 4) * (Math.PI - 0.7);
        const d = 0.55 + r() * 0.25;
        circle(ctx, m.x + Math.cos(a) * m.cw * d, cy + Math.sin(a) * m.cw * 0.75 * d, m.cw * (0.08 + r() * 0.08), s.c2, false);
      }
      oval(ctx, m.x - m.cw * 0.45, cy - m.cw * 0.45, m.cw * 0.18, m.cw * 0.09, -0.6, 'rgba(255,255,255,0.5)', false);
    }
  },

  bush(ctx, s, r) {
    const N = 8 + ((r() * 4) | 0), blobs = [];
    for (let i = 0; i < N; i++) {
      const a = i / (N - 1);
      blobs.push([(a - 0.5) * s.w * 0.75 + (r() - 0.5) * 6, -s.h * 0.32 - Math.sin(a * Math.PI) * s.h * 0.32 + (r() - 0.5) * 6,
        s.h * (0.28 + r() * 0.12)]);
    }
    for (const [x, y, rr] of blobs) circle(ctx, x, y, rr, shade(s.c1, -0.12));
    for (const [x, y, rr] of blobs) circle(ctx, x - rr * 0.15, y - rr * 0.15, rr * 0.8, s.c1, false);
    for (const [x, y, rr] of blobs) circle(ctx, x - rr * 0.35, y - rr * 0.35, rr * 0.25, 'rgba(255,255,255,0.25)', false);
    const nb = 8 + ((r() * 8) | 0);
    for (let i = 0; i < nb; i++) {
      const [x, y, rr] = blobs[(r() * N) | 0];
      const bx = x + (r() - 0.5) * rr, by = y + (r() - 0.5) * rr;
      const br = Math.max(2, s.h * 0.05);
      circle(ctx, bx, by, br, pick(r, s.c2));
      circle(ctx, bx - br * 0.35, by - br * 0.35, br * 0.3, 'rgba(255,255,255,0.7)', false);
    }
  },

  fern(ctx, s, r) {
    const n = 6 + ((r() * 4) | 0);
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i / (n - 1) - 0.5) * 2.4;
      const len = s.h * (0.75 + r() * 0.35) * (1 - Math.abs(i / (n - 1) - 0.5) * 0.5);
      const x1 = Math.cos(a) * len * 1.1, y1 = Math.sin(a) * len * 0.9 + len * 0.2;
      const cx = Math.cos(a) * len * 0.5, cy = Math.sin(a) * len * 1.1;
      const col = i % 2 ? s.c1 : shade(s.c1, -0.12);
      stem(ctx, 0, 0, cx, cy, x1, y1, Math.max(1.4, s.h * 0.025), shade(s.c1, -0.25));
      for (let k = 1; k < 10; k++) {
        const t = k / 10;
        const [px, py] = qPoint(0, 0, cx, cy, x1, y1, t);
        const [qx, qy] = qPoint(0, 0, cx, cy, x1, y1, t + 0.02);
        const dir = Math.atan2(qy - py, qx - px);
        const l = s.h * 0.16 * (1.1 - t);
        leaf(ctx, px, py, dir - 1.1, l, col);
        leaf(ctx, px, py, dir + 1.1, l, col);
      }
      circle(ctx, x1, y1, Math.max(1.5, s.h * 0.025), s.c2, false);
    }
  },

  cactus(ctx, s, r) {
    const cw = s.w * 0.4, ch = s.h * 0.85;
    const arm = (side, y0, up) => {
      ctx.beginPath(); ctx.lineCap = 'round';
      ctx.moveTo(0, y0); ctx.lineTo(side * cw * 0.95, y0); ctx.lineTo(side * cw * 0.95, y0 - up);
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = cw * 0.55 + 2; ctx.stroke();
      ctx.strokeStyle = s.c1; ctx.lineWidth = cw * 0.55; ctx.stroke();
    };
    if (s.size !== 'S') { arm(-1, -ch * 0.45, ch * 0.25); if (r() < 0.8) arm(1, -ch * 0.6, ch * 0.2); }
    ctx.beginPath();
    ctx.moveTo(-cw / 2, 0); ctx.lineTo(-cw / 2, -ch + cw / 2); ctx.arc(0, -ch + cw / 2, cw / 2, Math.PI, 0); ctx.lineTo(cw / 2, 0);
    ctx.closePath(); fillStroke(ctx, s.c1);
    for (let k = -1; k <= 1; k++) {
      ctx.beginPath(); ctx.moveTo(k * cw * 0.25, -2); ctx.lineTo(k * cw * 0.25, -ch + cw * 0.4);
      ctx.strokeStyle = shade(s.c1, k === 0 ? 0.25 : -0.12); ctx.lineWidth = 1.2; ctx.stroke();
    }
    for (let k = 0; k < 10; k++) circle(ctx, (r() - 0.5) * cw * 0.8, -r() * ch * 0.9, 0.9, '#ffffff', false);
    petalRing(ctx, 0, -ch, 6, Math.max(5, cw * 0.5), s.c2, '#fff3a8', 0.3);
  },

  crystal(ctx, s, r) {
    const n = 3 + ((r() * 4) | 0);
    const shards = [];
    for (let i = 0; i < n; i++) {
      const k = i === 0 ? 1 : 0.4 + r() * 0.45;
      shards.push({ a: i === 0 ? 0 : (r() - 0.5) * 1.2, h: s.h * k, w: s.w * 0.22 * (0.6 + k * 0.4), x: (r() - 0.5) * s.w * 0.4 });
    }
    shards.sort((a, b) => a.h - b.h).reverse();
    for (const sh of shards) {
      ctx.save(); ctx.translate(sh.x, 0); ctx.rotate(sh.a);
      const g = ctx.createLinearGradient(-sh.w, 0, sh.w, -sh.h);
      g.addColorStop(0, s.c1); g.addColorStop(1, s.c2);
      ctx.beginPath();
      ctx.moveTo(-sh.w / 2, 0); ctx.lineTo(-sh.w / 2, -sh.h * 0.8); ctx.lineTo(0, -sh.h); ctx.lineTo(sh.w / 2, -sh.h * 0.8); ctx.lineTo(sh.w / 2, 0);
      ctx.closePath(); fillStroke(ctx, g);
      ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(0, -sh.h * 0.95);
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.restore();
    }
    sparkle(ctx, s.w * 0.25, -s.h * 0.8, Math.max(3, s.h * 0.08));
    sparkle(ctx, -s.w * 0.3, -s.h * 0.45, Math.max(2, s.h * 0.05));
  },

  stalk(ctx, s, r) {
    const amp = s.w * 0.35, steps = 30, pts = [];
    const ph = r() * 6;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      pts.push([Math.sin(t * 7 + ph) * amp * (0.3 + t * 0.7), -t * s.h]);
    }
    ctx.lineCap = 'round';
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < steps; i++) {
        const w = Math.max(1.5, s.w * 0.12 * (1 - i / steps * 0.7));
        ctx.beginPath(); ctx.moveTo(pts[i][0], pts[i][1]); ctx.lineTo(pts[i + 1][0], pts[i + 1][1]);
        ctx.strokeStyle = pass === 0 ? OUTLINE : s.c1; ctx.lineWidth = pass === 0 ? w + 2 : w; ctx.stroke();
      }
    }
    for (let i = 3; i < steps; i += 3) {
      const side = (i / 3) % 2 ? 1 : -1;
      leaf(ctx, pts[i][0], pts[i][1], side > 0 ? -0.5 : Math.PI + 0.5, s.h * 0.12, shade(s.c1, 0.1));
      if (i % 6 === 0) circle(ctx, pts[i][0] - side * 4, pts[i][1] - 3, Math.max(2.5, s.h * 0.025), pick(r, s.c2));
    }
    const [tx, ty] = pts[steps];
    ctx.beginPath(); ctx.arc(tx + 5, ty, 5, Math.PI, Math.PI * 2.6);
    ctx.strokeStyle = s.c1; ctx.lineWidth = 2; ctx.stroke();
    if (s.size === 'L') { // a little cloud on top
      for (const [dx, dy, rr] of [[-10, 2, 9], [0, -4, 11], [11, 1, 9], [3, 5, 9]]) circle(ctx, tx + dx, ty + dy - 6, rr, '#ffffff');
    }
  },

  tree(ctx, s, r) {
    const th = s.h * 0.6, tw = Math.max(4, s.w * 0.14);
    ctx.beginPath();
    ctx.moveTo(-tw * 0.75, 0); ctx.quadraticCurveTo(-tw * 0.4, -th * 0.5, -tw * 0.35, -th);
    ctx.lineTo(tw * 0.35, -th); ctx.quadraticCurveTo(tw * 0.4, -th * 0.5, tw * 0.75, 0);
    ctx.closePath(); fillStroke(ctx, TRUNK);
    stem(ctx, 0, -th * 0.7, -s.w * 0.1, -th * 0.95, -s.w * 0.22, -th * 1.05, tw * 0.35, TRUNK);
    stem(ctx, 0, -th * 0.8, s.w * 0.1, -th, s.w * 0.2, -th * 1.1, tw * 0.3, TRUNK);
    const cy = -s.h * 0.7, N = 8 + ((r() * 3) | 0), blobs = [];
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2 + r();
      blobs.push([Math.cos(a) * s.w * 0.3, cy + Math.sin(a) * s.h * 0.15, s.w * (0.2 + r() * 0.1)]);
    }
    blobs.push([0, cy, s.w * 0.3]);
    for (const [x, y, rr] of blobs) circle(ctx, x, y, rr, shade(s.c1, -0.12));
    for (const [x, y, rr] of blobs) circle(ctx, x - rr * 0.1, y - rr * 0.15, rr * 0.82, s.c1, false);
    for (const [x, y, rr] of blobs) circle(ctx, x - rr * 0.35, y - rr * 0.4, rr * 0.28, 'rgba(255,255,255,0.22)', false);
    const nf = 6 + ((r() * 8) | 0);
    for (let i = 0; i < nf; i++) {
      const [x, y, rr] = blobs[(r() * blobs.length) | 0];
      const fx = x + (r() - 0.5) * rr * 1.2, fy = y + (r() - 0.5) * rr * 1.2;
      const fr = Math.max(2.5, s.h * 0.028);
      circle(ctx, fx, fy, fr, pick(r, s.c2));
      circle(ctx, fx - fr * 0.3, fy - fr * 0.35, fr * 0.3, 'rgba(255,255,255,0.75)', false);
    }
  },

  pine(ctx, s, r) {
    const tw = Math.max(4, s.w * 0.14);
    ctx.beginPath(); ctx.rect(-tw / 2, -s.h * 0.25, tw, s.h * 0.25); fillStroke(ctx, TRUNK);
    const layers = 4;
    for (let i = 0; i < layers; i++) {
      const t = i / layers;
      const by = -s.h * (0.12 + t * 0.62), ty = by - s.h * 0.4;
      const hw = s.w * 0.55 * (1 - t * 0.6);
      ctx.beginPath(); ctx.moveTo(0, ty);
      ctx.lineTo(hw, by);
      for (let k = 4; k >= -4; k--) ctx.quadraticCurveTo((k + 0.5) * hw / 4, by + 5, k * hw / 4, by);
      ctx.closePath(); fillStroke(ctx, i % 2 ? s.c1 : shade(s.c1, -0.08));
      for (let k = 0; k < 3 + i; k++) {
        circle(ctx, (r() - 0.5) * hw * 1.4, by - r() * (by - ty) * 0.6 - 3, Math.max(2, s.h * 0.015), s.c2);
      }
    }
    sparkle(ctx, 0, -s.h * 0.86 - 4, Math.max(6, s.h * 0.05), s.c2 === '#ffffff' ? '#fff3a8' : s.c2);
  },

  willow(ctx, s, r) {
    const tw = Math.max(4, s.w * 0.12);
    stem(ctx, 0, 0, tw, -s.h * 0.35, 0, -s.h * 0.7, tw, TRUNK);
    const cy = -s.h * 0.7;
    ctx.beginPath(); ctx.ellipse(0, cy, s.w * 0.45, s.h * 0.2, 0, Math.PI, 0); ctx.closePath();
    fillStroke(ctx, s.c1);
    const n = 16;
    for (let i = 0; i < n; i++) {
      const x = (i / (n - 1) - 0.5) * s.w * 0.9;
      const len = s.h * (0.35 + r() * 0.3);
      const col = i % 2 ? s.c1 : shade(s.c1, -0.12);
      stem(ctx, x, cy, x + (r() - 0.5) * 8, cy + len * 0.5, x + (r() - 0.5) * 10, cy + len, Math.max(2, s.w * 0.05), col);
      for (let k = 1; k < 4; k++) circle(ctx, x + (r() - 0.5) * 4, cy + len * (k / 4), Math.max(1.5, s.h * 0.012), s.c2, false);
    }
    oval(ctx, -s.w * 0.15, cy - s.h * 0.1, s.w * 0.15, s.h * 0.04, -0.2, 'rgba(255,255,255,0.3)', false);
  },

  palm(ctx, s, r) {
    const dir = r() < 0.5 ? -1 : 1;
    const tx = dir * s.w * 0.2, ty = -s.h * 0.85;
    const segs = 9;
    for (let i = 0; i < segs; i++) {
      const [x0, y0] = qPoint(0, 0, 0, ty * 0.6, tx, ty, i / segs);
      const [x1, y1] = qPoint(0, 0, 0, ty * 0.6, tx, ty, (i + 1) / segs);
      stem(ctx, x0, y0, (x0 + x1) / 2, (y0 + y1) / 2, x1, y1, Math.max(4, s.w * 0.1) * (1 - i * 0.04), i % 2 ? TRUNK : shade(TRUNK, 0.12));
    }
    for (let k = 0; k < 4; k++) circle(ctx, tx + (k - 1.5) * 5, ty + 6, Math.max(3, s.h * 0.03), s.c2);
    const n = 7;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI + (i / (n - 1)) * Math.PI;
      const len = s.w * (0.5 + r() * 0.15);
      const ex = tx + Math.cos(a) * len, ey = ty + Math.sin(a) * len * 0.5 + len * 0.35;
      const cx = tx + Math.cos(a) * len * 0.5, cy = ty + Math.sin(a) * len * 0.6 - len * 0.1;
      stem(ctx, tx, ty, cx, cy, ex, ey, 1.5, shade(s.c1, -0.25));
      for (let k = 1; k < 9; k++) {
        const t = k / 9;
        const [px, py] = qPoint(tx, ty, cx, cy, ex, ey, t);
        const [qx, qy] = qPoint(tx, ty, cx, cy, ex, ey, t + 0.03);
        const d = Math.atan2(qy - py, qx - px);
        leaf(ctx, px, py, d + 1.0, s.w * 0.14 * (1.1 - t * 0.5), s.c1);
        leaf(ctx, px, py, d - 1.0, s.w * 0.14 * (1.1 - t * 0.5), shade(s.c1, -0.1));
      }
    }
  },

  cloudtree(ctx, s, r) {
    const tw = Math.max(3, s.w * 0.09);
    const sway = (r() - 0.5) * s.w * 0.4;
    stem(ctx, 0, 0, sway, -s.h * 0.35, 0, -s.h * 0.62, tw, TRUNK);
    const cy = -s.h * 0.72, puffs = [];
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      puffs.push([Math.cos(a) * s.w * 0.33, cy + Math.sin(a) * s.h * 0.12, s.w * (0.18 + r() * 0.08)]);
    }
    puffs.push([0, cy, s.w * 0.28]);
    for (const [x, y, rr] of puffs) circle(ctx, x, y, rr, s.c2);
    for (const [x, y, rr] of puffs) circle(ctx, x, y - rr * 0.18, rr * 0.88, s.c1, false);
    for (const [x, y, rr] of puffs) circle(ctx, x - rr * 0.3, y - rr * 0.45, rr * 0.3, 'rgba(255,255,255,0.55)', false);
  },
};

/* ---------------- hungry plants are drawn live (they move!) ----------------
   base at (0,0). (hx, hy) = where the head is, relative to the base.
   open = how wide the mouth is (0 shut .. 1 wide). look = where the eyes look. */
function drawHungry(ctx, s, k, hx, hy, open, lookX, lookY, t) {
  const r = mkRng(s.seed);
  // leaf rosette
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i / 4 - 0.5) * 2.6;
    leaf(ctx, 0, 0, a, s.h * 0.35 * k * (0.7 + r() * 0.4), i % 2 ? s.c1 : shade(s.c1, -0.15));
  }
  // stem
  stem(ctx, 0, 0, hx * 0.15 + Math.sin(t * 1.3) * 3 * k, hy * 0.6, hx, hy, Math.max(2.5, s.w * 0.08 * k), shade(s.c1, -0.18));
  const R = Math.max(4, s.w * 0.33 * k);
  const ang = Math.atan2(hy - hy * 0.6, hx - hx * 0.15 - 0.0001) + Math.PI / 2;
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(ang * 0.6);
  if (s.shape === 'pitcher') {
    // the pitcher body
    ctx.beginPath();
    ctx.moveTo(-R * 0.35, R * 0.2); ctx.quadraticCurveTo(-R * 0.75, -R * 0.7, -R * 0.45, -R * 1.4);
    ctx.lineTo(R * 0.45, -R * 1.4); ctx.quadraticCurveTo(R * 0.75, -R * 0.7, R * 0.35, R * 0.2);
    ctx.closePath(); fillStroke(ctx, s.c1);
    ctx.beginPath(); ctx.moveTo(-R * 0.2, 0); ctx.quadraticCurveTo(-R * 0.4, -R * 0.7, -R * 0.25, -R * 1.2);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2; ctx.stroke();
    oval(ctx, 0, -R * 1.4, R * 0.5, R * 0.16, 0, open > 0.1 ? '#3a0f2a' : s.c2);
    ctx.beginPath(); ctx.ellipse(0, -R * 1.4, R * 0.52, R * 0.18, 0, 0, Math.PI * 2);
    ctx.lineWidth = 3; ctx.strokeStyle = s.c2; ctx.stroke();
    // lid
    ctx.save(); ctx.translate(-R * 0.45, -R * 1.42); ctx.rotate(-open * 1.6);
    oval(ctx, R * 0.45, -R * 0.08, R * 0.5, R * 0.14, 0, s.c2);
    ctx.restore();
    eyes(ctx, 0, -R * 0.7, R * 0.32, lookX - hx, lookY - hy);
  } else {
    // flytrap: two jaws that open like a clam, mouth pointing up
    const jawOpen = 0.08 + open * 0.75;
    if (jawOpen > 0.15) {
      oval(ctx, 0, -R * 0.55, R * 0.35 * jawOpen * 2, R * 0.6, 0, shade(s.c2, -0.35));
    }
    for (const side of [-1, 1]) {
      ctx.save(); ctx.rotate(side * jawOpen);
      ctx.beginPath(); ctx.ellipse(side * R * 0.45, -R * 0.6, R * 0.5, R * 0.75, 0, 0, Math.PI * 2);
      fillStroke(ctx, s.c1);
      ctx.beginPath(); ctx.ellipse(side * R * 0.35, -R * 0.62, R * 0.28, R * 0.55, 0, 0, Math.PI * 2);
      ctx.fillStyle = s.c2; ctx.fill();
      // teeth
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 5; i++) {
        const ty = -R * 0.15 - i * R * 0.24;
        ctx.beginPath(); ctx.moveTo(side * R * 0.05, ty); ctx.lineTo(-side * R * 0.14, ty - R * 0.08); ctx.lineTo(side * R * 0.05, ty - R * 0.16);
        ctx.fill();
      }
      ctx.restore();
    }
    eyes(ctx, 0, -R * 1.3, R * 0.28, lookX - hx, lookY - hy, jawOpen);
  }
  ctx.restore();
}
function eyes(ctx, x, y, r, lx, ly, spread = 0) {
  const d = Math.hypot(lx, ly) || 1;
  const px = (lx / d) * r * 0.35, py = (ly / d) * r * 0.35;
  for (const side of [-1, 1]) {
    const ex = x + side * (r * 1.05 + spread * r * 2);
    circle(ctx, ex, y, r, '#ffffff');
    circle(ctx, ex + px, y + py, r * 0.55, '#2b1a33', false);
    circle(ctx, ex + px - r * 0.2, y + py - r * 0.2, r * 0.2, '#ffffff', false);
  }
}

/* ---------------- picture cache ----------------
   Drawing every leaf every frame would be slow on phones, so each species
   is drawn once into a small hidden picture and then reused. */
const SpriteCache = {
  k: 0, map: new Map(),
  // big = true gives a sharper picture for plants grown past their normal size
  get(s, k, big = false) {
    if (k !== this.k) { this.map.clear(); this.k = k; }
    const key = big ? s.id + 1000 : s.id;
    let sp = this.map.get(key);
    if (!sp) { sp = makeSprite(s, big ? Math.min(k * 2, 4) : k); this.map.set(key, sp); }
    return sp;
  },
};
function makeSprite(s, k) {
  const padX = s.w * 0.9 + 20, padTop = s.h * 1.25 + 20, padBot = 10;
  const c = document.createElement('canvas');
  c.width = Math.ceil(padX * 2 * k); c.height = Math.ceil((padTop + padBot) * k);
  const ctx = c.getContext('2d');
  ctx.scale(k, k); ctx.translate(padX, padTop);
  if (s.hungry) drawHungry(ctx, s, 1, 0, -s.h, 0.3, 0, -s.h - 40, 0);
  else DRAW[s.shape](ctx, s, mkRng(s.seed));
  return { canvas: c, ox: padX, oy: padTop, w: padX * 2, h: padTop + padBot };
}

/* Draw a species into a little picture box (for the seed menu). */
function drawThumb(canvas, s) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  const fit = Math.min((H * 0.86) / (s.h * 1.15), (W * 0.9) / (s.w * 1.5 + 10));
  ctx.save(); ctx.translate(W / 2, H * 0.94); ctx.scale(fit, fit);
  if (s.hungry) drawHungry(ctx, s, 1, 0, -s.h, 0.45, 0, -s.h - 40, 0);
  else DRAW[s.shape](ctx, s, mkRng(s.seed));
  ctx.restore();
}
