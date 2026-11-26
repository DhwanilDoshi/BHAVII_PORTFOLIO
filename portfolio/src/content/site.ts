// All copy and data for the portfolio lives here, so text changes never touch components.
// Source: Bhavi's PDF portfolio ("कलापेटी") + bhaviistudio.site. Items marked TODO need her confirmation.

export const person = {
  name: "Bhavi Doshi",
  firstName: "bhavi",
  role: "visual designer",
  tagline: "visual designer, founder, future.",
  meaning: "my name means the future.",
  email: "doshibhavii@gmail.com",
  behance: "https://www.behance.net/bhaviidoshi1",
  instagram: "https://www.instagram.com/bhavii._d/",
  studio: { name: "Bhavii Studio", url: "https://bhaviistudio.site" },
  // TODO(bhavi): confirm she wants these three words
  personality: ["joyous", "sassy", "unstoppable"],
};

export const about = {
  lines: ["designer by degree.", "boss by nature.", "future by name."],
  bio: [
    "hi, i'm bhavi doshi. my name means the future, and i like to think i design like it too.",
    "brands, books, screens or stories, i make visuals that look good, work well, and sometimes even make people say 'wow.'",
    "my style blends creativity with strategy, fuelled by coffee and way too many open tabs.",
  ],
};

export type StoryBeat = { place: string; title: string; detail: string; years: string };

export const story: StoryBeat[] = [
  { place: "Gandhidham", title: "where it started", detail: "Amarchand Singhvi International School", years: "2020 – 2022" },
  { place: "Ahmedabad", title: "B.Des, Communication Design", detail: "Nirma University", years: "2022 – 2026" },
  { place: "Sandeep Gadhvi Photography", title: "assistant photographer", detail: "learning light, frames and patience", years: "2023" },
  { place: "3 Dot Designs · Signox Designs", title: "visual communication designer", detail: "identities, layouts, campaigns", years: "2024 – 2025" },
  { place: "Toledo Golf · Social Splash", title: "graphic designer", detail: "apparel graphics and social content", years: "2025" },
  { place: "Bhavii Studio", title: "founder", detail: "branding, social, content and design, end to end", years: "now" },
];

export const process = [
  { step: "discover", text: "i get to know the brand, the people and the problem before touching a pixel." },
  { step: "design", text: "ideas, sketches, systems. lots of options, one sharp direction." },
  { step: "deliver", text: "polished files, on time, ready for print, screen and feed." },
  { step: "grow", text: "i stay on: content, campaigns and tweaks as the brand grows." },
];

// TODO(bhavi): confirm numbers. 33+/13+ come from bhaviistudio.site, 5 and 14 from her PDF.
export const stats = [
  { value: 33, suffix: "+", label: "projects delivered" },
  { value: 13, suffix: "+", label: "happy clients" },
  { value: 5, suffix: "", label: "studios & brands worked with" },
  { value: 14, suffix: "", label: "skills & tools" },
];

export const skills = ["Branding", "Typography", "Layout", "Illustration", "UI/UX", "Photography", "Strategy"];
export const tools = ["Illustrator", "Photoshop", "InDesign", "Lightroom", "Premiere Pro", "After Effects", "Figma"];

export type Project = {
  slug: string;
  name: string;
  discipline: string;
  kind: string;
  summary: string;
  points: string[];
  images: string[];
  doodle: string;
  accent: string;
};

