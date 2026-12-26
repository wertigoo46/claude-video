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
