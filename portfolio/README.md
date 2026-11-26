# Bhavi Doshi · Portfolio

An animated, 3D, interactive portfolio for Bhavi Doshi (visual designer, founder of Bhavii Studio).
Concept: **her mood board**. A 3D figure of Bhavi stands on a cream graph-paper page while swatches, stickers,
taped prints and her own doodles fly in and stick around her, section by section.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

Production check:

```bash
npm run build && npm start
```

Deploy: push to GitHub and import the repo on [Vercel](https://vercel.com/new). No environment variables are needed.

## Where things live

| What | Where |
|---|---|
| All copy, projects, stats, testimonials | `src/content/site.ts` |
| Sections (hero → contact) | `src/components/sections/` |
| Mood-board pieces (stickers, swatches, prints, notes) | `src/components/ui/Board.tsx` |
| 3D scene, figure poses per section | `src/components/three/Scene.tsx`, `director.ts` |
| Her 3D figure | `public/models/bhavi.glb` (set `figure.modelUrl` in `site.ts`; `null` = stand-in) |
| Her doodles (vector, extracted from her PDF) | `public/doodles/` |
| Project images | `public/work/<project>/` |
| Draco decoder for the compressed model | `public/draco/` |

The figure pipeline lives in `../figure/`. To rebuild her model:

```bash
cd ../figure
.venv/Scripts/python gen_local.py 256 30          # AI base shape from input/*.png → raw/shape_mv.glb (GPU, ~2 min)
python erode_inputs.py                            # trims the white fringe off the photo cut-outs
C:/BLENDER/blender.exe -b --factory-startup --python project_texture.py -- raw/shape_mv.glb raw/textured.glb
C:/BLENDER/blender.exe -b --factory-startup --python process_figure.py -- raw/textured.glb ../portfolio/public/models/bhavi.glb
```

The rig is deliberately small (spine, neck, head): her arms are fused to the body in the AI mesh, so the site animates
breathing, a sassy lean ("hip"), a nod ("wave") and a cursor-following head turn instead of arm moves.

## Before launch 🚩

- **Testimonials are AI-written placeholders.** Replace them in `src/content/site.ts` (they show a 🚩 badge in dev).
- Confirm the numbers (33+ projects, 13+ clients, 5 studios, 14 skills) and her three personality words.
- Add work for The Park Hyderabad, Kosole and Raha Patisserie once she shares it and confirms permission.
- The studio site footer says "Founded by Sunny Kamble". Check with Bhavi.
- Connect her domain in Vercel.
