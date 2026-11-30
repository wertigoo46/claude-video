# Graph Report - claude-video  (2026-11-30)

## Corpus Check
- Corpus is ~32,702 words - fits in a single context window. You may not need a graph.

## Summary
- 281 nodes · 374 edges · 18 communities (15 shown, 3 thin omitted)
- Extraction: 86% EXTRACTED · 14% INFERRED · 0% AMBIGUOUS · INFERRED: 51 edges (avg confidence: 0.85)
- Token cost: 287,701 input · 0 output

## Community Hubs (Navigation)
- 3D Studio Kit (props, camera)
- Dizzo Studio Docs & Workflow
- Two Moons Example
- HyperFrames Package Config
- Voice Transcription & Timing
- Dizzo 3D Character & Poses
- Dreams Example
- Road to WW2 Example
- Render Pipeline (render.js)
- 2D Dizzo Guy Rig
- Studio3D Package Config
- 2D Rig Test Copy
- Dizzo Logo Asset
- Cap Logo (lib)
- Cap Logo (test copy)
- YouTube Encode Script

## God Nodes (most connected - your core abstractions)
1. `D` - 12 edges
2. `setup()` - 12 edges
3. `setup()` - 12 edges
4. `setup()` - 8 edges
5. `main()` - 8 edges
6. `mesh()` - 7 edges
7. `align()` - 6 edges
8. `studio3d/dizzo.js (K.dizzo character + K.D poses)` - 6 edges
9. `create()` - 5 edges
10. `pieces()` - 5 edges

## Surprising Connections (you probably didn't know these)
- `DizzoGuy (lib/dizzo-guy.js, create + G moves)` --semantically_similar_to--> `studio3d/dizzo.js (K.dizzo character + K.D poses)`  [INFERRED] [semantically similar]
  videos/00-character-test/index.html → CLAUDE.md
- `Fake voice envelope (env)` --semantically_similar_to--> `Lip-sync Envelope (const ENV)`  [INFERRED] [semantically similar]
  videos/00-character-test/index.html → CLAUDE.md
- `Word-timed Marker captions (words/groups)` --semantically_similar_to--> `Italic serif caption (#cap)`  [INFERRED] [semantically similar]
  videos/00-character-test/index.html → studio3d/page.html
- `Script load chain (three.min.js, kit.js, dizzo.js, shots.js)` --references--> `studio3d/dizzo.js (K.dizzo character + K.D poses)`  [INFERRED]
  studio3d/page.html → CLAUDE.md
- `studio3d/render.js renderer` --shares_data_with--> `window.KAZ_READY flag`  [INFERRED]
  CLAUDE.md → studio3d/page.html

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Dizzo 3D production pipeline (transcribe, shots, render, encode)** — claude_tools_transcribe, claude_shots_js, claude_studio3d_render, claude_youtube_encode [EXTRACTED 1.00]
- **Kaz overlay DOM layer** — studio3d_page_hud, studio3d_page_caption, studio3d_page_card, claude_kaz_overlay [INFERRED 0.85]

## Communities (18 total, 3 thin omitted)

### Community 0 - "3D Studio Kit (props, camera)"
Cohesion: 0.09
Nodes (14): coin(), crowd(), house(), indoor(), lights(), mesh(), mountain(), outdoor() (+6 more)

### Community 1 - "Dizzo Studio Docs & Workflow"
Cohesion: 0.09
Nodes (25): Dizzo Guy Character, Dizzo Logo (assets/dizzo_logo.png), K.D pose library (reset, idle, talk, wave, point, flex, curl, squat, reps), Dizzo YouTube Video Studio, Gym props (K.gym, dumbbell, barbell, bench, rack), Earlier 2D HyperFrames rig (lib/, unused), Kaz Overlay (HUD, italic serif captions, cards, titles), Lip-sync Envelope (const ENV) (+17 more)

### Community 2 - "Two Moons Example"
Cohesion: 0.15
Nodes (18): B, beach(), bird(), calendarTex(), CAM_A, CAM_B, drawMoon(), fox() (+10 more)

### Community 3 - "HyperFrames Package Config"
Cohesion: 0.10
Nodes (22): author, bugs, url, dependencies, @fontsource/anton@^5.3.0, @fontsource/permanent-marker@^5.3.0, hyperframes@^0.9.94, description (+14 more)

### Community 4 - "Voice Transcription & Timing"
Cohesion: 0.17
Nodes (8): align(), args(), by_pauses(), by_whisper(), duration(), main(), pauses(), words()

### Community 5 - "Dizzo 3D Character & Poses"
Cohesion: 0.12
Nodes (8): bench(), dizzo(), dumbbell(), gym(), D, logoCanvas(), logoMat(), rack()

### Community 6 - "Dreams Example"
Cohesion: 0.16
Nodes (17): B, BED, bedroom(), brain(), chart(), dream(), hallway(), HEAD (+9 more)

### Community 7 - "Road to WW2 Example"
Cohesion: 0.18
Nodes (18): B, board(), border(), city(), crowdOf(), drab, govBuilding(), label() (+10 more)

### Community 8 - "Render Pipeline (render.js)"
Cohesion: 0.10
Nodes (12): args, audio, files, fs, http, outName, path, project (+4 more)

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
- `Dizzo YouTube Video Studio` → `YouTube fetch blocked (302 to Google sorry page)`  [AMBIGUOUS]
  yt.html · relation: conceptually_related_to

## Knowledge Gaps
- **12 isolated node(s):** `Dizzo Logo (assets/dizzo_logo.png)`, `Gym props (K.gym, dumbbell, barbell, bench, rack)`, `tools/youtube_encode.sh (1440p H.264 CRF 21)`, `HUD elements (#hl val/al, #hr status/sub)`, `Card and title overlays (#card, #title)` (+7 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 134 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **What connects `Dizzo Logo (assets/dizzo_logo.png)`, `Gym props (K.gym, dumbbell, barbell, bench, rack)`, `tools/youtube_encode.sh (1440p H.264 CRF 21)` to the rest of the system?**
  _12 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `3D Studio Kit (props, camera)` be split into smaller, more focused modules?**
  _Cohesion score 0.08712121212121213 - nodes in this community are weakly interconnected._
- **Should `Dizzo Studio Docs & Workflow` be split into smaller, more focused modules?**
  _Cohesion score 0.08994708994708994 - nodes in this community are weakly interconnected._
- **Should `Two Moons Example` be split into smaller, more focused modules?**
  _Cohesion score 0.14666666666666667 - nodes in this community are weakly interconnected._
- **Should `HyperFrames Package Config` be split into smaller, more focused modules?**
  _Cohesion score 0.09881422924901186 - nodes in this community are weakly interconnected._
- **Should `Dizzo 3D Character & Poses` be split into smaller, more focused modules?**
  _Cohesion score 0.12380952380952381 - nodes in this community are weakly interconnected._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `Dizzo YouTube Video Studio` and `YouTube fetch blocked (302 to Google sorry page)`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._