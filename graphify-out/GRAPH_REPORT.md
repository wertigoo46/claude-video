# Graph Report - claude-video  (2026-11-30)

## Corpus Check
- 22 files · ~32,858 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 288 nodes · 395 edges · 18 communities (15 shown, 3 thin omitted)
- Extraction: 85% EXTRACTED · 15% INFERRED · 0% AMBIGUOUS · INFERRED: 58 edges (avg confidence: 0.85)
- Token cost: 83,237 input · 0 output

## Community Hubs (Navigation)
- 3D Studio Kit (props, camera)
- Dizzo Studio Docs & Workflow
- Two Moons Example
- HyperFrames Package Config
- Render Pipeline (render.js)
- Voice Transcription & Timing
- Dizzo 3D Character & Poses
- Dreams Example
- Road to WW2 Example
- 2D Dizzo Guy Rig
- Studio3D Package Config
- 2D Rig Test Copy
- Dizzo Logo Asset
- Cap Logo (lib)
- Cap Logo (test copy)
- YouTube Encode Script

## God Nodes (most connected - your core abstractions)
1. `setup()` - 12 edges
2. `setup()` - 12 edges
3. `D` - 12 edges
4. `studio3d/render.js` - 10 edges
5. `main()` - 8 edges
6. `setup()` - 8 edges
7. `mesh()` - 7 edges
8. `studio3d/dizzo.js (K.dizzo character)` - 7 edges
9. `align()` - 6 edges
10. `Workflow per topic` - 6 edges

## Surprising Connections (you probably didn't know these)
- `Fake voice envelope (env)` --semantically_similar_to--> `Lip-sync envelope (envelope.json, served as K.ENV)`  [INFERRED] [semantically similar]
  videos/00-character-test/index.html → CLAUDE.md
- `DizzoGuy (lib/dizzo-guy.js, create + G moves)` --semantically_similar_to--> `studio3d/dizzo.js (K.dizzo character)`  [INFERRED] [semantically similar]
  videos/00-character-test/index.html → CLAUDE.md
- `Word-timed Marker captions (words/groups)` --semantically_similar_to--> `#cap italic serif caption`  [INFERRED] [semantically similar]
  videos/00-character-test/index.html → studio3d/page.html
- `studio3d/render.js` --references--> `window.KAZ_READY flag`  [INFERRED]
  CLAUDE.md → studio3d/page.html
- `#card overlay` --implements--> `Kaz overlay (HUD, italic serif captions, cards, titles)`  [INFERRED]
  studio3d/page.html → CLAUDE.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Dizzo 3D production pipeline (transcribe, shots, render, encode)** — claude_tools_transcribe, claude_shots_js, claude_studio3d_render, claude_youtube_encode [EXTRACTED 1.00]
- **Automatic lip-sync data flow (transcribe -> envelope.json/transcript.json -> render.js -> /voice.js -> D.talk)** — claude_tools_transcribe, claude_lip_sync_envelope, claude_transcript_words, claude_studio3d_render, studio3d_page_voice_js, claude_dizzo_poses [INFERRED 0.85]
- **Kaz overlay DOM layer** — studio3d_page_hud, studio3d_page_caption, studio3d_page_card, studio3d_page_title, claude_kaz_overlay [INFERRED 0.95]

## Communities (18 total, 3 thin omitted)

### Community 0 - "3D Studio Kit (props, camera)"
Cohesion: 0.09
Nodes (14): coin(), crowd(), house(), indoor(), lights(), mesh(), mountain(), outdoor() (+6 more)

### Community 1 - "Dizzo Studio Docs & Workflow"
Cohesion: 0.10
Nodes (32): 3D Kaz look (low-poly flat-shaded three.js), Dizzo Guy (bald ink-style man, black cap, yellow shirt, dark shorts), Dizzo logo (assets/dizzo_logo.png), K.D poses (reset, idle, talk, brows, wave, point, flex, curl, squat, rep/reps), Dizzo YouTube video studio, Props: K.gym, K.dumbbell, K.barbell, K.bench, K.rack, Earlier 2D HyperFrames rig (lib/, unused), Kaz overlay (HUD, italic serif captions, cards, titles) (+24 more)

### Community 2 - "Two Moons Example"
Cohesion: 0.15
Nodes (18): B, beach(), bird(), calendarTex(), CAM_A, CAM_B, drawMoon(), fox() (+10 more)

