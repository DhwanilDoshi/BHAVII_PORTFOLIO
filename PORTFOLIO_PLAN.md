# Bhavi Doshi — Personal Portfolio · Plan v5 (final draft)

> Status: **READY FOR FINAL APPROVAL.** Once you approve, we start building.
> Visual picker: https://claude.ai/artifact/M46XB8J4raAB7uTEXG4tSG
>
> **Changes since v4:** the 3D centrepiece is locked as the **realistic full-body figure of Bhavi** (picker option A, "amazing, go for it"). Scroll choreography, production steps and performance are updated for a full-body model.

---

## 1. The brief

An animated, 3D, interactive introduction to **Bhavi Doshi as a person**. Who she is comes first, then what she does and what she's done. Sassy, chic, bougie. At the centre is **a 3D figure of her**, made for her alone and with nothing borrowed from the studio.

## 2. Content
From her PDF: bio, B.Des at Nirma University (2022–26), five work roles (Sandeep Gadhvi Photography, 3 Dot Designs, Signox Designs, Toledo Golf, Social Splash Marketing), 7 tools + 7 skills, 6 projects (JustBee, Jassi De Parathe, Track-U, Toledo Golf, Chao, Faces in Focus), studio clients (The Park Hyderabad, Kosole, Raha Patisserie), contact (doshibhavii@gmail.com, Behance).

## 3. Look & feel: locked

| | Decision |
|---|---|
| Colour | Cream `#FFF7DC` + orange `#E8730C` + ink, **fading into black** in the second half. Orange is the accent throughout. |
| Type | **Anton** (giant condensed headlines) · **Instrument Serif Italic** (sassy words) · **Montserrat** (body) |
| Layout | Editorial (Ref 1): giant type beside her figure, generous space, dark bands for key sections, rotating "open for projects" badge, her signature |
| Dark half | Cinematic (Ref 2): dramatic rim light, a glowing orange ring, line-by-line serif reveals, thin grid lines, scroll progress dots |

## 4. 3D centrepiece: LOCKED ✅ Realistic full-body Bhavi

**Look:** her, head to toe, polished "model" finish: natural skin, confident relaxed pose, strapless black top, wide-leg denim, white sneakers (as in the approved concept). She stands on a round plinth with an **orange glowing ring** behind her.

**What she does as you scroll** (one figure, the whole page):

| Scroll point | Figure | Camera | Background |
|---|---|---|---|
| Hero | Stands facing you, hand at her side; gentle breathing, slight hair sway | Full body, beside giant "BHAVI" in Anton | Cream; the ring lights up |
| About me | Turns her head toward the text and smiles | Pushes in to waist-up | Cream |
| Personality sweep | Small pose change (hand on hip) | Waist-up | Cream → starting to darken |
| Her story | Rotates to profile while facts reveal beside her | Slow orbit around her | **Fades to black**, rim light, the ring glows brighter |
| Skills & work | Steps back to the side, staying present but small | Pulls out | Black |
| Contact | Turns back to face you, slight wave | Full body, centred | Black with the orange ring: "let's create the future" |

**Interaction:** her head and eyes follow the cursor a little, she reacts to hover (small smile or turn), and the sparkle cursor trail stays around her.

**How we make it:**
1. **References:** the 3 photos we have (yellow door front, mountain three-quarter, mountain profile) + **2–3 more full-length photos** from her Instagram (screenshots are fine).
2. **Base model:** an AI image-to-3D tool generates a full-body mesh + textures from the photos.
3. **3D artist pass (Blender):** clean up the likeness, hair and clothing, apply the model-finish skin, then a likeness check with Bhavi (1 round).
4. **Rig + poses:** rig the body, then make idle breathing, head-look, hand-on-hip, profile turn and wave.
5. **Web-ready:** Draco/Meshopt compression + KTX2 textures, target under 8 MB, loaded behind the loader.

**Phones:** a lighter model with fewer poses. On very low-end phones she plays as a pre-rendered video/image sequence, so the experience still works.

## 5. Animation picks: locked

| Area | What we'll do |
|---|---|
| Loader | Orange stripes peel away to reveal her drawn avatar peeking up: "hold on, getting ready…" |
| Opening text | Her name **decodes** like code, then the line *"visual designer, founder, future."* |
| Cursor | Orange **sparkle trail** (softer in the dark half) |
| About photo | Sticker-pop cut-out photo + tilt card + orange spotlight on hover |
| Scroll text | **Lines slide up** for headings and facts + **personality words sweep** |
| Work | Six projects as **stacking cards**, each opening a case-study page |
| Doodles | Line art that **draws itself** + **floating doodles** in her section |
| Brands | **3D ring** (desktop) + **ribbon** (mobile and as a divider) |
| Numbers | **Count up** |
| Buttons | **Underline + arrow** |
| Testimonials | AI-written placeholders 🚩 **FLAG: replace with real quotes from her clients before launch** |

## 6. Page flow

**PART I: HER** (cream + orange)
1. Loader
2. Hero: the full-body figure + "BHAVI" + decoding name + "open for projects" badge
3. About me: photo, lines sliding up, her signature
4. Personality: 3 words sweep (joyous · sassy · unstoppable, to confirm)

**PART II: HER STORY** (fades to black)
5. The figure turns to profile and facts reveal: Gandhidham → Nirma B.Des → 5 studios → founder
6. The boss side: process strip (discover → design → deliver → grow) + count-up numbers

**PART III: WHAT SHE DOES & HAS DONE** (black + orange)
7. Skills + tools with self-drawing doodles
8. Selected work: stacking cards → 6 case-study pages
9. Brands: 3D ring + ribbon
10. Testimonials (placeholder 🚩)

**PART IV: LET'S TALK**
11. The figure faces you and waves: "let's create the future", contact links, plus a quiet link to bhaviistudio.site

## 7. Tech stack
Next.js · React Three Fiber + drei · Blender (+ AI image-to-3D for the base mesh) · GSAP ScrollTrigger + Lenis · Tailwind · Vercel.

## 8. Build phases

| # | Phase | Output | Approval |
|---|---|---|---|
| 1 | Setup + design system | Project scaffold, colours, fonts, components | — |
| 2 | Scroll prototype | Every section laid out, with a **stand-in figure** following the full choreography | ✅ you |
| 3 | 3D figure (runs alongside 2) | Base model → artist pass → rig → poses | ✅ likeness, Bhavi |
| 4 | Full build | All sections, animations, case-study pages, mobile | checkpoints |
| 5 | Swap in the real figure + polish | Final model, lighting, performance | ✅ |
| 6 | QA + launch | Cross-device, SEO, domain, live | ✅ final |

Building the website doesn't wait for the figure: we build with a stand-in and swap the real one in when it's ready.

## 9. Still needed (none of these block starting phase 1–2)
- [ ] 2–3 more **full-length photos** of her (Instagram screenshots)
- [ ] Is Bhavi happy with a 3D model of herself on the site? (A quick yes from her.)
- [ ] Who builds the 3D model: a 3D artist you hire, or should we plan to do it ourselves with AI tools + Blender?
- [ ] Original files: avatar illustration, logo, high-res project images, the 35 faces
- [ ] Studio client work + permission to show it
- [ ] Her 3 personality words (placeholder: joyous · sassy · unstoppable)
- [ ] 🚩 Real testimonials (before launch)
- [ ] Domain, deadline, budget
- [ ] ⚠️ The studio site footer says "Founded by Sunny Kamble". Should it be fixed?
