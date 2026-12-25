# Mukesh Kumar, portfolio

A scroll-driven flight through a real-time 3D mountain valley, from dusk to sunrise. Built with Next.js, React and Three.js.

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
| `src/components` | The header, the pinned `Stop` layout, and the `Stage` that mounts the 3D scene. |
| `src/scene` | The 3D world. No React in here: `world.ts` runs it and each other file builds one part. |
| `public/media` | Project clips (`.mp4`) and their posters (`.jpg`). |

`src/content/stops.ts` is the route. Each stop links a section (through `data-stop`) to a place in the valley, so the page and the camera can't drift apart.

## Add an app

1. Export a short, silent clip and a poster with the same name:

   ```bash
   ffmpeg -i recording.mp4 -t 10 -an -vf "scale=1120:-2,fps=30" -c:v libx264 -pix_fmt yuv420p -crf 29 -movflags +faststart public/media/my-app.mp4
   ffmpeg -i public/media/my-app.mp4 -frames:v 1 -q:v 4 public/media/my-app.jpg
   ```

   Use `scale=480:-2` for a phone recording.

2. Add an entry to `src/content/apps.ts`. The section, the device and the camera stop follow from it.

## Accessibility and fallbacks

- "Pause motion" freezes the scene, and the system's reduced-motion setting does the same by default.
- Without WebGL, each project shows a still image. All text is ordinary HTML.
