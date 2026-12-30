# CLAUDE.md — Future of the Data Center

Two films, drawn live in the browser, for an investor audience: **Orbital compute** and **Three stages of the data
center**. A landing page opens them. The user's brief: "freaking awesome", "like you are driving the helicopter to
Jurassic Park", symphonic music "Mahler epic style" from open-source libraries, "way more fidelity", "no mistakes".
The earlier deck (Atlas, the stack, Anatomy, the first two scenes) was deleted at the user's request; it is in git
history up to `f49a9b7`. Do not bring any of it back.

`public/` is served as it is by Vercel. There is no build step and no bundler. Nothing outside `public/` ships.

---

## The bar: no slop

Slop is anything that looks like work but does not add information. It is the
default failure mode here and it has been the main complaint. Concretely:

**Never invent a number.** If a figure did not come from the user, a cited
source, or arithmetic on those, it does not go on the page. No "35% vs 85%"
utilisation, no "2.4× faster", no plausible-sounding percentages. If the point
needs a magnitude and none exists, express it qualitatively (a wide band vs a
narrow band) and say the size is unsettled. When a number is a placeholder, say
so in the reply — do not let it pass as fact.

**One idea per diagram.** If a diagram has three bands each making a different
argument, it is three diagrams or it is one diagram plus cut material. Cramming
reads as padding.

**One unit per row, one unit per axis.** A comparison across time must compare
the same kind of thing at each step. `~5 GW/yr → Gas + solar → 100 GW/yr` is not
a story, it is a rate, a fuel type, and a rate. Every row of a matrix declares
the dimension it measures, and holds it.

**No explainer text.** No subtitles under headings, no "what it earns" under
Revenue, no bullet lists restating the diagram, no era pills repeating the
columns. The audience is sophisticated. The diagram carries the argument; a
single line of consequence underneath is the most that is ever warranted.

**Be technical where the subject is technical.** Naming a layer "inference" is
not content. Continuous batching, paged KV cache, prefill/decode disaggregation,
speculative decoding, FP8 — that is content. Generic descriptions of technical
work are the most common form of slop in this project.

**Use real data.** Real Natural Earth geometry, not hand-drawn blobs. Real
projected coordinates for real places. Real slide images when the user supplies
them. Anything hand-faked will be spotted.

**Delete dead code in the same pass.** Replacing a diagram means removing the
one it replaced. Shadowed duplicate definitions are invisible in the UI and
still slop.

---

## Structure

- `public/index.html` — the landing page and a hash router: `#space`, `#footprint`. Old deck links
  (`#stack/dc/0`, `/4`, `/7`) still open the matching film.
- `public/films/engine.js` — `createFilm(host, film)`: renderer, camera, grade, captions, controls, music clock.
- `public/films/space.js` with `satellite.js` (the craft; also `Bag`, the geometry batcher, and `canvas`),
  `earth.js` (Earth, air, stars, orbit tracks), `starship.js` (the ship and its load), `stars.json`, `space.mp3`, `space-narrated.mp3`.
- `public/films/footprint.js` with `land.js` (sky, terrain, materials in metres, instancing, traffic, trees),
  `cloud.js` (the city and the regional campus), `campus.js` (the 1 GW campus), `hall.js` (both hall interiors),
  `next.js` (the nuclear campus; hubs and arcs on the globe), `yard.js` (robots, cars, trucks, drones),
  `footprint.mp3`.
- `public/vendor/three/` — three.js r188 as ES modules, through the import map. `public/vendor/fonts/`.
- `public/download/orbital-compute.html` — the space film as one file that opens offline. **Rebuild it after any change to that
  film**: `python3 tools/offline/pack.py`. It always opens at 1.5×, whatever speed the viewer chose before.
- `public/credits.txt` — licences. Keep it true when an asset changes.
- `tools/score/` — `orchestra.py` renders a piece (`space.py`, `footprint.py`) from CC0 samples.
- `tools/narration/` — `voice.py` records a script (`space.py`) in one designed voice (Qwen3-TTS); `narrate.py` mixes the takes over the score.
- `tools/bench/` — the test bench. Copy `dev.html` to `public/_dev.html` to use it; it must never be committed there.

