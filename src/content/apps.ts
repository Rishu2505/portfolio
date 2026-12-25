export type Clip = {
  /** File name in /public/media, shared by the .mp4 and its .jpg poster. */
  file: string;
  /** Width divided by height. */
  aspect: number;
};

export type App = {
  id: string;
  name: string;
  summary: string;
  role: string;
  result: string;
  links: readonly { label: string; href: string }[];
  clip: Clip;
};

export const apps: readonly App[] = [
  {
    id: "easyed",
    name: "EasyEd",
    summary: "Short video lessons, in a feed built around the subjects each student picks.",
    role: "Sole mobile engineer. I built the feed, adaptive streaming on Mux, offline caching, and the Jest and Detox test suites.",
    result: "20% lower bandwidth costs, with smooth playback on weak networks",
    links: [{ label: "EasyEd website", href: "https://www.easyed.app/" }],
    clip: { file: "easyed", aspect: 1120 / 546 },
  },
  {
    id: "spontaneous",
    name: "Spontaneous",
    summary: "A daily invite that gets you and your friends out of the house.",
    role: "I designed the real-time invite system on OneSignal and AWS, and the shared-element transitions in Reanimated.",
    result: "A steady 60fps, even on low-end Android phones",
    links: [
      { label: "Spontaneous website", href: "https://www.spon.co/" },
      { label: "App Store", href: "https://apps.apple.com/in/app/spontaneous-are-you-in/id6477750501" },
    ],
    clip: { file: "spontaneous", aspect: 1120 / 548 },
  },
  {
    id: "force-for-good",
    name: "Force For Good",
    summary: "Fundraising and social-impact software for charities and the companies that back them.",
    role: "I led three to four mobile developers, designed the Redux and Firestore sync layer, and set up testing for every donation and payment flow.",
    result: "About 40% fewer regression bugs, and a release every week",
    links: [
      { label: "Android listing", href: "https://www.appbrain.com/app/force-for-good/com.ffg.saas" },
    ],
    clip: { file: "force-for-good", aspect: 1120 / 532 },
  },
  {
    id: "agrim",
    name: "Agrim",
    summary: "One of India’s largest B2B marketplaces for farm supplies, with more than 60,000 products.",
    role: "I led the mobile architecture, including Google Maps route optimisation for last-mile delivery and Mixpanel analytics.",
    result: "Used by more than 30,000 retailers",
    links: [
      { label: "Agrim website", href: "https://agrim.app/" },
      { label: "Google Play", href: "https://play.google.com/store/apps/details?id=com.agrim.agrim" },
    ],
    clip: { file: "agrim", aspect: 1120 / 492 },
  },
];

export const openSource: readonly {
  name: string;
  summary: string;
  href: string;
  clip: Clip;
}[] = [
  {
    name: "Adviso AI",
    summary: "Product recommendations and live chat with OpenAI",
    href: "https://github.com/Rishu2505/adviso_ai",
    clip: { file: "adviso-ai", aspect: 480 / 1042 },
  },
  {
    name: "Vesko",
    summary: "A shoppable fashion feed",
    href: "https://github.com/Rishu2505/app_vesko",
    clip: { file: "vesko", aspect: 480 / 1044 },
  },
  {
    name: "Sentient",
    summary: "A library of AI agents you can chat with",
    href: "https://github.com/Rishu2505/Sentient",
    clip: { file: "sentient", aspect: 480 / 1042 },
  },
  {
    name: "Hipster",
    summary: "Offline location tracking, maps and bottom sheets",
    href: "https://github.com/Rishu2505/tasks_hipster",
    clip: { file: "hipster", aspect: 480 / 1042 },
  },
];
