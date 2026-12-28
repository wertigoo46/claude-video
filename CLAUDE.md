# Dizzo YouTube video studio

Long-form (16:9) fitness explainer videos for the **Dizzo** channel, starring the Dizzo Guy:
a bald, muscular ink-style man in a black cap with the Dizzo logo (`assets/dizzo_logo.png`),
yellow Dizzo shirt, dark shorts.

## Style: 3D Kaz look (current)
Low-poly flat-shaded three.js scenes, filmed by `studio3d/render.js` (copy of the 3d-kaz skill
studio, patched to load `studio3d/dizzo.js` and use /opt/pw-browsers/chromium).
- Character: `K.dizzo()` — bald, black cap with the Dizzo logo (drawn on canvas), yellow shirt,
  dark shorts, elbows + knees. Poses in `K.D`: reset, idle, talk (lip-sync from envelope), brows,
  wave, point, flex, curl, squat, rep/reps (rep cycles + counter). Props: `K.gym()` set,
  `K.dumbbell()`, `K.barbell()`, `K.bench()`, `K.rack()`. Call `D.reset(g)` first in every update.
- Kaz overlay: HUD (left REPS/value, right MUSCLE/status), italic serif captions (script verbatim,
  two lines), cards and titles. Slow dolly moves, one subject per shot, cuts in voice pauses.
- Test: `videos3d/00-character-test/shots.js`. Earlier 2D HyperFrames rig kept in `lib/` (unused).

## Workflow per topic
1. User gives a topic → write the script (3–4 min ≈ 480–600 words spoken). Hook in first 10 s,
   subscribe calls to action (early soft ask ~30 s, mid-video, strong ending), open loops.
   Then STOP and wait for the voiceover.
2. User uploads MP3/WAV → `python3 tools/transcribe.py <audio> videos3d/<NN-slug>/`
   (faster-whisper word timings + lip-sync envelope + voice.wav). Cut points from word timings.
3. Write `videos3d/<NN-slug>/shots.js`. Lip-sync is automatic: render.js loads the folder's `envelope.json`
   as `K.ENV` (and `transcript.json` as `K.WORDS`), and `D.talk(g, st + t)` uses it. Don't paste the envelope.
   QC: `node studio3d/render.js videos3d/<slug> --stills --at 0.7 --size 1920x1080`.
   Max quality: `--ss 2` (2x supersampling, lanczos down). Split a long render over processes with
   `--shots a,b,c --noconcat`, then run once more with `--shots 0 --audio ...` to film shot 0 and join all parts.
   dizzoHD feet sit on the floor (sole bottom y ≈ 0.002); floor decals (rugs) must be planes ≤ 0.002 high.
4. `node studio3d/render.js videos3d/<slug> --size 1920x1080 --audio videos3d/<slug>/voice.wav --out render.mp4`
   (run in background; ~10 s render per 1 s of video).
5. `tools/youtube_encode.sh videos3d/<slug>/out/render.mp4 "<Title>" "videos3d/<slug>/<Title>.mp4" videos3d/<slug>/voice.wav`
   → 1440p H.264 (YouTube gives 1440p uploads its better codec), CRF 21 (~65–70 MB per 4 min),
   AAC 192k, title metadata. Send the file to the user. Videos are not committed.

## What If shorts (TikTok, 9:16, HD smooth look)
- `K.config({ hd: true })` = smooth shading, rounder kit primitives, rim light, smooth planets.
  Character: `K.dizzoHD()` (normal build, no muscles; same parts so every `K.D` pose and lip-sync works;
  options `shirt`, `shorts`, `pants`, `skin`, `shoes` (orange), `soles` (black), `watch` (black, left wrist; false = none), `logo`, `palette`).
- Brand (chosen): logo `orbitSpiralClean` ("dizz" + ringed spiral planet, "WHAT IF?" under it) in palette
  `oren3` = white wordmark, orange ring + WHAT IF?, orange shirt. These are the dizzoHD defaults; the logo is
  printed large on the cap. Flat PNG for thumbnails: `assets/dizzo_whatif_logo.png`. Other designs/palettes
  live in `K.LOGOS` / `K.PALETTES` (`videos3d/00-logo-test`). Test: `videos3d/00-whatif-hd-test/shots.js`.
