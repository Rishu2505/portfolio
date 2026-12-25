export type System = {
  id: string;
  name: string;
  role: string;
  summary: string;
  detail: string;
  stack: readonly string[];
  /** The architecture, drawn as a constellation. x and y run from -1 to 1. */
  nodes: readonly { label: string; x: number; y: number }[];
  /** Pairs of node indexes. */
  links: readonly (readonly [number, number])[];
};

export const systems: readonly System[] = [
  {
    id: "tapkro",
    name: "TapKro",
    role: "Founder and system architect, 2024 to present",
    summary: "A local delivery platform for Himachal Pradesh: eight apps sharing one codebase.",
    detail:
      "Shoppers, riders, merchants and admins each get their own app, all served by one API at the edge. PostGIS works out the delivery zones, and CI rejects any service below 90% test coverage.",
    stack: ["Expo", "Next.js", "Hono", "tRPC", "Cloudflare Workers", "PostGIS", "Terraform"],
    nodes: [
      { label: "Hono API", x: 0, y: 0 },
      { label: "Consumer app", x: -0.62, y: 0.78 },
      { label: "Rider app", x: 0.1, y: 0.95 },
      { label: "Merchant app", x: 0.8, y: 0.62 },
      { label: "Customer web", x: 0.95, y: -0.12 },
      { label: "Merchant web", x: 0.5, y: -0.78 },
      { label: "Admin web", x: -0.32, y: -0.85 },
      { label: "Admin dashboard", x: -0.92, y: -0.08 },
    ],
    links: [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [0, 7]],
  },
  {
    id: "tryon-ugc",
    name: "TryOn UGC",
    role: "Founder and architect, 2025 to present",
    summary: "Virtual try-on and video ads for fashion and beauty brands.",
    detail:
      "A garment photo and a selfie become a try-on preview. A second pipeline writes the script, voices it, cuts the video and schedules the post.",
    stack: ["Expo", "Supabase", "Replicate", "GPT-4o", "ElevenLabs", "BullMQ", "RevenueCat"],
    nodes: [
      { label: "Garment", x: -0.95, y: 0.8 },
      { label: "Selfie", x: -0.85, y: 0.08 },
      { label: "Try-on", x: -0.15, y: 0.55 },
      { label: "Script", x: -0.55, y: -0.65 },
      { label: "Voiceover", x: 0.12, y: -0.35 },
      { label: "Video", x: 0.62, y: 0.22 },
      { label: "Social posts", x: 0.95, y: 0.88 },
    ],
    links: [[0, 2], [1, 2], [3, 4], [4, 5], [2, 5], [5, 6]],
  },
  {
    id: "pca-dictation",
    name: "PCA Dictation Agent",
    role: "Contract for Caisson Ventures, October to December 2025",
    summary: "Field engineers describe a building out loud and get a finished property report.",
    detail:
      "It works offline and syncs on reconnect. Every correction an engineer makes goes back into the comment library, so the next match is better.",
    stack: ["React Native", "WatermelonDB", "FastAPI", "Whisper", "GPT-4o", "pgvector"],
    nodes: [
      { label: "Dictation", x: -0.95, y: 0.15 },
      { label: "Whisper", x: -0.45, y: 0.75 },
      { label: "GPT-4o", x: 0.2, y: 0.5 },
      { label: "Embeddings", x: 0.72, y: 0.9 },
      { label: "Comment library", x: 0.88, y: 0.02 },
      { label: "Observation", x: 0.22, y: -0.35 },
      { label: "PDF report", x: -0.4, y: -0.8 },
    ],
    links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 2], [5, 6]],
  },
  {
    id: "genio",
    name: "Genio",
    role: "Contract, October to December 2025",
    summary: "An AI tutor with separate experiences for parents, teachers and school admins.",
    detail:
      "Four strict layers keep screens away from the database, and a single state machine decides what each signed-in person can see.",
    stack: ["Expo", "Supabase", "GPT-4o-mini", "TanStack Query", "Zustand"],
    nodes: [
      { label: "Parent", x: -0.95, y: 0.75 },
      { label: "Teacher", x: -0.98, y: 0.02 },
      { label: "School admin", x: -0.75, y: -0.72 },
      { label: "Screen", x: -0.38, y: 0.1 },
      { label: "Hook", x: 0.05, y: 0.42 },
      { label: "Service", x: 0.45, y: 0 },
      { label: "Supabase", x: 0.92, y: 0.55 },
      { label: "OpenAI", x: 0.85, y: -0.62 },
    ],
    links: [[0, 3], [1, 3], [2, 3], [3, 4], [4, 5], [5, 6], [5, 7]],
  },
  {
    id: "video-engine",
    name: "Video Automation Engine",
    role: "Contract and R&D, October to December 2025",
    summary: "Goes from an idea to a published short video, with a person approving each one.",
    detail:
      "AI writes the script, generates the footage and records the voice. FFmpeg assembles and subtitles it, and nothing is published until someone signs off.",
    stack: ["Python", "GPT-4o", "WAN-2.1", "ElevenLabs", "MoviePy", "FFmpeg"],
    nodes: [
      { label: "Script", x: -0.95, y: 0.1 },
      { label: "Footage", x: -0.42, y: 0.78 },
      { label: "Voice", x: -0.4, y: -0.62 },
      { label: "Edit", x: 0.05, y: 0.08 },
      { label: "Approval", x: 0.48, y: 0.45 },
      { label: "Facebook", x: 0.85, y: 0.95 },
      { label: "Instagram", x: 0.98, y: 0.25 },
      { label: "YouTube", x: 0.78, y: -0.5 },
    ],
    links: [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [4, 5], [4, 6], [4, 7]],
  },
];
