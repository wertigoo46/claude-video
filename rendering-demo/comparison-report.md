# Rendering optimization demo: comparison report

The production project was not changed. `render-demo.js` reads `videos3d/23-kononnya-driver-grab-6/` without writing to it. Version B's changes exist only in an in-memory copy of `shots.js` and in a runtime hook, and they apply only while this demo runs. All outputs are in `rendering-demo/`.

## Test scene

**Episod 6, shot 2: the kitchen wide shot.**
- Haziq and Rina at the table.
- Fridge, cabinets, pendant lamp, table, chairs, fruit bowl, mugs with steam, and the letter.
- The pendant point light casts shadows.
- The cinematic lens pass is on: bokeh, bloom and flare.
- A slow camera push.

| | |
|---|---|
| Frames | 162 (5.4 s), the same frame range, camera and animation timing in both versions. Lip-sync uses the same envelope. |
| Output | 1080x1920, 30 fps, H.264 (JPEG q96 frames, then x264 CRF 15), the same encoder settings for both |
| Excluded | Audio, captions and the title overlay, which are hidden in both versions |

## What differs between A and B

| | A: original | B: optimized |
|---|---|---|
| Supersampling | `KAZ_SS=2` (renders 2160x3840) | `KAZ_SS=1.5` (renders 1620x2880) |
| Bokeh chain resolution | 1080x1920 (half of the supersampled buffer) | 540x960 (half of the output). Blur radii and CoC thresholds are rescaled to match in output pixels |
| Bloom / streak chain | 540x960 | 540x960 (unchanged) |
| Shadow casters | Every mesh flagged `castShadow`, every frame | The same flags, except meshes outside a widened view frustum (+1.5 m margin) or smaller than 3 cm skip the shadow-map pass. Average casters: 249 in A, 223 in B |
| Models, materials, lights, shadow map sizes, animation, camera | Production | Identical |

## Results

| Measure | A: original | B: optimized |
|---|---|---|
| **Total render time** | **760.9 s** (12 min 41 s) | **430.9 s** (7 min 11 s) |
| Time per frame | 4.65 s | 2.63 s |
| Shot setup | 6.4 s | 4.1 s |
| **Speed improvement** | n/a | **43.4% less time (1.77× faster)** |
| File size | 2,217,804 bytes (2.22 MB) | 2,338,280 bytes (2.34 MB), +5% |

The side-by-side file `side-by-side-comparison.mp4` is 11,633,251 bytes (11.6 MB). It is 2160x1920 and runs 10.8 s: the full frame, then a 2× zoom.

### Image similarity (B vs A, all 162 frames)

| Metric | Value | Meaning |
|---|---|---|
| **SSIM, mean** | **0.9951** (Y 0.9950, U 0.9954, V 0.9955) | 1.0 = identical. Above about 0.98 is generally indistinguishable at normal viewing |
| SSIM, worst frame | 0.9944 (frame 156) | Every frame is consistent, with no outliers |
| PSNR, mean | 44.8 dB (min 44.2, max 45.4) | Above about 40 dB is usually considered visually lossless |

Per-frame logs are in `ssim-per-frame.log` and `psnr-per-frame.log`. `difference-x8.png` is the middle-frame difference, amplified 8×.

## Visual differences found

- **Edge antialiasing:** this is the only difference visible in the 8× difference image. Thin 1–2 px outlines appear along silhouettes: the lamp shade, cup rims, the chair, the table edge and Rina's hood. SS 1.5 resolves edges very slightly less finely than SS 2. In the side-by-side, even in the 2× zoom, I couldn't spot it by eye.
- **Lighting, colour and exposure:** identical. The difference image shows no area-wide shift.
- **Shadows:** identical in shape and darkness, including the small shadows under the cups and bowl. No shadow disappeared.
- **Bokeh, bloom, lamp glow and streak:** no visible change in blur size, roundness or highlight bloom.
- **Animation, lip-sync and camera:** identical frame for frame.

## Notes and limits

- **One scene only.** Crowded AGM shots, outdoor and golden-hour scenes, and the lockup have not been tested in this demo.
  - In the earlier audit, the crowd shots spent a much larger share of their time on shadows, so shadow culling should help more there.
  - Before any production change, each scene type should get the same A/B check.
