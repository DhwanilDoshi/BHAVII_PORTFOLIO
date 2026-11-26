// Shared, mutable state that the DOM (scroll + pointer) writes and the 3D scene reads every frame.
// Kept outside React on purpose: it changes 60 times a second and must not trigger re-renders.

export type Pose = {
  /** horizontal position of the figure, as a fraction of viewport width (-0.5 left edge … 0.5 right edge) */
  x: number;
  /** extra vertical offset as a fraction of viewport height (positive = up) */
  y: number;
  /** 0 = full body; 1 = pushed in to waist-up; negative = smaller and further away */
  zoom: number;
  /** body rotation around Y in radians (positive turns her to her left, our right) */
  yaw: number;
  /** extra head turn toward the copy, radians */
  head: number;
  /** 0..1 left hand on hip */
  hip: number;
  /** 0..1 right arm waving */
  wave: number;
  /** 0..1 orange ring glow */
  ring: number;
  /** 0 = hidden below the frame, 1 = in place */
  show: number;
};

export const SCENES = [
  "hero",
  "about",
  "personality",
  "story",
  "boss",
  "skills",
  "work",
  "brands",
  "testimonials",
  "contact",
] as const;
export type SceneId = (typeof SCENES)[number];

const base: Pose = { x: 0.24, y: 0, zoom: 0, yaw: -0.18, head: 0, hip: 0, wave: 0, ring: 0.7, show: 1 };

export const DESKTOP_KEYS: Record<SceneId, Pose> = {
  hero: { ...base },
  about: { ...base, x: 0.3, zoom: 0.5, yaw: -0.5, head: -0.35 },
  personality: { ...base, x: 0, zoom: 0.15, yaw: 0, hip: 1, ring: 0.85 },
  story: { ...base, x: 0, zoom: -0.12, yaw: 0, hip: 0, ring: 0.9 },
  boss: { ...base, x: 0.32, zoom: -0.35, yaw: -0.35, hip: 1, ring: 0.9 },
  skills: { ...base, x: -0.33, zoom: -0.35, yaw: 0.35, ring: 0.9 },
  work: { ...base, x: 0.4, zoom: -0.5, yaw: -0.45, ring: 0.7 },
  brands: { ...base, x: 0, zoom: -0.12, yaw: 0, ring: 1 },
  testimonials: { ...base, x: -0.34, zoom: -0.35, yaw: 0.4, hip: 1, ring: 0.9 },
  contact: { ...base, x: 0, zoom: 0, yaw: 0, wave: 1, ring: 1 },
};

// On phones the figure only appears where she has the screen to herself.
const hidden = (p: Pose): Pose => ({ ...p, x: 0, show: 0 });
// Phones: she stands small in the top half of the hero (text sits below), joins the personality words,
// and waves goodbye above the contact links. Elsewhere the copy gets the screen to itself.
export const MOBILE_KEYS: Record<SceneId, Pose> = {
  hero: { ...base, x: 0, y: 0.2, zoom: -0.42, yaw: -0.1 },
  about: hidden(DESKTOP_KEYS.about),
  personality: { ...DESKTOP_KEYS.personality, x: 0, zoom: -0.1 },
  story: hidden(DESKTOP_KEYS.story),
  boss: hidden(DESKTOP_KEYS.boss),
  skills: hidden(DESKTOP_KEYS.skills),
  work: hidden(DESKTOP_KEYS.work),
  brands: hidden(DESKTOP_KEYS.brands),
  testimonials: hidden(DESKTOP_KEYS.testimonials),
  contact: { ...DESKTOP_KEYS.contact, y: 0.02, zoom: -0.5 },
};

export const director = {
  target: { ...base } as Pose,
  /** 0..1 progress through the story section */
  story: 0,
  /** kept at 0: the page is cream throughout */
  dark: 0,
  /** pointer in normalised device coords (-1..1) */
  pointer: { x: 0, y: 0 },
  scene: "hero" as SceneId,
  mobile: false,
  ready: false,
};

export function setScene(id: SceneId) {
  director.scene = id;
  const keys = director.mobile ? MOBILE_KEYS : DESKTOP_KEYS;
  Object.assign(director.target, keys[id]);
}
