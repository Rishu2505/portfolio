/**
 * Truck-art motifs, drawn once as plain paths. The page renders them as SVG
 * and the 3D truck paints them onto its bodywork, so both always match.
 * Every motif fits a square from -100 to 100.
 */
export type Layer = { d: string; fill: string; stroke?: string; width?: number };

export const paint = {
  red: "#c81e17",
  marigold: "#ffb400",
  green: "#00713f",
  blue: "#0059a8",
  sky: "#54c0ee",
  pink: "#d9176f",
  white: "#fffdf8",
  black: "#17120f",
} as const;

const { red, marigold, green, blue, sky, pink, white, black } = paint;
const round = (value: number) => Math.round(value * 10) / 10;

export const circle = (x: number, y: number, r: number) =>
  `M${round(x - r)} ${round(y)}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0z`;
const rect = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}z`;

/** One petal pointing along `angle`, from `inner` to `outer`. */
function petal(angle: number, inner: number, outer: number, width: number, x = 0, y = 0) {
  const at = (radius: number, side: number) => {
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    return `${round(x + cos * radius - sin * side)} ${round(y + sin * radius + cos * side)}`;
  };
  const belly = inner + (outer - inner) * 0.55;
  return `M${at(inner, 0)}Q${at(belly, width)} ${at(outer, 0)}Q${at(belly, -width)} ${at(inner, 0)}z`;
}

const petals = (count: number, inner: number, outer: number, width: number, turn = 0) =>
  Array.from({ length: count }, (_, index) => petal(((index + turn) / count) * Math.PI * 2, inner, outer, width)).join("");

export const rosette = (a: string = red, b: string = marigold, c: string = white): Layer[] => [
  { d: petals(16, 20, 98, 22), fill: black },
  { d: petals(16, 20, 92, 17), fill: a },
  { d: petals(16, 16, 72, 15, 0.5), fill: c },
  { d: petals(12, 10, 56, 15), fill: b },
  { d: petals(8, 4, 36, 14, 0.5), fill: a },
  { d: circle(0, 0, 13), fill: black },
  { d: circle(0, 0, 8), fill: c },
];

export const lotus = (a: string = pink, b: string = white): Layer[] => {
  const fan = (count: number, spread: number, outer: number, width: number) =>
    Array.from({ length: count }, (_, index) => petal(-Math.PI / 2 + (index / (count - 1) - 0.5) * spread, 0, outer, width, 0, 48)).join("");
  return [
    { d: fan(7, 2.75, 104, 34), fill: black },
    { d: fan(7, 2.75, 97, 28), fill: a },
    { d: fan(5, 1.7, 88, 22), fill: b },
    { d: fan(3, 0.75, 70, 18), fill: a },
    { d: "M-72 52Q0 92 72 52Q0 66-72 52z", fill: green, stroke: black, width: 3 },
  ];
};

export const peacock = (): Layer[] => {
  const feathers = Array.from({ length: 11 }, (_, index) => {
    const angle = -Math.PI / 2 + (index / 10 - 0.5) * 3.3;
    return { angle, x: Math.cos(angle) * 72, y: 28 + Math.sin(angle) * 78 };
  });
  return [
    { d: feathers.map(({ angle }) => petal(angle, 0, 102, 26, 0, 28)).join(""), fill: black },
    { d: feathers.map(({ angle }) => petal(angle, 0, 96, 20, 0, 28)).join(""), fill: green },
    { d: feathers.map(({ x, y }) => circle(x, y, 11)).join(""), fill: marigold },
    { d: feathers.map(({ x, y }) => circle(x, y, 7)).join(""), fill: blue },
    { d: feathers.map(({ x, y }) => circle(x, y, 3)).join(""), fill: white },
    { d: "M-4 86C-40 78-38 34-14 20C-4 12-10-6-8-18C-6-36 20-38 24-20L38-14L24-9C26 14 40 26 34 52C30 74 16 88-4 86z", fill: sky, stroke: black, width: 4 },
    { d: "M-16 62C-20 44-6 32 8 34C14 50 4 68-16 62z", fill: marigold, stroke: black, width: 3 },
    { d: circle(12, -20, 4), fill: black },
    { d: `M4-35L-2-54M9-36L9-57M14-35L20-54${circle(-2, -56, 4)}${circle(9, -59, 4)}${circle(20, -56, 4)}`, fill: pink, stroke: black, width: 2.5 },
  ];
};

/** The watchful eye painted on trucks to keep envy away. */
export const eye = (): Layer[] => [
  { d: "M-96 0Q0-86 96 0Q0 86-96 0z", fill: white, stroke: black, width: 9 },
  { d: circle(0, 0, 36), fill: blue },
  { d: circle(0, 0, 19), fill: black },
  { d: circle(10, -11, 7), fill: white },
  { d: "M-90-34Q0-112 90-34Q0-92-90-34z", fill: black },
];

/** Lemon and chillies on a string, hung up for luck. */
export const charm = (): Layer[] => [
  { d: "M0-100V96", fill: "none", stroke: black, width: 4 },
  ...[-34, -14, 6].flatMap((y, index): Layer[] => [
    { d: `M0 ${y}C${-22} ${y - 6}-52 ${y + 4}-62 ${y + 30}C-40 ${y + 26}-14 ${y + 22} 0 ${y + 8}z`, fill: index % 2 ? red : green, stroke: black, width: 3 },
    { d: `M0 ${y}C22 ${y - 6} 52 ${y + 4} 62 ${y + 30}C40 ${y + 26} 14 ${y + 22} 0 ${y + 8}z`, fill: index % 2 ? green : red, stroke: black, width: 3 },
  ]),
  { d: "M0 34C32 34 36 76 0 84C-36 76-32 34 0 34z", fill: marigold, stroke: black, width: 4 },
  { d: circle(0, -62, 12), fill: black },
];

/** The truck from above, for the road on the way through the career section. */
export const truckFromAbove = (): Layer[] => [
  { d: rect(-46, -52, 10, 26) + rect(36, -52, 10, 26) + rect(-46, 40, 10, 30) + rect(36, 40, 10, 30), fill: black },
  { d: "M-36-96H36Q40-96 40-88V-48H-40V-88Q-40-96-36-96z", fill: red, stroke: black, width: 4 },
  { d: "M-30-82H30L34-64H-34z", fill: sky, stroke: black, width: 3 },
  { d: rect(-40, -44, 80, 138), fill: marigold, stroke: black, width: 4 },
  { d: rect(-32, -36, 64, 122), fill: green, stroke: white, width: 3 },
  ...rosette().map((layer) => ({ ...layer, d: scalePath(layer.d, 0.27, 0, 25) })),
];

/** Scales and moves a path made only of absolute M, Q, L and the circles above. */
function scalePath(d: string, scale: number, x: number, y: number) {
  return d.replace(/([MQLa])([^MQLaz]*)|z/g, (whole, command: string | undefined, body: string) => {
    if (!command) return whole;
    const numbers = body.match(/-?[\d.]+/g)!.map(Number);
    if (command === "a") return `a${round(numbers[0] * scale)} ${round(numbers[1] * scale)} 0 1 0 ${round(numbers[5] * scale)} 0`;
    return command + numbers.map((value, index) => round(value * scale + (index % 2 ? y : x))).join(" ");
  });
}

const drop = (): Layer[] => [
  { d: "M0-90C30-40 60-6 60 30A60 60 0 0 1-60 30C-60-6-30-40 0-90z", fill: red, stroke: black, width: 6 },
  { d: "M-34 34A34 34 0 0 0 0 68", fill: "none", stroke: white, width: 9 },
];
const bag = (): Layer[] => [
  { d: "M-32-28V-52A32 32 0 0 1 32-52V-28", fill: "none", stroke: black, width: 10 },
  { d: "M-62-34H62L74 84H-74z", fill: pink, stroke: black, width: 6 },
  { d: petals(8, 6, 36, 12), fill: marigold },
  { d: circle(0, 0, 8), fill: white },
];
const heart = (): Layer[] => [
  { d: "M0 84C-120 6-88-76-40-72C-16-70-4-52 0-38C4-52 16-70 40-72C88-76 120 6 0 84z", fill: red, stroke: black, width: 6 },
  { d: "M-92 6H-40L-22-28L4 40L24-8L34 6H92", fill: "none", stroke: white, width: 9 },
];
const camera = (): Layer[] => [
  { d: "M44-14L92-46V46L44 14z", fill: marigold, stroke: black, width: 6 },
  { d: "M-88-50H34Q46-50 46-38V38Q46 50 34 50H-76Q-88 50-88 38z", fill: blue, stroke: black, width: 6 },
  { d: circle(-22, 0, 32), fill: white, stroke: black, width: 5 },
  { d: circle(-22, 0, 17), fill: red },
];
const coin = (): Layer[] => [
  { d: circle(-24, 0, 62), fill: marigold, stroke: black, width: 6 },
  { d: circle(-24, 0, 46), fill: "none", stroke: red, width: 5 },
  { d: "M-46-24H-4M-46-8H-4M-34-24Q-6-24-10-8Q-14 8-44 8L-12 34", fill: "none", stroke: black, width: 8 },
  { d: "M50-34Q68 0 50 34M70-50Q96 0 70 50", fill: "none", stroke: white, width: 9 },
];
const golf = (): Layer[] => [
  { d: "M-16 40H16L5 96H-5z", fill: red, stroke: black, width: 5 },
  { d: circle(0, -14, 58), fill: white, stroke: black, width: 6 },
  { d: [[-22, -34], [4, -42], [28, -28], [-34, -8], [-8, -14], [18, -4], [40, 0], [-20, 14], [8, 22]].map(([x, y]) => circle(x, y, 5)).join(""), fill: sky },
];

/** The picture on each matchbox label, by project id. */
export const labels: Record<string, () => Layer[]> = {
  lukoil: drop,
  dealsmart: bag,
  "fleet-sweat": heart,
  meetn: camera,
  liecoin: coin,
  "anova-golf": golf,
};
