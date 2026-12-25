# Mukesh Kumar, portfolio

A lake, and one day on it. Scrolling moves you across still water from first light to the next sunrise, and each project rises out of the lake as you reach it.

Built with Next.js, React and Three.js. The sky, mountains, water and sculptures are all generated in code; there are no 3D model files.

## Run it

```bash
npm install
npm run dev
```

`npm run build` makes the production build, `npm run lint` checks the code.

## Where things are

| Folder | What it holds |
| --- | --- |
| `src/content` | Every word about projects, career and skills, and the order of the route. |
| `src/sections` | The page, top to bottom. |
| `src/components` | Header, the 3D stage, the project layout and the motion setting. |
| `src/scene` | The lake: light, sky, water, camera and render loop. |
| `src/scene/sculptures` | What stands in the water, one file each. |

## Changing it

- **Words:** edit `src/content`.
- **A new project:** add it to `src/content/work.ts` and `src/content/route.ts`, then give it a place and a camera shot in `src/scene/shots.ts`.
- **The time of day:** each shot names a moment from `src/scene/daylight.ts`, which sets the colours, sun, stars and clouds.

## Good to know

- Clips play one at a time. Two videos at once make Chrome drop the page to 30 frames a second.
- Pausing motion, or preferring reduced motion, holds everything still. The page also works without WebGL or JavaScript.
