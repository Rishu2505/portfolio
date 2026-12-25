export type Role = {
  id: string;
  company: string;
  title: string;
  /** Start year, shown as the landmark in the 3D scene. */
  year: string;
  period: string;
  place: string;
  points: readonly string[];
};

export const roles: readonly Role[] = [
  {
    id: "strng",
    company: "STRNG",
    title: "Full-stack engineer",
    year: "2026",
    period: "January 2026 to present",
    place: "Remote contract",
    points: [
      "I set the mobile architecture for a five-person team and review every mobile and full-stack pull request.",
      "I designed how Apollo, Realm and MMKV work together, so a workout survives the app being killed halfway through.",
      "I cut initial load on the Next.js site by about 35%.",
    ],
  },
  {
    id: "micro1",
    company: "micro1",
    title: "Senior React Native engineer",
    year: "2024",
    period: "May 2024 to September 2025",
    place: "Los Angeles, remote",
    points: [
      "I shipped EasyEd and Spontaneous, and earned a performance bonus for the work.",
      "I kept client apps at 60fps on low-end Android phones with Reanimated and Skia.",
      "I mentored junior engineers on React Native performance.",
    ],
  },
  {
    id: "force-for-good",
    company: "Force For Good",
    title: "Senior software engineer and mobile tech lead",
    year: "2023",
    period: "June 2023 to March 2024",
    place: "Singapore, remote",
    points: [
      "I first led the app through Applify. When the client took it in-house, they hired me directly.",
      "I ran architecture, sprint planning, code review and delivery for the mobile team.",
    ],
  },
  {
    id: "applify",
    company: "Applify",
    title: "Senior software engineer and mobile team lead",
    year: "2020",
    period: "November 2020 to May 2023",
    place: "Mohali, remote",
    points: [
      "I led three to five mobile engineers across several client products, and was named Star Performer.",
      "For Lukoil I built a PCI-DSS compliant fuel payment module, with zero payment incidents after launch.",
      "I also led Agrim, DealSmart and Fleet Sweat.",
    ],
  },
  {
    id: "capanicus",
    company: "Capanicus",
    title: "Software engineer, then senior mobile engineer",
    year: "2016",
    period: "February 2016 to October 2020",
    place: "Mohali",
    points: [
      "I started in native Android and moved to React Native.",
      "I built the company’s first production video calling, on WebRTC and Jitsi.",
      "I built an encrypted NFC payment system that passed an external security audit.",
    ],
  },
];
