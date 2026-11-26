# BHAVII · 3D Interactive Portfolio

**Live site → [bhavi-doshi.vercel.app](https://bhavi-doshi.vercel.app)**

An animated, 3D, interactive portfolio for **Bhavi Doshi**, visual designer and founder of Bhavii Studio.
The idea is **her mood board**: a 3D figure of Bhavi stands on a cream graph-paper page while swatches, stickers,
taped prints and her own doodles fly in and stick around her as you scroll through each section.

> ⏱️ **Built in about 3 hours with very limited resources.** The full-body 3D figure was generated locally from a handful
> of photos with an open-source image-to-3D model, then textured and rigged headlessly in Blender. No 3D artist, no paid
> asset store, no studio budget. It's a fast prototype, so expect rough edges.

---

## Highlights

- **A 3D figure of Bhavi** made from 4 reference photos (front, back, side), Draco-compressed to about 1 MB
- **Scroll choreography**: one figure across the whole page, with poses and camera moves for each section (breathing, a sassy hip lean, a nod, and a head that follows your cursor)
- **Mood-board UI**: stickers, swatches, taped prints and vector doodles taken from her own PDF portfolio
- Smooth scrolling, GSAP reveals, a sparkle cursor and a custom loader
- 6 case-study pages (`/work/[slug]`): JustBee, Jassi De Parathe, Track-U, Toledo Golf, Chao, Faces in Focus

## Tech stack

| Layer | Tools |
|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| 3D | three.js, @react-three/fiber, @react-three/drei, Draco |
| Motion | GSAP + @gsap/react, Lenis smooth scroll |
| Styling | Tailwind CSS 4 |
| 3D figure pipeline | Tencent Hunyuan3D-2 (local GPU), Python, Blender 5 (headless) |
| Hosting | Vercel |

## Repo layout

```
.
├── portfolio/            # the Next.js site (deployed to Vercel)
│   ├── src/content/site.ts        # all copy, projects, stats, testimonials
│   ├── src/components/sections/   # Hero → About → … → Contact
│   ├── src/components/three/      # 3D scene + per-section pose "director"
│   ├── src/components/ui/         # mood-board pieces, loader, cursor
│   └── public/                    # model (bhavi.glb), doodles, project images, draco decoder
├── figure/               # pipeline that turns photos into her rigged 3D figure
│   ├── input/                     # reference photo cut-outs
│   ├── raw/                       # AI shape + textured intermediates
│   ├── preview/                   # render checks (texture, rig, site)
│   ├── requirements-lock.txt      # exact Python packages used
│   └── *.py                       # generation, texture projection, rigging scripts
├── _design/picker/       # visual option picker used to lock the design direction
├── PORTFOLIO_PLAN.md     # the design plan / brief
└── BHAVI DOSHI PORTFOLIO SINGLE PAGES.pdf   # source portfolio (content + doodles)
```

## Run the site

```bash
cd portfolio
npm install
npm run dev        # http://localhost:3000
```

Production build:

```bash
npm run build && npm start
```

No environment variables are needed. To deploy, import the repo on [Vercel](https://vercel.com/new) and set the **Root Directory** to `portfolio`.
To redeploy the existing project from a fresh clone instead, run `npx vercel link` in `portfolio/` and pick the `bhavi-doshi` project.

## Rebuild the 3D figure (optional)

You need an NVIDIA GPU with CUDA 12.x, Python 3.11, and Blender 5 (the figure was made with `C:\BLENDER\blender.exe`).
The Hunyuan3D-2 source isn't committed, so clone it at the exact commit that was used:

```bash
cd figure
git clone https://github.com/Tencent/Hunyuan3D-2.git hy3d
git -C hy3d checkout f8db63096c8282cb27354314d896feba5ba6ff8a
py -3.11 -m venv .venv && .venv/Scripts/pip install -r requirements-lock.txt   # exact versions that worked

.venv/Scripts/python gen_local.py 256 30     # AI base shape from input/*.png → raw/shape_mv.glb (~2 min on GPU)
python erode_inputs.py                       # trims the white fringe off the photo cut-outs
blender -b --factory-startup --python project_texture.py -- raw/shape_mv.glb raw/textured.glb
blender -b --factory-startup --python process_figure.py  -- raw/textured.glb ../portfolio/public/models/bhavi.glb
```

The first run downloads the Hunyuan3D-2mini / 2mv model weights (several GB) from Hugging Face. They're cached in `~/.cache/huggingface`, not in this repo.

The rig is deliberately small (spine, neck, head). Her arms are fused to the body in the AI mesh, so the site animates
breathing, a lean, a nod and a cursor-following head turn instead of arm moves.

## Known limitations (it's a 3-hour build)

- Testimonials are placeholders until real ones are collected
- The AI-generated figure is a stylised likeness, not a sculpted model
- Arms aren't rigged because the generated mesh fuses them to the torso
- More studio work (The Park Hyderabad, Kosole, Raha Patisserie) will be added once permissions are confirmed

---

Design & content © Bhavi Doshi. Built by [Dhwanil Doshi](https://github.com/DhwanilDoshi).
