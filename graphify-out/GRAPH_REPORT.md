# Graph Report - claude-video  (2026-11-30)

## Corpus Check
- Corpus is ~32,858 words - fits in a single context window. You may not need a graph.

## Summary
- 279 nodes · 374 edges · 18 communities (15 shown, 3 thin omitted)
- Extraction: 85% EXTRACTED · 14% INFERRED · 0% AMBIGUOUS · INFERRED: 54 edges (avg confidence: 0.85)
- Token cost: 308,638 input · 5,000 output

## Community Hubs (Navigation)
- 3D Studio Kit (props & camera)
- Studio Workflow & Docs
- Two Moons Example Shots
- Root npm Package (HyperFrames)
- Render Pipeline (render.js)
- Voice Timing & Lip-sync
- Dizzo 3D Character & Poses
- Dreams Example Shots
- Road to WW2 Example Shots
- 2D Dizzo Rig (lib)
- Studio3D npm Package
- 2D Rig Copy (character test)
- Dizzo Logo Asset
- Cap Logo (lib)
- Cap Logo (character test)
- YouTube Encode Script

## God Nodes (most connected - your core abstractions)
1. `D` - 12 edges
2. `setup()` - 12 edges
3. `setup()` - 12 edges
4. `setup()` - 8 edges
5. `main()` - 8 edges
6. `mesh()` - 7 edges
7. `align()` - 6 edges
8. `create()` - 5 edges
9. `pieces()` - 5 edges
10. `board()` - 5 edges

## Surprising Connections (you probably didn't know these)
- `DizzoGuy.G gestures (jumpIn, wave, point, flex, curl)` --semantically_similar_to--> `K.D pose library (reset, idle, talk, wave, point, flex, curl, squat, reps)`  [INFERRED] [semantically similar]
  videos/00-character-test/index.html → CLAUDE.md
- `Fake voice envelope (sine-based test)` --semantically_similar_to--> `Lip-sync envelope (envelope.json as K.ENV, transcript.json as K.WORDS)`  [INFERRED] [semantically similar]
  videos/00-character-test/index.html → CLAUDE.md
- `Word-timed grouped captions` --semantically_similar_to--> `#cap caption, #card, #title overlays`  [INFERRED] [semantically similar]
  videos/00-character-test/index.html → studio3d/page.html
- `2D character test composition (GSAP, 9 s)` --implements--> `Earlier 2D HyperFrames rig (lib/, unused)`  [INFERRED]
  videos/00-character-test/index.html → CLAUDE.md
- `DizzoGuy.create (2D rig instance)` --implements--> `Dizzo Guy (channel character)`  [INFERRED]
  videos/00-character-test/index.html → CLAUDE.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Dizzo video production pipeline** — claude_workflow_per_topic, claude_transcribe_py, claude_lip_sync_envelope, claude_render_js, studio3d_page, claude_youtube_encode_sh [INFERRED 0.85]
- **Kaz overlay DOM layer over three.js canvas** — claude_kaz_overlay, studio3d_page_hud, studio3d_page_caption_card_title, studio3d_page_stage [INFERRED 0.85]

## Communities (18 total, 3 thin omitted)

### Community 0 - "3D Studio Kit (props & camera)"
Cohesion: 0.09
Nodes (14): coin(), crowd(), house(), indoor(), lights(), mesh(), mountain(), outdoor() (+6 more)

### Community 1 - "Studio Workflow & Docs"
Cohesion: 0.11
Nodes (23): Dizzo Guy (channel character), Dizzo YouTube Video Studio, Gym props (K.gym, dumbbell, barbell, bench, rack), Earlier 2D HyperFrames rig (lib/, unused), K.D pose library (reset, idle, talk, wave, point, flex, curl, squat, reps), K.dizzo() character builder, Kaz overlay (HUD, italic serif captions, cards, titles), Lip-sync envelope (envelope.json as K.ENV, transcript.json as K.WORDS) (+15 more)

### Community 2 - "Two Moons Example Shots"
Cohesion: 0.15
Nodes (18): B, beach(), bird(), calendarTex(), CAM_A, CAM_B, drawMoon(), fox() (+10 more)

