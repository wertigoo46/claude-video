# Exercise pictures

The start and end pictures in `assets/exercises/` (two per built-in exercise, 86 in total) were
made by the app owner with a free AI image tool, from the prompts below, as eight sheets plus a
character sheet (`sheets/`). `crop.py` cuts each sheet into single pictures and removes the
labels. The app lists them in `src/features/workout/demo/images.ts`.

Each sheet is a 4 x 3 grid: two exercises per row, START on the left, END on the right, in the
order the prompt lists them. To redo one exercise, generate a new sheet (or a two-panel image),
replace the file in `sheets/`, run `python3 crop.py` from this folder, and check the result.

Known weak pictures to redo when convenient:
- Rear Delt Fly, END: drawn standing upright; should stay bent forward at the hips.
- Leg Press, START: knees already bent; should show the legs extended.

Character: young man, messy spiky black hair, dark eyes, lean muscular build, shirtless, loose
black jogger pants with a thin gold drawstring, white sneakers, black wrist wraps. Clean modern
anime illustration, cel shading, plain dark charcoal background (#121214), a warm gold glow on the
main working muscle.
