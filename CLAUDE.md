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
- Render profile (`studio3d/optimize.js`, approved after the A/B test in `rendering-demo/`): render.js defaults to the
  **optimized** profile: supersampling 1.5, lens pass at output resolution, light-aware shadow culling (≈1.55× faster,
  SSIM ≥ 0.99). Don't pass `KAZ_SS=2` any more. `KAZ_PROFILE=original KAZ_SS=2` renders exactly the old way. render.js
  prints the active profile on its first line.

## Workflow per topic
1. User gives a topic → write the script (3–4 min ≈ 480–600 words spoken). Hook in first 10 s,
   subscribe calls to action (early soft ask ~30 s, mid-video, strong ending), open loops.
   Then STOP and wait for the voiceover.
2. User uploads MP3/WAV → `python3 tools/transcribe.py <audio> videos3d/<NN-slug>/`
   (faster-whisper word timings + lip-sync envelope + voice.wav). Cut points from word timings.
3. Write `videos3d/<NN-slug>/shots.js`. Lip-sync is automatic: render.js loads the folder's `envelope.json`
   as `K.ENV` (and `transcript.json` as `K.WORDS`), and `D.talk(g, st + t)` uses it. Don't paste the envelope.
   QC: `node studio3d/render.js videos3d/<slug> --stills --at 0.7 --size 1920x1080`.
4. `node studio3d/render.js videos3d/<slug> --size 1920x1080 --audio videos3d/<slug>/voice.wav --out render.mp4`
   (run in background; ~10 s render per 1 s of video).
5. `tools/youtube_encode.sh videos3d/<slug>/out/render.mp4 "<Title>" "videos3d/<slug>/<Title>.mp4" videos3d/<slug>/voice.wav`
   → 1440p H.264 (YouTube gives 1440p uploads its better codec), CRF 21 (~65–70 MB per 4 min),
   AAC 192k, title metadata. Send the file to the user. Videos are not committed.

## Malay TikTok mystery/horror series (Basikal Merah, Bilik Atas, …): hook formula
The user wants this for every future script, so viewers can't scroll away. Write each script like this:
1. **Cold open (0–4 s):** start with the episode's most shocking line, before the series title.
   Use a secret, a contradiction or an impossible detail.
   Say "<Siri>. Episod N." only after that line.
2. **Answer last episode's cliffhanger fast (by ~15 s).** Each answer opens a bigger question.
3. **Re-hook every 5–8 s.** End each beat on an open loop. Examples:
   - "Tapi tu bukan rahsia paling besar."
   - "Ada orang sampai dulu."
   - A promised line ("Dia cakap satu ayat… yang buat aku meremang") that pays off a few seconds later.
   - A callback twist to an earlier episode.
   - A fake ending followed by "Tapi malam tadi…".
4. **Line style:** short lines, in the pattern tease → pause → reveal. Ellipses mark the voice pauses, which are the cut points.
5. **Ending:**
   - Series episode: end on a question cliffhanger.
   - Final episode: give closure, then one last chill, then a comment question ("Kalau kau jadi…?").