## The engine

A film is `{name, shots, chapters, music, poster, grade, build()}`. **Every frame is a function of film time.**
`film.render(t)` draws exactly the frame at `t`, so anything that moves must be computed from `t`, never accumulated.
A film either flies one continuous path (`flight`, the space film) or cuts between `shots` (the footprint film):
`{id, dur, place, cam, tgt, fov, near, far, shadow:[x,y,z,half], ao, aper, exp, grade:[contrast,saturation], live, cap,
tags}`. Three or more camera points make a curve.

- `world.cut(shot)` swaps the place before light and shadow are set. A shadow map is drawn once per shot unless the
  shot is `live` or the world says it is `moving`; anything moving in another shot must not cast.
- A shot with `views` is a split frame: one camera per place, `open` / `from` name the panel that widens at the end or
  narrows at the start. A panel is a window on its place's full picture, so its pose at the join must equal the
  neighbouring shot's; it is not counted when quality is judged.
- Speed is 1×, 1.5× or 2× (a film's `rate` is its default, 1.5 for the space film; a viewer's choice, `film-rate`, is remembered); the music plays at the same rate.
- Motion blur looks 1/96 s back. It must never look back across a cut (it did once: every cut flashed for one frame).
- **Graphics memory is a budget.** The footprint film held 1.1 GB on an iPhone and Safari killed the page. One shadow map
  is handed from place to place at the cut (never one each), and on phones only (`PHONE` in `satellite.js`) shadow maps,
  large canvases and the Earth images are halved: about 280 MB. Desktop quality is not to be cut for the phone's sake.
- Quality has four tiers and only steps down at a shot change. Reduce Motion never stops a film.
- The music is the clock's partner: the score is written to the cue times. **Change a shot's length and the score must
  be re-timed and re-rendered**; the cues are listed at the top of each piece.

## Orbital compute

The wording, figures and order are the user's. Two wings facing the sun, 75 m tip to tip; one thin radiator sheet,
30 m, edge-on to the sun; an open-frame rack on each face of the sheet; nothing sticks out past the sheet, the wings or
the mast. The casings dock once and stay. Laser links are real beams between named terminals with traffic running on
them. The constellation is ~10 satellites at ~10 Tb/s, then the planet: the sun-synchronous band leads, Starlink is
lower and plainly visible, then 40 per launch · 125 KW · 5 MW · 1 GW.

**The 42-second cut** (63.5 s of film, watched at 1.5×). The user's order: "Data centers will be built in space" → reusable rockets
(`starship.mp4`, from its second 1.5, 4 s watched) → the parts → constellation and sun-synchronous orbits → **Starship Dispenser**, which
builds the 1 GW → the timeline, which ends it. The parts were cut twice ("dwell too much on it") and are 11 of the 42 seconds: do not slow
them down. **The camera must not swing**: the user rejected fast turns. It turns no faster than about 25° a second as watched; where the
view must change, the path has a `cut` (a dip through black), never a whip round. `starship.mp4` is a clip the user supplied, played at its
real speed at 1.5×; it is SpaceX's footage and needs their permission before it is public. Keep the "Sun-synchronous orbits" callout.

- **Starship Dispenser** (`starship.js`, `stage` in `space.js`): one shot with the 1 GW figures, "not completely separate". The name is
  for the chapter tracker only, never on the picture. The planet slides
  over, the ship comes in beside it, and folded satellites leave a slot under the nose and shrink into the ring, which fills to 1 GW. Twenty
  are drawn, well apart ("too much too close to each other"), while the chart fills with 40 marks. The first one drifts forward and unfolds
  into the open satellite. The satellites cast no shadow: on the hull it read as camouflage. From here to the end the eye stands
  beside the ship in metres and only the sky is seen from planetary distance, so the ship, the planet and the chart share a frame without a
  cut; `stage` places all three for any shape of window.
- **Timeline**: the user's own estimates: 2027 pilot, then 0.5, 1.5, 4 and 8 GW in 2028 to 2031. Years run left to right on every
  screen, phones too ("timelines we do w x axis horizontal"), evenly spaced, bars to one scale, marked
  "Our estimates". On the right, where the 1 GW figures stood, never
  across the page; the Earth stays on the left. Time on the x axis, "Cumulative GWs" on the y axis, both axes in one type size: running totals, not added per year. Musk's targets (1, 10, 100 GW a year) were tried and rejected: "100gw is not happening". Do not bring them back.

