# Mukesh Kumar, portfolio

A portfolio painted like an Indian goods truck. Scrolling walks you around a 3D truck and in through its back doors; the projects are the cargo, and most sections have something to press.

Built with Next.js, React and Three.js. No animation or UI libraries.

## Run it

```bash
npm install
npm run dev
```

`npm run build` makes the production build, `npm run lint` checks the code.

## Where things are

| Folder | What it holds |
| --- | --- |
| `src/content` | Every word about projects, career and skills. Edit here first. |
| `src/sections` | The page, top to bottom, one file per section. |
| `src/toys` | The small interactive demos inside the project panels. |
| `src/art` | Truck-art motifs as vector shapes, shared by the page and the 3D truck. |
| `src/scene` | The 3D ride: truck, painted textures, landscape, light and camera. |
| `src/components` | Header, horn, video clips, links and the motion setting. |

## Good to know

- To add a project, add it to a list in `src/content/work.ts`. A new venture also needs a toy in `src/sections/ventures.tsx`, a new client a colour in `src/sections/clients.tsx`, and earlier work a matchbox picture in `src/art/motifs.ts`.
- The toys use made-up data. They show an idea, not the real product.
- Clips play one at a time. Two videos at once make Chrome drop the page to 30 frames a second.
- Pausing motion, or preferring reduced motion, stops everything that moves by itself. Without WebGL the opening becomes a still picture.