6. **Length:** about 150–185 words (~1:30–1:50).
7. **Delivery:** put the script in a ```text block, then add a short hook timeline. Stop and wait for the voiceover.

In the video, support the hooks:
- The first frame is the hook visual, not a title card.
- Put on-screen text of the hook line in the first second.
- Hard cut on every re-hook line, with a soft hit (never harsh).
- Music tension rises toward each reveal and drops to near silence just before the big ones.

## Special Jumaat (Malay TikTok doa video, weekly): script formula
Use this only for Special Jumaat videos. Do not use it for the mystery or drama series.
1. **Hook (0–5 s): an everyday problem.** Open with a real money or life struggle, not the doa
   (e.g. "Gaji habis sebelum hujung bulan… rezeki tetap tersekat.").
2. **Friday urgency right after.** "Dan hari ni Jumaat… ada satu saat, doa tak ditolak."
   Then an open question: "Jadi doa apa yang patut kau baca?"
3. **The doa's source and a second open loop.** Name the doa, its surah and ayat or riwayat,
   and give one striking fact. End on a tease, e.g. "Tapi ayat pertamanya… bukan minta harta."
4. **Signpost before the recitation:** "Ini doanya. Dengar betul-betul… dan ikut baca dalam hati."
   Then the Arabic as an easy transliteration for the voice generator, then "Maksudnya…" with the translation.
5. **The lesson most people miss:** "Perasan tak? …" answers loop 2.
   Keep it to the Quran or hadith text, with no disputed tafsir details.
   If the doa is specific to a prophet, say what we take from it: the adab, not the same request.
6. **Answer loop 1 near the end:** "Bila saat mustajab tu? Ramai ulama kata… di hujung waktu Asar, sebelum Maghrib."
7. **Practical step for today, then a soft ending.**
   - Practical step, e.g. "Petang ni, istighfar dulu. Kemudian baca doa ni."
   - Soft ending: "Tulis "Amin" di komen… dan kongsi dengan kawan yang…"
8. **Keep it short after the doa** (user, from Doa Nabi Musa: "kalau aku pun dah skip"). Steps 5–7 together take at most
   5 short lines: one "Perasan tak?" line, one payoff line, the saat mustajab, the practical step, the "Amin" ending. No retelling.
9. **Length:** about 130–150 words (~1:15–1:25). Short lines, with ellipses at the voice pauses.
10. **Visuals:**
   - Never depict prophets, sahabat or any religious figure. Tell their part through objects, light, places and nature.
   - Show the practice through an ordinary modern person.
   - When the doa is recited, put up a full Arabic and transliteration card, and drop the music to near silence.

## TikTok captions (all Malay TikTok videos)
When the user asks for a caption, keep it to 100 characters at most (huruf, not words), hashtags and emoji included.

## TikTok thumbnails (all Malay TikTok videos; user, from Doa Nabi Musa)
- Premium, high effort: a 3D plate rendered for the cover, a cinematic grade with glow, and engraved metal type (see `videos3d/28-doa-nabi-musa-jumaat-thumb/thumbpost.py`).
- Keep every line of text inside TikTok's centre 3:4 crop (y 240..1680 on 1080x1920), with comfortable margins (about y 400..1520, wide side margins).
- Make the viewer curious: never show the answer (the doa, the twist) on the cover; ask the question instead ("Doa apa ni?").
- Never write "di TikTok" (or any "TikTok" wording) on thumbnails or posters (user, from Menantu Ep4). Use lines like
  "TAYANGAN HARI INI", "TONTON SEKARANG" or "ESOK · 12 TENGAH HARI".
- Every episode's poster and thumbnail must look different from the last ones (user, from Menantu Ep4). Never reuse the previous
  episode's template with new text: change the concept (e.g. a keyed cast line-up vs one full 3D scene), the layout, the colour grade
  and the type treatment. Keep only the series title recognisable.

## Malay drama series (Menantu Yang Dihina and later): script formula (user, from Menantu Ep3)
Use this for every new drama episode script.
1. **Cold open from near the end (0–10 s):** open with a shocking scene from late in the episode (a flash-forward), plus a promise
   that pays off near the end (e.g. "Arif bisik satu benda… lagi teruk dari dua juta."). Viewers stay to reach that scene.
   Then "<Siri>. Episod N."
2. **Right after the title, continue exactly where the last episode ended**, so it doesn't feel fast-forwarded. Recap the last
   cliffhanger in one or two lines (who did what), so new viewers follow too.
3. **Clear and detailed:** say who speaks and what they do ("Mak angguk.", "Arif hulur sekeping surat."), one beat per line.
4. **The villains' mouths:** give Mak and Arif many specific, cruel, sarcastic lines that make viewers furious.
   Follow the series rules: Izzah is never really evil, only tricked or slow.
5. **Re-hooks:** a false relief that turns ("Lambat, Din. Lambat."); the cold-open scene arrives late, then the promise pays off.
6. **Ending:** stack humiliations, then a new threat with a deadline ("Esok… Mak suruh Izzah sign satu lagi."), then a closing question.
   No forced comment ask.
7. **Length:** about 250–300 words (~2:00–2:30).
8. **Delivery:**
   - The whole script in ONE ```text block, easy to copy.
   - Save `script.txt` (clean, for captions) and `script_voice.txt` (for the voice generator).
   - In the voice version, write expressions as plain spoken sounds inside the lines, never bracket tags. Examples:
     "Hahaha!", "Hehe…", "Heh… heh…", "Haihhh…", "Hmph!", "Huh…", "Ish ish ish…", "Errr…", "Emm…", "Psst…", "hiks…".
   - Give the voice version as one copyable block too. Stop and wait for the voiceover.

