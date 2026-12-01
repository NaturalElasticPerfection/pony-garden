# Mussukan Puutarha: Pony Garden

A cosy 2D fantasy gardening game for phones (Android and iPhone) and computers.
Walk your pony along the garden path, plant anything from a seed book of **100 magical species**,
water them from the well, feed them chicken poop, dig them up with the hoe, and visit the
little pony village of **Clover Hollow** at the far right. Watch out: some plants are hungry,
and the seagulls do not know that yet.

This is the **core game**: everything works, and all art is placeholder art drawn by code.
Better graphics come next.

There is no fail state and no paid services: the game is plain HTML + JavaScript files that run
in the browser. Your garden is saved in the browser automatically.

---

## 1. Play it on your phone

Once GitHub Pages is switched on (see section 4), the game lives at:

**https://naturalelasticperfection.github.io/pony-garden/**

Open it on your phone, turn the phone sideways, and play. To install it like an app:
on iPhone press *Share → Add to Home Screen*; on Android press *⋮ → Add to Home screen / Install app*.
It then opens full-screen and also works offline.

## 2. Play it on your PC (2 minutes)

You need Node.js (the same as for Sub at War).

1. Download the project (in VS Code: *Source Control → Clone Repository*, or `git clone` the repo).
2. Open the `pony-garden` folder and **double-click `start-game.bat`**.
   (Or in a VS Code terminal type `npm start`.)
3. Your browser opens `http://localhost:8080`.
4. On a phone on the same Wi-Fi, type the address the black window prints, like `http://192.168.1.23:8080`.

Keys on a computer: **← →** (or A / D) walk, **Space** use the tool, **1-4** pick a tool, **E** seed book, **Esc** pause.

## 3. How to play

| Thing | What it does |
|---|---|
| ◀ ▶ | walk left and right |
| 🌱 Seeds | plant the chosen seed on the glowing spot in front of the pony. Tap the tool again (or 📖) to open the seed book |
| 💧 Water | waters plants on the spot; wet plants grow about 3× faster. Refill at the **well** (far left) |
| 💩 Poop | collect it from the **chicken coop**; it makes plants grow 2.5× faster for a while |
| ⛏ Hoe | digs up the front plant on the spot (it blinks before you dig) |
| Big round button | does the action; hold it down to plant a whole row |
| 🐦 counter | how many seagulls your hungry plants have eaten |

Plants can be planted on top of each other; the newest one is always in front.

## 4. Switching on GitHub Pages (one time only)

1. On GitHub open this repository → **Settings** → **Pages**.
2. Under *Build and deployment* → *Source*, choose **GitHub Actions**.
3. Done. Every change merged into `main` is put online automatically by `.github/workflows/pages.yml`.

(Pages is free for **public** repositories. If the repository is private, make it public in
*Settings → General → Danger zone → Change visibility*, or use the free Netlify option below.)

**Alternative, Netlify:** go to <https://app.netlify.com/drop> and drag the **`www`** folder onto the page.

## 5. Changing the game

| File | What is in it |
|---|---|
| `www/js/config.js` | **all the numbers**: walking speed, grow times, how often seagulls come, snap chance, names |
| `www/js/species.js` | **the 100 plants**: one line each with name, shape, size and two colours. Copy a line to add your own |
| `www/js/creatures.js` | pony colours and villager names, chickens, seagulls, butterflies |
| `www/js/world.js` | sky, hills, well, coop, village houses |
| `www/js/game.js` | the rules: planting, growing, hoe, gulls, villagers, saving |
| `www/js/render.js` | draws everything on screen |
| `www/js/ui.js` | buttons and the seed book |
| `www/js/audio.js` | sound effects (tiny beeps made by the browser, no files yet) |
| `www/css/style.css` | look of menus and buttons |

After a change, reload the page. When you publish a new version, also bump the number in
`www/sw.js` (`ponygarden-v1` → `ponygarden-v2`) so phones fetch the new files.

## 6. Next: graphics

All plants, ponies and buildings are drawn by code right now. The plan for the art pass is to
swap the drawing recipes in `species.js`, `creatures.js` and `world.js` for real pictures
(PNG/WebP) in `www/img/`, keeping the game rules as they are.