### Community 3 - "HyperFrames Package Config"
Cohesion: 0.10
Nodes (22): author, bugs, url, dependencies, @fontsource/anton@^5.3.0, @fontsource/permanent-marker@^5.3.0, hyperframes@^0.9.94, description (+14 more)

### Community 4 - "Render Pipeline (render.js)"
Cohesion: 0.09
Nodes (16): args, audio, die(), ENV, files, fs, http, outName (+8 more)

### Community 5 - "Voice Transcription & Timing"
Cohesion: 0.17
Nodes (8): align(), args(), by_pauses(), by_whisper(), duration(), main(), pauses(), words()

### Community 6 - "Dizzo 3D Character & Poses"
Cohesion: 0.12
Nodes (8): bench(), dizzo(), dumbbell(), gym(), D, logoCanvas(), logoMat(), rack()

### Community 7 - "Dreams Example"
Cohesion: 0.16
Nodes (17): B, BED, bedroom(), brain(), chart(), dream(), hallway(), HEAD (+9 more)

### Community 8 - "Road to WW2 Example"
Cohesion: 0.18
Nodes (18): B, board(), border(), city(), crowdOf(), drab, govBuilding(), label() (+10 more)

### Community 9 - "2D Dizzo Guy Rig"
Cohesion: 0.16
Nodes (5): create(), blinkAt(), mouthAt(), render(), svgTemplate()

### Community 10 - "Studio3D Package Config"
Cohesion: 0.15
Nodes (14): playwright, three, dependencies, three@0.160.0, description, license, name, peerDependencies (+6 more)

### Community 11 - "2D Rig Test Copy"
Cohesion: 0.16
Nodes (5): create(), blinkAt(), mouthAt(), render(), svgTemplate()

### Community 12 - "Dizzo Logo Asset"
Cohesion: 0.50
Nodes (5): Barbell Icon (black bar, black and orange-red plates), Brand Palette (yellow background, near-black, orange-red accent), Dizzo (fitness channel brand), Dizzo Logo (brand mark), Lowercase 'dizzo' Wordmark (black geometric sans-serif)

### Community 13 - "Cap Logo (lib)"
Cohesion: 0.50
Nodes (5): Barbell Icon (black bar, black and orange-red plates), Dizzo Fitness Channel Brand, Dizzo Cap Logo (barbell + 'dizzo' wordmark), 'dizzo' Lowercase Black Wordmark, Dizzo Yellow Brand Background

### Community 14 - "Cap Logo (test copy)"
Cohesion: 0.60
Nodes (5): Barbell Icon (black and orange plates), Dizzo Brand, Dizzo Cap Logo (cap_logo.png), "dizzo" Lowercase Wordmark, Yellow / Black / Orange Brand Palette

## Ambiguous Edges - Review These
- `YouTube fetch blocked (302 to Google sorry page)` → `Dizzo YouTube video studio`  [AMBIGUOUS]
  yt.html · relation: conceptually_related_to

## Knowledge Gaps
- **8 isolated node(s):** `YouTube fetch blocked (302 to Google sorry page)`, `Brand Palette (yellow background, near-black, orange-red accent)`, `Lowercase 'dizzo' Wordmark (black geometric sans-serif)`, `Dizzo Yellow Brand Background`, `'dizzo' Lowercase Black Wordmark` (+3 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 130 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Are the 3 inferred relationships involving `studio3d/render.js` (e.g. with `videos3d/<NN-slug>/shots.js` and `window.KAZ_READY flag`) actually correct?**
  _`studio3d/render.js` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `YouTube fetch blocked (302 to Google sorry page)`, `Brand Palette (yellow background, near-black, orange-red accent)`, `Lowercase 'dizzo' Wordmark (black geometric sans-serif)` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `3D Studio Kit (props, camera)` be split into smaller, more focused modules?**
  _Cohesion score 0.08712121212121213 - nodes in this community are weakly interconnected._
- **Should `Dizzo Studio Docs & Workflow` be split into smaller, more focused modules?**
  _Cohesion score 0.1028225806451613 - nodes in this community are weakly interconnected._
- **Should `Two Moons Example` be split into smaller, more focused modules?**
  _Cohesion score 0.14666666666666667 - nodes in this community are weakly interconnected._
- **Should `HyperFrames Package Config` be split into smaller, more focused modules?**
  _Cohesion score 0.09881422924901186 - nodes in this community are weakly interconnected._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `YouTube fetch blocked (302 to Google sorry page)` and `Dizzo YouTube video studio`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._