## Malay drama series characters (Menantu Yang Dihina and later): look rule
- Main cast look is in `videos3d/menantu-yang-dihina-series.md`: the simple face from the earlier drama (Driver Grab), not the DETAIL face,
  with the Driver Grab hair model.
- Music: background music that suits each scene, all the way through. No "wo wo wo" sounds (no synthesised crowd chatter, wobbly beds or drones).
- Extras (public, staff, guests) use the same concept but are not copies. Vary faces, hair, skin and clothes by my own taste.
- Follow each race's own features and dress, from reference photos I look up myself:
  - Malay: Malay design.
  - Chinese and Indian: their own design.
  - Chinese and Indian women: free hair, as neat as possible.
- Extras' hair: my own designs, never the same as a main character's hair.

## Every new video: richer, reference-based environments (user rule, from Menantu Ep2)
- Before building sets, look up reference photos myself (web search, then download and view them) for every place, object, texture and look in the episode.
- Use them to add environment detail: real textures (carpet, songket, tiles, steel, wood, fabric), more set dressing and props,
  and extra objects the references show. The video should feel lived-in, not empty.
- Keep a short `REFERENCES.md` in the episode folder: what I looked up, the source pages and what I took from each.

## Every video: quality rules (user, from Menantu Ep2)
- **QC every clip before sending** (user, from Menantu Ep4). Before any video goes to the user, check every rendered shot:
  frames from the start, middle and end of each shot, plus every laugh or gesture moment. Look for:
  - faces hidden by props, heads or tudung;
  - characters passing through doors, gates, furniture or each other;
  - broken or unmatched set pieces (gates, walls);
  - odd hands and arms (phone calls, hand-overs);
  - laughs that don't match the mouth, or audio that spills over a cut.
  Fix everything, re-render, QC again, then send.
- **Textures:** use the hand-painted texture painters in `studio3d/tex_recipe.js` (`PR.planksHD`, `beamHD`, `stoneHD`, `cobbleHD`,
  `roofHD`, `grassHD`, `facadeHD`, `plasterHD`; MIT, from mromidev/claude-animated-shorts) on floors, wood, walls, roofs, paving and
  house fronts, not flat colours. See `texOn`/`homeTex`/`hallTex` in `videos3d/26-menantu-yang-dihina-2/kit2.js` for how to apply them.
- **Characters never pass through each other** (user, from Menantu Ep3). Whispers, cheek pats, hand-overs and people sitting side by
  side keep a real gap between heads, bodies and arms. Check every shot with the collision probe, not only by eye.
- **Seated characters sit ON the seat, never sunk into it.** Pass the real cushion top to `seat6(p, x, z, ry, top)` (sofa .55,
  banquet chair .48), and check every sitting shot in the QC stills (thighs on top of the cushion, no hips inside it).
- **No "woo woo woo" sounds, ever.** That means:
  - no synth pads that swell or pulse;
  - no tremolo or wobble beds;
  - no synthesised crowd voices or drones.
  Use proper music: real piano, strings, orchestra and percussion cues. Look at a cue's caption and its spectrogram before using it. Avoid captions with synth, ambient, drone, haunting or ethereal.
- **Content ID:** the cc0-music-captioned cue shard 159 row 7 is Rafael Krux "Rulers of Our Lands" and gets YouTube claims: never use it.
  Dataset tracks can be registered by others, so for new cues prefer original music written with `tools/vsco.py`
  (real CC0 orchestra samples; examples: Ep1 `kitchen_cue.py`, Ep2 `hall_cue.py`).
- **Pictures in frames, posters and screens must show the real cast as they look in the video.** Render them from the 3D characters
  (`charPhoto()` in Ep2 kit2.js renders the models into a texture). Never draw stand-in faces on a canvas.