**This cut is silent for now** ("ignore audio"): `space.mp3` and `space-narrated.mp3` belong to the earlier 157 s cut and must be re-timed before `music`
goes back into `space.js`.

**Narration** (this film only; the other film is music alone). An American voice, never British: "this is American
technology fair and square". A deep, warm narrator telling a story about what is on screen, in whole paragraphs, never
clipped slogans; the first voice (Kokoro) and its script were rejected as "dogshit". The argument is the user's:
not a campus in space, and **one satellite is not a data center**: about ten, linked by laser and working as one, are;
closer than people think, the parts are mostly solved and here is what they are, no harder than Starlink, pilots in 2027,
thousands as Starship flies more often. Opinions are worded as opinions ("we think"), plans as plans. `space-narrated.mp3` is the score and the voice in one mix; the Narration switch crossfades to `space.mp3`. The
lines and their times are in `tools/narration/space.py`; change a shot and they must be re-timed.

## Three stages of the data center

SIMPLE · ONE IDEA AT A TIME · NO DUMB WORDING. Three full-size places in metres, never models on a table.

- **All three first, then one at a time.** The user: "show all together ... then you clearly delineate the 3 stages"; cutting
  straight from place to place "killed that clarity". The film opens on a split frame, the three places live side by side
  (stacked on an upright phone), and names them one by one with their rows. Each stage opens out of its own panel to fill
  the screen; between stages the frame closes back to the three (`to-today`, `to-agi`). The close is the same frame.
  Every column has the same rows; rack density always last. The marker top right always says which stage you are in.
- **Cloud** — blue hour, one overview only: carrier hotel, colocation facility, regional cloud campus. 4–8 kW. No
  separate stops for the metro sites or the power.
- **Today** — late sun. The user's site plan: 1400 × 900 m, four buildings of four halls, 34 × 35 MW gas turbines, a
  345 kV substation, 120 battery containers. "ESS batteries", never BESS. Halls read 1 to 4 from left to right. No
  labels for cold aisle, hot aisle or cooling units.
- **AGI** — global inference on the real Earth (no city labels) → orbital compute (title only) → training campus
  5–10 GW ("Per campus" was cut) → nuclear power (never a reactor count) → 1 MW racks (Rubin Ultra, Feynman, 800 V DC
  through solid-state transformers, one quick mention) → physical AI (humanoids like Optimus, cars like a Model 3 and
  a Zeekr van; boxes were rejected as "ridiculous").

Figures are the user's. Building shapes, towns, hub sites, arcs, orbit planes and the 5–10 GW campus plan are
illustrative.

## Visual language

Dark, serious, photographic. Type sits on the picture, not in cards. Era colours are fixed: grey past, amber today,
cyan future. Not: neon, glass panels, fake readouts, colour names in captions, narration as on-screen text, lens dirt.

---

## Working method

**Look at the frames before claiming anything.** From the scratchpad, with `public/` served on port 4321:

```
node ff.js out 1280 720 1 5,18,26 footprint     exact frames (width height tier times film)
python3 sheet.py sheet.png 2 out/*.png          a contact sheet
node cuts.js footprint                          first frames after every cut; ~1 level is normal, 5+ is a flash
node burst.js out.json footprint 0.5 191 4.7 1280 720     flicker and popping, five consecutive frames at a time
```

The container has no GPU: it cannot tell you the frame rate on a real machine, and nobody here can hear the music.
Say so. Also test real playback from the landing page: play, space, arrows, mute, chapters, the ending, back; Reduce
Motion; a phone-sized window; a short, wide window.

Report honestly. Say which figures are illustrative. If the user reports something that is already fixed, check the
running page, then point at the version in the footer: their proxy caches hard.

## Deploy

Production tracks **`master`**. Commit → push the feature branch → fast-forward `master` → push. Bump the `.ver` string
in the footer on every deploy. Never run `pkill` in the same command as a commit.