- **Most of this gain comes from SS 1.5 and the output-resolution lens chain.** Shadow culling removed only about 10% of the casters in this compact kitchen, where almost everything is in view.
- **Timing method.** A and B ran at the same time, one process each on the 4-core machine, so both saw the same load. Absolute times on this shared cloud CPU vary by about ±30% between runs, but the A/B ratio is reliable.
- **Possible edge case with shadow culling.** An object just outside the view could, in theory, cast a shadow into the frame from more than 1.5 m away. That didn't happen here, but it's a reason to check every scene type.
- **Rough projection.** At this ratio, a 2.5-minute episode would take about 3.5 render-hours instead of 6.2. That's before any parallel-scheduler or crowd-LOD work from the audit.

## Files

| File | |
|---|---|
| `original-demo.mp4` | Version A, 1080x1920, 30 fps, 162 frames |
| `optimized-demo.mp4` | Version B, 1080x1920, 30 fps, 162 frames |
| `side-by-side-comparison.mp4` | A on the left, B on the right: the full frame, then a 2× zoom on the lamp, Rina and the table |
| `original-demo.json`, `optimized-demo.json` | Timing data |
| `render-demo.js`, `compare.sh` | Scripts to reproduce this demo |

Reproduce with:
```
node render-demo.js --project ../videos3d/23-kononnya-driver-grab-6 --shot 2 --variant A --out original-demo.mp4
node render-demo.js --project ../videos3d/23-kononnya-driver-grab-6 --shot 2 --variant B --out optimized-demo.mp4
sh compare.sh
```

No optimized setting has been applied to the production pipeline or to future episodes.

---

# Part 2: multi-scene test (four scene types)

I added three scene types that differ most from the kitchen. The test method was the same: same shot, same frames, 1080x1920 at 30 fps, no audio or captions.

| Scene | Episod 6 shot | Frames | Content |
|---|---|---|---|
| Kitchen | 2 | 162 | Indoor; a pendant point light with shadows; 2 characters |
| AGM crowd | 18 | 82 | Ballroom of shareholders; heaviest scene: ~4,400 shadow-casting meshes, 2 shadow lights, bokeh |
| Outdoor golden hour | 47 | 90 | Cemetery; low sun, long shadows; trees and gravestones |
| Night lockup | 58 | 151 | Dark corridor, a flickering tube, a bright doorway; no shadow-casting lights |

## Finding: version B drops off-screen shadows outdoors

Outdoors, B scored SSIM **0.978** and PSNR 31.6 dB. In every other scene it scored 0.995 or higher.
- Cause: the low sun throws shadows many metres long. Trees and gravestones outside the frame cast shadows into it.
- B's culling (view frustum + 1.5 m) skipped those objects, so the shadows on the path and grass disappeared.
- The difference is easy to see. `outdoor-variantB-shadow-loss.mp4` shows it, and it is the main reason this multi-scene test was worth doing.

**B is therefore rejected.** I replaced it with **version C ("optimized v2")**. C keeps SS 1.5 and the output-resolution lens chain, and uses light-aware shadow culling:
- A mesh still casts if the path its shadow travels along passes near the view.
- That path runs away from each shadow light, up to 40 m for the sun, or to the light's range for point and spot lights.
- The 3 cm size rule is dropped.
- Shadow map sizes, lights, materials, models and animation are still untouched.

## Results: version C vs original (A)

Timings are from runs at **equal machine load**: four render processes at once in every case, with A and C of each scene running in the same session.

| Scene | A original | C optimized v2 | Speed-up | Time saved | Shadow casters (avg/frame) | SSIM mean (worst frame) | PSNR |
|---|---|---|---|---|---|---|---|
| Kitchen | 808.3 s (4.93 s/f) | 480.3 s (2.92 s/f) | **1.68×** | 40.6% | 249 → 235 | 0.9953 (0.9946) | 46.4 dB |
| AGM crowd | 925.0 s (11.06 s/f) | 678.7 s (8.08 s/f) | **1.36×** | 26.6% | 4365 → 3274 | 0.9971 (0.9967) | 50.3 dB |
| Outdoor golden hour | 413.2 s (4.47 s/f) | 290.9 s (3.13 s/f) | **1.42×** | 29.6% | 4356 → 3201 | 0.9956 (0.9943) | 47.7 dB |
| Night lockup | 470.6 s (3.08 s/f) | 237.1 s (1.54 s/f) | **1.98×** | 49.6% | 195 → 0* | 0.9954 (0.9917) | 46.1 dB |
| **All four (485 frames)** | **2617 s** (5.40 s/f) | **1687 s** (3.48 s/f) | **1.55×** | **35.5%** | | 0.9917 or higher on every frame | 46–50 dB |

