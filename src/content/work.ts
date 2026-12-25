import type { Stop } from "./stops";

export const strng: readonly Stop[] = [
  {
    id: "strng",
    chapter: "strng",
    title: "STRNG",
    context: "Full-stack engineer, January 2026 to present",
    summary: "An AI-personalised fitness platform with a community of more than 14 million.",
    points: [
      "I’m the most senior mobile and full-stack engineer on a team of five.",
      "I set the mobile architecture, review every mobile and full-stack pull request, and decide what ships over the air and what needs a new build.",
    ],
    links: [{ label: "STRNG website", href: "https://strngofficial.com" }],
  },
  {
    id: "strng-data",
    chapter: "strng",
    title: "Never lose a set",
    context: "Three data systems working as one",
    summary: "If the phone kills the app halfway through a workout, the workout is still there.",
    points: [
      "Apollo holds the user, schedule and meals, and batches its requests.",
      "Realm holds the live workout, with every nested set and superset.",
      "MMKV keeps the session safe when the app is killed.",
    ],
  },
  {
    id: "strng-platform",
    chapter: "strng",
    title: "One clean launch",
    context: "Start-up, web and tooling",
    summary: "The app starts through seven nested providers, from sign-in to payments to health data. I fixed the crashes and flashes between them.",
    points: [
      "I built the web platform on Next.js and React Server Components.",
      "I keep more than 50 typed GraphQL operations in sync across web and mobile.",
    ],
    result: "About 35% faster initial load on the web",
  },
];

export const client: readonly Stop[] = [
  {
    id: "easyed",
    chapter: "client",
    title: "EasyEd",
    context: "Education, with micro1",
    summary: "Short video lessons, in a feed built around the subjects each student picks.",
    points: ["Sole mobile engineer: the feed, adaptive streaming on Mux, offline caching, and the Jest and Detox suites."],
    result: "20% lower bandwidth costs",
    links: [{ label: "EasyEd website", href: "https://www.easyed.app/" }],
    clips: [{ file: "easyed", aspect: 1120 / 546 }],
  },
  {
    id: "spontaneous",
    chapter: "client",
    title: "Spontaneous",
    context: "Social planning, with micro1",
    summary: "A daily invite that gets you and your friends out of the house.",
    points: ["I designed the real-time invites on OneSignal and AWS, and the shared-element transitions in Reanimated."],
    result: "60fps on low-end Android phones",
    links: [
      { label: "Spontaneous website", href: "https://www.spon.co/" },
      { label: "App Store", href: "https://apps.apple.com/in/app/spontaneous-are-you-in/id6477750501" },
    ],
    clips: [{ file: "spontaneous", aspect: 1120 / 548 }],
  },
  {
    id: "force-for-good",
    chapter: "client",
    title: "Force For Good",
    context: "Charity and social impact, Singapore",
    summary: "Fundraising software for charities and the companies that back them.",
    points: ["I led three to four mobile developers, designed the Redux and Firestore sync layer, and tested every payment flow."],
    result: "About 40% fewer regression bugs",
    links: [{ label: "Android listing", href: "https://www.appbrain.com/app/force-for-good/com.ffg.saas" }],
    clips: [{ file: "force-for-good", aspect: 1120 / 532 }],
  },
  {
    id: "agrim",
    chapter: "client",
    title: "Agrim",
    context: "Agriculture, with Applify",
    summary: "One of India’s largest B2B marketplaces for farm supplies, with more than 60,000 products.",
    points: ["I led the mobile architecture, including Google Maps route optimisation for last-mile delivery."],
    result: "Used by more than 30,000 retailers",
    links: [
      { label: "Agrim website", href: "https://agrim.app/" },
      { label: "Google Play", href: "https://play.google.com/store/apps/details?id=com.agrim.agrim" },
    ],
    clips: [{ file: "agrim", aspect: 1120 / 492 }],
  },
];