- Rendering at `--size 1080x1920` switches the overlay to the portrait layout (text clear of TikTok's UI).
- Props for What If sets: `studio3d/whatif.js` (snowfall, snowy/blueHour sets, houses with lit windows, lamp posts,
  KL twin towers + KL tower, Malaysian flag, clock hall, fan, thermometer, shop, veg stall, durian/palm/paddy,
  mosquito, sun, flood water, up arrow, fish, frog, larva, swallow bird, bat, dragonfly, fireflies, moon,
  kampung house on stilts, coconut tree, mosquito coil, lotion, electric racket, night skyline with switchable
  windows, star dome + milky way, phone (battery/WiFi screen), fridge, aircond, candle, flats with roof tank + pump,
  sink, pot on gas stove, hand fan, water jug; mamak set: shoplot row with roller shutters, `mamakShop` (fluorescent tubes,
  lauk counter, roti station, wall TV with live football, ceiling fans), plastic chairs/stools, mamak table, teh tarik +
  pour stream + puddle, roti canai, maggi goreng, nasi lemak, steam, conbini, bread pack, motorbike + helmet, scarf,
  group-chat phone, wall clock, auto-fitting `fitSign`; ayam gepuk set: `lumpy()` organic noise mesh, `ayamGepukSet` (rattan plate,
  banana leaf, rice + shallots, smashed chicken + sambal, tempe, tauhu, ulam, lime, sambal/soup bowls, teh o ais limau), `lesung`,
  `warung` (SET A–D menu), `chili`, labelled `milkCarton`, `conbini({ milkEmpty, aisle })` with fridge wall, `shelfUnit`, `stockShop`
  (stocked open shoplot), `toiletBlock`, `chickenStall`, `kopitiamSet`, `newsTV`, `calendar`; nasi set: `riceCooker` (`.open(k)`), `tudungSaji`, `ricePlate`, `nasiLemakPlate({ rice })`, `potatoStall` (`.price(n)`), `breadShelf({ empty })`, `kopiah`, `pedestal`, `lightBeam`; `clockHall({ snow })`; cicak set: `cicak(s)` (house gecko; `.update(t,{crawl,sway,look})`, `.tongue(k,len)`, `.blink(k)`, detachable `.tail`/`.tailJ`; on a wall: rotation (-PI/2,0,PI) head up, (PI/2,0,0) head down), `penyapu` (stick broom), `bus`, `cicakPoop`; street life: `powerPole` + `wire`,
  `cloud`, `pottedPlant`, `busStop`; teh tarik set: `envLight(scene)` (image-based reflections for chrome/porcelain/liquids), `basin` (pedestal
  basin, chrome lever tap; `.spout`, `.lever`, `.fill(k,color)`), `liquidStream(color,{r,clear})` (wobbling pour, `.set(a,b,on,t)`), `foam(r,n)`, `splash`,
  `showerHead(h)` (`.head`), `waterHeater`, `baldiGayung`, `toothbrush`, `toothpaste`, `drinkGlass('tea'|'water'|'empty')`, `bathDoor` (`.open(k)`,
  `.leak(k)` light under the door), `antSwarm(points,{count,spread,size,wall})` (instanced ants walking a path), `spikyHair`, `tooth` (in a gum,
  `.decay(k)`), `jawBandage`, `hydrant` (`.update(t,on)` spray), `cashStack`, `sparkles`). `dizzoHD({ longSleeves })`; `personHD` with a tudung wears long sleeves automatically. Every extra character is smooth too: `K.crowd()` / `K.personHD()` in HD
  mode (varied skin, hair, long hair, tudung, trousers). A shot's `caption` may be a function of time
  (`lines(st, [[absTime, text], ...])`) so long lines switch on the word and stay two lines.

- `studio3d/world.js` (ep12+): `K.rig` realistic camera (`move`, `orbit`, `handheld`, `impact`, `whip`, `focus`, eased),
  `K.petronasHD` (reference-accurate twin towers: star plan with lobes, setbacks, drum crown, ring-ball pinnacle, skybridge on arch legs,
  bustles; `klccPark` uses it), `K.earth({ klUp, cut, hl })` (Natural Earth texture from `tools/make_earth.js` → `assets/earth/`, needs
  `K.PRELOAD = K.PRELOAD_EARTH`; layered wedge cutaway to scale, pins, `K.beam`), `K.tunnel` (zones soil/rock/mantle/outer/inner, scroll,
  streaks), `K.depthRing`, `K.digSite` + `K.excavator`, `K.cutGround(scene, [[x,z,r]])` (holes in ground planes), `K.kolaCap`, `K.sunBall`,
  `K.amazonSet` (kapok, heliconia, bromeliads, tree ferns, toucan, morpho, river, Andes mist), `K.workerKit`. Textures: `K.PRELOAD` urls
  under `/assets/` or `/proj/` are loaded before shots run, then `K.img(url)`. Hair/tudung use `K.hairMat` / `K.fabricMat`.

## What If standard (the user's defaults — apply every time, they will say if they want something extra)
1. **Title**: user gives a title (or asks for a title analysis: ~10 ideas scored on curiosity, Malaysian
   relevance, comment bait, 3D visual, risk; recommend top 3). Malay audience, casual BM.
2. **Script**: ≤ 50 s (≈ 110–120 words), one copy-paste code block, hook in the first 3 s, an open loop,
   rise/fall of emotion, ending question for comments + "follow Dizzo untuk What If seterusnya". Then STOP.
   **Retention (no-scroll) structure — every script, the viewer must keep wondering until the end:**
   - 0–2 s: start mid-action with a shocking line or visual, no intro and no "hai korang".
   - 2–5 s: plant the BIG open loop (a mystery promised for the end, e.g. "tapi hari ke-7, benda paling
     pelik jadi…") and show a mystery visual (covered object, silhouette, HUD value "?"); pay it off
     only in the last ~8 s.
   - Every 5–7 s a micro-loop: each beat ends on a turn ("tapi…", "yang ni lagi teruk…", "dan masa
     tu lah…") and escalates bigger than the last; a visible progress device (Hari 1 → 7, counter) so
     viewers want to see the final number.
   - Payoff = a twist, not just more of the same; then the comment question and follow line, short.
   - Last line/visual loops back to the first shot so the video replays seamlessly.
   Visuals: a new shot or punch-in every 2–3 s, no static shot over 4 s, the HUD value as a live
   mystery (e.g. "?" until the reveal).
   Reference script with this structure: `videos3d/06-nasi-hilang/script.md` (use it as the model).
   **Voice format**: the user voices scripts with Google AI TTS, which reads bracket tags aloud. Never write
   `[excited]`, `[whispers]`, `[laughs]` etc. Carry emotion in the words: punctuation, "…" pauses, "Hahaha!", "Hehe…",
   "Haaa?!", "Eh, eh…". Optionally add one plain style line under the block for the TTS style box.
3. **Voice** → `python3 tools/transcribe.py <audio> videos3d/<NN-slug>/` → `shots.js` at 1080x1920:
   ~15–17 shots cut on voice pauses, captions verbatim from the script (max 2 lines), HUD with a live value
   (e.g. SUHU) + STATUS, rich detailed sets full of props and extras (video must look full and alive),
   Malaysian landmarks/details, slow dolly moves. QC stills (`--stills --at 0.7 --size 1080x1920`), check
   framing in the narrow 9:16 frame, then full render in the background.
4. **Ending**: a clean cinematic shot (e.g. blue hour, warm lamps, lit windows, layered snow/particles, slow
   orbit, Dizzo waving). NO logo board / follow button at the end.
5. **Music**: always `assets/music/Kevin MacLeod - Aces High.mp3` (the user's fixed background track for every
   video, no need to ask; a different track only if they upload one). Mix under the voice: voice levelled first (`highpass 70, loudnorm I=-15 LRA=7`), music `volume=-9.5dB`, sidechain ducking
   (threshold .04, ratio 3, attack 30, release 400), fade in 1 s / out 1.7 s, `loudnorm I=-14 TP=-1.5`
   → voice clearly on top (−8 dB with an unlevelled voice was too quiet a voice; −16 dB music was too quiet). All of this plus the TikTok encode is one command:
   `tools/tiktok_encode.sh videos3d/<slug>/out/render.mp4 videos3d/<slug>/voice.wav <music.mp3> "<Title>" videos3d/<slug>`
   → `<Title>.mp4`: 1080x1920, 30 fps CFR, H.264 High@4.2, 2-pass ~10 Mbps (max 14), yuv420p bt709,
   AAC 256k 48 kHz, faststart (TikTok's upload standard, least re-compression). render.js already writes a
   near-lossless master (JPEG q98 frames, CRF 12). Send to the user.
6. **Thumbnail** (after the user OKs the video): a thumbnail-only hero 3D scene (not a frame from the video:
   low angle, big expressive Dizzo, landmark background, dramatic sky, an extra prop/accessory) + bold
   typography in HTML (kicker pill "APA JADI KALAU", huge 2–3 colour title with dark outline, one badge,
   one red teaser tag that keeps the open loop). Keep text inside the 3:4 grid crop (y 240–1680).
   Example: `videos3d/01-salji-malaysia/thumb/` (`shots.js` + `compose.js`) → `<Title> - Thumbnail.png`
   (render the hero still with `--stills --png`, compose to PNG: 1080x1920 lossless sRGB, TikTok cover standard).
   **Approved model (the user liked this concept, ep12): `videos3d/12-lubang-tembus-bumi/thumb/` (v2).** Make every thumbnail at least this
   punchy: dramatic worm's-eye/low hero angle, big scared/expressive Dizzo (pose with hands, huge eyes, open mouth), a landmark looming
   behind, a storm/dusk sky with one big HDR effect (lightning, fire, glow), glowing details in the foreground (e.g. magma cracks, embers),
   strong warm underlight vs cool sky. Typography: Inter Black, white line 1 + line 2 in a fire gradient with a 3D extrusion and glow,
   slight tilt (-3°), a hazard-stripe pill, a glowing rotated badge with the key number, a big red teaser tag that keeps the open loop.
   Add these effects in 3D, placed with `V(x, y, .5).unproject(cam)` so they land in free sky, not behind the title.
   **IG poster** (when asked): IG Story 1080x1920 by default, text inside the Story safe zone (y 250..1620), a movie-poster look that
   differs from the thumbnail (fonts Anton / Bebas Neue / Barlow Condensed in `assets/fonts/`), the subject popping out over the title
   (mask pass: `poster/mask/shots.js`, white-on-black, `post: null`), a fact row and a glowing release bar. Example:
   `videos3d/12-lubang-tembus-bumi/poster/` → `<Title> - Poster IG Story.png`. No clock time unless the user gives one.
7. **Caption**: one short hook line with 1–2 emoji, then exactly 5 hashtags
   (`#whatif #apajadikalau` + 2 topic tags + `#fyp`). No music licence text. Save as `<Title> - Caption.txt`.
8. **File names**: every file sent to the user carries the full video title so it is easy to find on their PC:
   `<Title>.mp4`, `<Title> - Thumbnail.png`, `<Title> - Caption.txt` (e.g. "Apa Jadi Kalau Malaysia Turun Salji
   Seminggu - Thumbnail.png"). Never send generic names like `render.mp4`, `thumbnail.jpg` or `caption.txt`.

## What If visual quality standard (approved by the user on ep11 — apply every video, no need to be asked)
The user wants every video to look like a high-quality cinematic camera filmed it, with full, lively sets and zero defects,
so it never needs a fix round after delivery. Check every point below before the full render.
1. **Cinematic camera, always on**: `K.cinematic()` right after `K.config(...)` in every `shots.js`
   (HDR render → bloom, screen-space lens flare + ghosts + halo, sun starburst that is occlusion-tested, god rays, depth
   of field auto-focused on the dolly target, lens dirt, chromatic aberration, ACES + teal/orange grade, film grain).
   Tune per shot by returning `cine: { bloom, flare, rays, star, aperture, focus, threshold, grade, sun }` from setup
   (`post: null` turns it off). Put `K.hdrSun(scene, pos)` in shots where the sun is in frame (and pass the same `sun`),
   `K.dustMotes(scene, …)` (updated with the camera) in most shots. Night scenes: lower bloom (≈ .3, threshold 1.6).
2. **Beautiful light, never flat**: warm low key light + cool sky fill + `K.envLight`; golden hour / dramatic storm
   light / dusk / blue hour moods (see `taman11` moods `golden`, `drama`, `dusk`, `storm`, `night` in
   `videos3d/11-hujan-king-crab/shots.js`). Avoid plain grey overcast unless the story needs it, then add contrast.
3. **Full, alive environments in every shot**, both foreground and background:
   - Nature: instanced grass blades `K.grassField` (wind via `K.windTime(t)`), leaf-card trees `K.leafyTree`, bushes and
     bougainvillea `K.bush(s, seed, flowers)`, rippling water `K.waterMat` (lakes, sea, puddles; `.tick(t)`), `K.fountain`, `K.hills`.
   - City: `K.klccPark(scene, {mood})` (twin towers, Suria podium, lake + fountains, paths, trees, lamps, city towers
     with lit windows, roads, Menara KL, hills), `K.cityTower`, `K.birdFlock`, `K.helicopter`, `K.dustCloud`.
   - Street life (taman): lawn verge, trees, bushes at fences, ampaian `K.clothesline`, tong sampah `K.wheelieBin`,
     motosikal in porches, `K.satDish` on roofs, `K.streetSign`, birds on wires (on the wire curve), power poles, lamps,
     parked cars. Big scenes: set `cam.near = .3; cam.far = 2600; cam.updateProjectionMatrix()` (default far is 400 and
     clips distant towers, hills and the sun).
4. **Reference for every object**: look up reference photos of each building, house, prop and small item before
   modelling. Wikimedia Commons (direct file paths) first. If it is rate-limited, use WebSearch for written descriptions
   and tell the user the sources. Never spoof user agents to get past limits.
5. **Zero defects**:
   - No clipping or poking through.
   - Feet always on the floor, including raised floors. `plantAll` / `floorAt(scene, x, z, r, soleY)` cast from the
     sole height, so jetties, stages and porches work.
   - Floor decals never z-fight: the kit's ground plane has a polygon offset.
   - No camera inside houses, trees, poles or fences, and no big object blocking the subject in the foreground.
   - Tags and text sit inside the narrow 9:16 frame, clear of the HUD.
   - Check every shot on the QC sheet, then re-check the shots you fixed.
6. **Render**: max quality `--ss 2`, split over 4 processes with `--noconcat` (staggered 30 s), rebalance when one lags
   (≈ 8–14 s per frame with the cinematic pipeline, ≈ 1.5 h for a 56 s video), then join + `tools/tiktok_encode.sh`.
7. **Reference-accurate models and textures**: for every object used in a video (buildings, props, food, vehicles,
   plants, small items), look up reference images or written descriptions first, and match the shape, proportions,
   materials and textures. Landmarks (KLCC, Menara KL, etc.) from every angle: plan shape, setbacks, facade pattern,
   skybridge, spire, podium. List the sources to the user.
8. **Hair and tudung**: smooth, neat, high-poly and soft (no stiff or blocky shapes). Tudung drape with soft folds and
   fabric sheen; long hair with flowing locks, strand texture and highlights; check them in close-up stills.
9. **Realistic camera movement** that fits each scene: eased dolly and push-in, crane, orbit, tracking/follow,
   handheld micro-shake for action, whip pans or shake for impacts, focus pulls, never a dead static frame.
10. **Upgrade every video**: each new video must look clearly better than the last. Add at least one new
    quality improvement each episode (models, textures, light, camera, effects), keep everything that was approved, and
    tell the user what was upgraded.