\* The lockup has no shadow-casting light, so culling changes nothing visible there. All of its gain comes from SS 1.5 and the lens chain.

### Version B for reference (rejected)

| Scene | Speed-up | SSIM |
|---|---|---|
| Kitchen | 1.77× | 0.9951 |
| AGM | 1.62× | 0.9970 |
| Outdoor | 2.14× | **0.9782** (shadows lost) |
| Lockup | 2.05× | 0.9954 |

The kitchen and lockup B pairs ran at two-process load, so their speed-ups are not strictly comparable with the table above.

### File sizes (C vs A)

| Scene | A original | C optimized v2 |
|---|---|---|
| Kitchen | 2.22 MB | 2.35 MB |
| AGM | 0.68 MB | 0.71 MB |
| Outdoor | 1.72 MB | 1.72 MB |
| Lockup | 2.98 MB | 3.00 MB |

These are within ±6%. The size difference comes from encoder noise on edges, not from content.

## Visual differences (C vs A, all scenes)

- **Shadows:** none missing in any scene, including the long outdoor shadows. The 8× difference image for the outdoor shot shows only edge outlines, the same as the kitchen.
- **Edges:** the only systematic difference is SS 1.5 antialiasing. It is faint 1–2 px silhouette outlines in the 8× difference images. In the 2× zoom of the AGM faces it can't be told apart.
- **Lens effects:** bokeh size and shape, bloom, the lamp and doorway glow, and the streaks all match. This covers the strong lockup doorway bloom and the AGM background bokeh.
- **Colour, exposure, animation, lip-sync and camera:** identical.

## Notes

- **Speed vs safety trade-off.** C is slower than B in the crowd scenes: the AGM is 1.36× faster vs 1.62×. That is because C correctly keeps more casters, and because its shadow-path test runs in JavaScript for every mesh every frame. That test could be made cheaper (cache static meshes, test once per shot) without changing the image. I haven't done that yet.
- **Timing noise.** Absolute times on this shared CPU vary by about ±10% between sessions: kitchen A took 761 s in one session and 808 s in another. Speed-up ratios measured in the same session are reliable.
- **Rough projection for a 2.6-minute episode.** About 6.5 render-hours with A, about 4.2 with C, at the measured 35% saving. That's before the parallel scheduler or crowd LOD from the audit, which are separate steps.
- Nothing has been applied to production. `studio3d/` and the episode folders are unchanged.

## Part 2 files

| File | Contents |
|---|---|
| `multi-scene-side-by-side.mp4` | A vs C for all four scenes, back to back. Each scene shows the full frame, then a 2× zoom (32 s) |
| `outdoor-variantB-shadow-loss.mp4` | A vs the rejected B outdoors, showing the missing shadows |
| `scenes/<scene>/` | Per scene: `original-demo.mp4`, `optimized-demo.mp4` (B), `optimized-v2-demo.mp4` (C), side-by-sides, SSIM/PSNR logs, difference images, timing JSON (`fair-*.json` = equal-load re-run) |
| `run-scenes.sh`, `run-v2.sh`, `run-fair.sh`, `compare-scene.sh` | Scripts to reproduce |

---

# Part 3: applied to production (version C approved)

- `studio3d/optimize.js` (new) holds the version C lens patch and the light-aware shadow culling, unchanged from this demo.
- `studio3d/render.js` now defaults to the **optimized** profile:
  - Supersampling defaults to 1.5. An explicit `KAZ_SS` still wins.
  - The lens patch is applied to the served copy of `shots.js`. It is all or nothing: if `cine.js` ever changes and a target doesn't match, the original lens code runs.
  - Shadow culling hooks the lens pass.
  - The first log line names the profile, for example `profile: optimized | supersampling 1.5 | lens patch applied | shadow culling on`.
- `KAZ_PROFILE=original KAZ_SS=2` renders exactly the old way.
- Episode files (`cine.js`, `shots.js`, sets) are not modified, so every episode keeps its source.
- **Check:** Episod 6 shot 47 rendered through the production renderer matches demo C at SSIM 0.998 over the caption-free region. The difference from 1.0 is the caption and title layers, which the demo hid.