export const own: readonly Stop[] = [
  {
    id: "tapkro",
    chapter: "own",
    title: "TapKro",
    context: "Founder and system architect, 2024 to present",
    summary: "A local delivery platform for Himachal Pradesh: eight apps sharing one codebase.",
    points: [
      "Shoppers, riders, merchants and admins each get their own app, served by one API on Cloudflare Workers.",
      "PostGIS works out the delivery zones. CI rejects any service below 90% test coverage.",
    ],
  },
  {
    id: "tryon-ugc",
    chapter: "own",
    title: "TryOn UGC",
    context: "Founder and architect, 2025 to present",
    summary: "Virtual try-on and video ads for fashion and beauty brands.",
    points: [
      "A garment photo and a selfie become a try-on preview.",
      "A second pipeline writes the script, voices it, cuts the video and schedules the post.",
    ],
  },
  {
    id: "pca-dictation",
    chapter: "own",
    title: "PCA Dictation Agent",
    context: "Contract for Caisson Ventures, late 2025",
    summary: "Field engineers describe a building out loud and get a finished property report.",
    points: [
      "It works offline and syncs on reconnect.",
      "Every correction goes back into a pgvector comment library, so the next match is better.",
    ],
  },
  {
    id: "genio",
    chapter: "own",
    title: "Genio",
    context: "Contract, late 2025",
    summary: "An AI tutor with separate experiences for parents, teachers and school admins.",
    points: ["Four strict layers keep screens away from the database, and one state machine decides what each person can see."],
  },
  {
    id: "video-engine",
    chapter: "own",
    title: "Video Engine",
    context: "Contract and R&D, late 2025",
    summary: "Goes from an idea to a published short video, with a person approving each one.",
    points: ["AI writes the script, generates the footage and records the voice. FFmpeg assembles and subtitles it."],
  },
];

export const earlier: readonly Stop[] = [
  {
    id: "lukoil",
    chapter: "earlier",
    title: "Lukoil",
    context: "Energy, with Applify",
    summary: "PCI-DSS compliant fuel payments, a station locator and a loyalty programme. I was the sole mobile engineer.",
    result: "Zero payment incidents after launch",
  },
  {
    id: "dealsmart",
    chapter: "earlier",
    title: "DealSmart",
    context: "Shopping, with Applify",
    summary: "A store with many sellers. I led the mobile work from the first build to the App Store.",
  },
  {
    id: "fleet-sweat",
    chapter: "earlier",
    title: "Fleet Sweat",
    context: "Social fitness, with Applify",
    summary: "Group challenges with live activity feeds. I was lead mobile engineer.",
  },
  {
    id: "meetn",
    chapter: "earlier",
    title: "Meetn",
    context: "Video calling, with Capanicus",
    summary: "The company’s first production video calls, on WebRTC and Jitsi, with quality that adapts to the connection.",
    result: "Became the standard for its later real-time features",
  },
  {
    id: "liecoin",
    chapter: "earlier",
    title: "Liecoin",
    context: "Fintech, with Capanicus",
    summary: "Tap-to-pay with hardware-level encryption over NFC.",
    result: "Passed an external security audit",
  },
  {
    id: "anova-golf",
    chapter: "earlier",
    title: "Anova Golf",
    context: "Sport, with Capanicus",
    summary: "Swing analytics drawn as detailed SVG charts, used by Tour-level athletes.",
  },
];

export const openSource: Stop = {
  id: "open-source",
  chapter: "client",
  title: "Open source",
  context: "React Native builds you can read and run yourself",
  links: [
    { label: "Adviso AI", href: "https://github.com/Rishu2505/adviso_ai" },
    { label: "Vesko", href: "https://github.com/Rishu2505/app_vesko" },
    { label: "Sentient", href: "https://github.com/Rishu2505/Sentient" },
    { label: "Hipster", href: "https://github.com/Rishu2505/tasks_hipster" },
  ],
  clips: [
    { file: "adviso-ai", aspect: 480 / 1042 },
    { file: "vesko", aspect: 480 / 1044 },
    { file: "sentient", aspect: 480 / 1042 },
    { file: "hipster", aspect: 480 / 1042 },
  ],
};
