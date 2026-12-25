# Mukesh Kumar, portfolio

One swarm of 90,000 live particles forms a portrait, then rebuilds itself into each project as you scroll. Built with Next.js, React and Three.js.

## Run it

```bash
npm install
npm run dev
```

Before pushing, run `npm run lint`, `npm run typecheck` and `npm run build`.

## Where things live

| Folder | What it holds |
| --- | --- |
| `src/content` | All the words, links and dates. Most updates only touch this folder. |
| `src/sections` | The page sections, as plain HTML and CSS modules. |
| `src/components` | The header and project index, the full-screen `StopSection`, the self-stretching `FitTitle`, and the `Stage` that mounts the 3D scene. |
| `src/scene` | The 3D scene. No React in here: `world.ts` runs it, `swarm.ts` holds the particles, `shapes` builds what they form, and `theme.ts` sets each chapter's colours. |
| `public/media` | Project clips (`.mp4`) and their posters (`.jpg`). |

`src/content/route.ts` lists every stop in order. Each stop links a section (through `data-stop`) to a shape, so the page and the swarm can't drift apart.

## Add a project

Add an entry to `src/content/work.ts` with one of the shapes named in `src/content/stops.ts`. The section, the index link and the swarm follow from it. To draw a new shape, add its name there and a builder in `src/scene/shapes/index.ts`.

To show footage inside a `display` or `phones` shape:

1. Export a short, silent clip and a poster with the same name:

   ```bash
   ffmpeg -i recording.mp4 -t 10 -an -vf "scale=1120:-2,fps=30" -c:v libx264 -pix_fmt yuv420p -crf 29 -movflags +faststart public/media/my-app.mp4
   ffmpeg -i public/media/my-app.mp4 -frames:v 1 -q:v 4 public/media/my-app.jpg
   ```

   Use `scale=480:-2` for a phone recording.

2. List it under `clips` in the project's entry, with its width divided by its height as `aspect`.

## Accessibility and fallbacks

- "Pause motion" freezes the swarm, and the system's reduced-motion setting does the same by default.
- Without WebGL, projects with footage show a still image and the hero shows the photo. All text is ordinary HTML.