export const projects: Project[] = [
  {
    slug: "justbee",
    name: "JustBee",
    discipline: "Visual Identity Design",
    kind: "Industry project",
    summary: "Identity and communication design for JustBee, a premium honey brand made for the European market.",
    points: [
      "Honey sourced from Kashmir, Uttarakhand and the Sundarbans.",
      "Ethically harvested, with no harm to bees or their habitats.",
      "100% pure, free from preservatives and additives.",
      "A playful logotype where the bee lives inside the letter B.",
    ],
    images: ["/work/justbee/01.jpg", "/work/justbee/02.jpg", "/work/justbee/03.jpg"],
    doodle: "/doodles/justbee.svg",
    accent: "#F5B21B",
  },
  {
    slug: "jassi-de-parathe",
    name: "Jassi De Parathe",
    discipline: "Editorial & Layout Design",
    kind: "Industry project",
    summary: "A menu card that matches the brand's warm, rustic-chic dining experience.",
    points: [
      "Casual dining restaurant in Ahmedabad and many more cities.",
      "North Indian and Punjabi cuisine.",
      "Traditional motifs with rustic chic décor.",
      "Warm and inviting for every age group.",
    ],
    images: ["/work/jassi-de-parathe/01.jpg", "/work/jassi-de-parathe/02.jpg", "/work/jassi-de-parathe/03.jpg"],
    doodle: "/doodles/jassi-de-parathe.svg",
    accent: "#B4372B",
  },
  {
    slug: "track-u",
    name: "Track-U",
    discipline: "Intuitive App Design",
    kind: "Class project",
    summary: "A lost-and-found app that makes recovering lost items organised and stress-free.",
    points: [
      "Centralised lost and found for campuses and communities.",
      "AI-driven item matching and real-time status updates.",
      "Secure private chat between finder and owner.",
      "Site map, user flows and wireframes for every key screen.",
    ],
    images: ["/work/track-u/02.jpg", "/work/track-u/01.jpg", "/work/track-u/03.jpg"],
    doodle: "/doodles/track-u.svg",
    accent: "#1E2A5A",
  },
  {
    slug: "toledo-golf",
    name: "Toledo Golf",
    discipline: "Graphic Apparel Design",
    kind: "Freelance project",
    summary: "Golf apparel graphics for Toledo, a premium golfwear brand.",
    points: [
      "Topographic graphics that echo the contours of the course.",
      "Pixelated textures inspired by the landscape's depth and movement.",
      "Designs for curated sets, custom branding and team collections.",
      "Stylish visuals built for performance fabrics.",
    ],
    images: ["/work/toledo-golf/01.jpg", "/work/toledo-golf/02.jpg", "/work/toledo-golf/03.jpg"],
    doodle: "/doodles/toledo-golf.svg",
    accent: "#7FB24A",
  },
  {
    slug: "chao",
    name: "Chao",
    discipline: "Packaging With Purpose",
    kind: "Freelance work",
    summary: "Packaging for Chao, a premium matcha brand from Bangalore with a modern, playful identity.",
    points: [
      "A foldable box with earthy tones and calming wavy patterns.",
      "A kitsune fox illustration for wisdom, elegance and a little magic.",
      "Fun captions like “No chill? Matcha will.”",
      "Minimal, fresh and clearly labelled.",
    ],
    images: ["/work/chao/02.jpg", "/work/chao/01.jpg", "/work/chao/03.jpg"],
    doodle: "/doodles/chao.svg",
    accent: "#B8C832",
  },
  {
    slug: "faces-in-focus",
    name: "Faces in Focus",
    discipline: "Visual Portraits",
    kind: "Miscellaneous work",
    summary: "A series of illustrated portraits of people with unique, creative looks.",
    points: [
      "Portraits of people with distinctive looks and personalities.",
      "Experiments in style and technique to highlight unique features.",
      "Character studies built through observation.",
      "Individuality captured in simple, expressive lines.",
    ],
    images: ["/work/faces-in-focus/01.jpg"],
    doodle: "/doodles/faces-in-focus.svg",
    accent: "#2B2B2B",
  },
];

export const brands = [
  "The Park Hyderabad",
  "Kosole",
  "Raha Patisserie",
  "Toledo Golf",
  "Chao",
  "JustBee",
  "Jassi De Parathe",
  "Social Splash",
];

// 🚩 PLACEHOLDER TESTIMONIALS (AI-written). Replace with real quotes from Bhavi's clients before launch.
export const testimonials = [
  {
    quote: "Bhavi got our brand on the first call. The identity she built feels like us, only sharper.",
    name: "Client name",
    role: "Founder, hospitality brand",
    placeholder: true,
  },
  {
    quote: "Fast, fun to work with and obsessed with the details. Our feed has never looked this good.",
    name: "Client name",
    role: "Marketing lead, lifestyle brand",
    placeholder: true,
  },
  {
    quote: "She handled design, content and deadlines like a whole team. Total boss energy.",
    name: "Client name",
    role: "Co-founder, food brand",
    placeholder: true,
  },
];

// Her 3D figure (built in ../figure). Set to null to fall back to the stand-in mannequin.
export const figure = {
  modelUrl: "/models/bhavi.glb" as string | null,
};