### Community 3 - "Root npm Package (HyperFrames)"
Cohesion: 0.10
Nodes (22): author, bugs, url, dependencies, @fontsource/anton@^5.3.0, @fontsource/permanent-marker@^5.3.0, hyperframes@^0.9.94, description (+14 more)

### Community 4 - "Render Pipeline (render.js)"
Cohesion: 0.09
Nodes (16): args, audio, die(), ENV, files, fs, http, outName (+8 more)

### Community 5 - "Voice Timing & Lip-sync"
Cohesion: 0.17
Nodes (8): align(), args(), by_pauses(), by_whisper(), duration(), main(), pauses(), words()

### Community 6 - "Dizzo 3D Character & Poses"
Cohesion: 0.12
Nodes (8): bench(), dizzo(), dumbbell(), gym(), D, logoCanvas(), logoMat(), rack()

### Community 7 - "Dreams Example Shots"
Cohesion: 0.16
Nodes (17): B, BED, bedroom(), brain(), chart(), dream(), hallway(), HEAD (+9 more)

### Community 8 - "Road to WW2 Example Shots"
Cohesion: 0.18
Nodes (18): B, board(), border(), city(), crowdOf(), drab, govBuilding(), label() (+10 more)

### Community 9 - "2D Dizzo Rig (lib)"
Cohesion: 0.16
Nodes (5): create(), blinkAt(), mouthAt(), render(), svgTemplate()

### Community 10 - "Studio3D npm Package"
Cohesion: 0.15
Nodes (14): playwright, three, dependencies, three@0.160.0, description, license, name, peerDependencies (+6 more)

### Community 11 - "2D Rig Copy (character test)"
Cohesion: 0.16
Nodes (5): create(), blinkAt(), mouthAt(), render(), svgTemplate()

### Community 12 - "Dizzo Logo Asset"
Cohesion: 0.50
Nodes (5): Dizzo Logo (dizzo_logo.png), Barbell Icon, Dizzo Brand Palette (yellow, near-black, orange), Dizzo Fitness Brand, dizzo Wordmark

### Community 13 - "Cap Logo (lib)"
Cohesion: 0.67
Nodes (4): Dizzo Cap Logo (barbell + dizzo wordmark), Barbell icon (black bar, orange/red plates), dizzo wordmark, Dizzo yellow brand background

### Community 14 - "Cap Logo (character test)"
Cohesion: 0.67
Nodes (4): Barbell Icon, Dizzo Logo Image, Dizzo Wordmark, Dizzo Yellow Brand Color

## Ambiguous Edges - Review These
- `Dizzo YouTube Video Studio` → `yt.html (Google 302 sorry redirect for YouTube fetch)`  [AMBIGUOUS]
  yt.html · relation: conceptually_related_to

## Knowledge Gaps
- **9 isolated node(s):** `Gym props (K.gym, dumbbell, barbell, bench, rack)`, `tools/youtube_encode.sh (1440p H.264 CRF 21, AAC 192k)`, `#stage 1280x720 canvas + vignette`, `window.__timelines main GSAP timeline`, `yt.html (Google 302 sorry redirect for YouTube fetch)` (+4 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 131 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **What connects `Gym props (K.gym, dumbbell, barbell, bench, rack)`, `tools/youtube_encode.sh (1440p H.264 CRF 21, AAC 192k)`, `#stage 1280x720 canvas + vignette` to the rest of the system?**
  _9 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `3D Studio Kit (props & camera)` be split into smaller, more focused modules?**
  _Cohesion score 0.08712121212121213 - nodes in this community are weakly interconnected._
- **Should `Studio Workflow & Docs` be split into smaller, more focused modules?**
  _Cohesion score 0.11 - nodes in this community are weakly interconnected._
- **Should `Two Moons Example Shots` be split into smaller, more focused modules?**
  _Cohesion score 0.14666666666666667 - nodes in this community are weakly interconnected._
- **Should `Root npm Package (HyperFrames)` be split into smaller, more focused modules?**
  _Cohesion score 0.09881422924901186 - nodes in this community are weakly interconnected._
- **Should `Render Pipeline (render.js)` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `Dizzo YouTube Video Studio` and `yt.html (Google 302 sorry redirect for YouTube fetch)`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._