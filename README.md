# Mukesh Kumar, portfolio

A real-time 3D phone that comes apart as you scroll. Each project sits beside the part it relates to, from the NFC coil to the processor. Built with Next.js, React and Three.js.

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
| `src/components` | The header and project index, the full-screen `StopSection`, the `Labels` drawn to parts of the phone, and the `Stage` that mounts the 3D scene. |
| `src/scene` | The 3D scene. No React in here: `world.ts` runs it, `phone` builds the model, `poses.ts` directs it at every stop, and `theme.ts` sets each chapter's colours. |
| `public/media` | Project clips (`.mp4`) and their posters (`.jpg`). |

`src/content/route.ts` lists every stop in order. Each stop links a section (through `data-stop`) to a pose, so the page and the phone can't drift apart.

## Add a project

1. Add an entry to `src/content/work.ts`. The section and the index link follow from it.
2. Add a pose with the same `id` to `src/scene/poses.ts`: how the phone turns, how far it opens, and which part to frame.

To play footage on the phone's screen:

1. Export a short, silent clip and a poster with the same name:

   ```bash
   ffmpeg -i recording.mp4 -t 10 -an -vf "scale=1120:-2,fps=30" -c:v libx264 -pix_fmt yuv420p -crf 29 -movflags +faststart public/media/my-app.mp4
   ffmpeg -i public/media/my-app.mp4 -frames:v 1 -q:v 4 public/media/my-app.jpg
   ```

   Use `scale=480:-2` for a phone recording.

2. List it under `clips` in the project's entry, with its width divided by its height as `aspect`.

## Accessibility and fallbacks

- "Pause motion" freezes the phone, and the system's reduced-motion setting does the same by default.
- Without WebGL, projects with footage show a still image and the hero shows the photo. All text is ordinary HTML.
