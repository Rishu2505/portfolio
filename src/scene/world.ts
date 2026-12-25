import * as THREE from "three";
import { route } from "@/content/route";
import type { ShapeName } from "@/content/stops";
import { createJourney } from "./journey";
import { clamp, damp, lerp, smoothstep } from "./math";
import { createScreen } from "./screen";
import { buildShape, phoneOffset } from "./shapes";
import { createSwarm } from "./swarm";
import { createTheme, sampleTheme } from "./theme";

const FIELD_OF_VIEW = 34;
const DISTANCE = 10;
const INTRO_SECONDS = 2.6;
const VIEW_HEIGHT = 2 * Math.tan(THREE.MathUtils.degToRad(FIELD_OF_VIEW / 2)) * DISTANCE;

export type World = {
  setMotion(enabled: boolean): void;
  dispose(): void;
};

/** Shapes that differ only by aspect are cached separately. */
const shapeKey = (shape: ShapeName, aspect: number) => `${shape}-${aspect.toFixed(3)}`;

const places = route.map(({ id, shape, clips = [] }) => {
  const aspect = clips[0]?.aspect ?? 1;
  return { id, shape, clips, aspect, key: shapeKey(shape, aspect) };
});

export function createWorld(canvas: HTMLCanvasElement, options: { motion: boolean; onReady: () => void }): World {
  const compact = window.innerWidth < 768;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "high-performance" });
  renderer.setClearColor(0, 0);
  let pixelRatio = Math.min(window.devicePixelRatio, compact ? 2 : 1.75);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FIELD_OF_VIEW, 1, 0.1, 60);
  camera.position.z = DISTANCE;

  const swarm = createSwarm(compact ? 180 : 300);
  const body = new THREE.Group();
  body.add(swarm.points);
  scene.add(body);

  const screens = places.flatMap(({ clips }, stop) =>
    clips.map((clip, index) => {
      const screen = createScreen(clip, () => requestFrame());
      screen.mesh.position.x = clips.length > 1 ? phoneOffset(index, clips.length) : 0;
      body.add(screen.mesh);
      return { screen, stop, delay: index * 0.12 };
    }),
  );

  const journey = createJourney();
  const theme = createTheme();
  const last = places.length - 1;

  // Shapes are sampled one at a time, nearest first, so nothing blocks the page.
  const textures = new Map<string, THREE.Texture>();
  let building = false;
  let disposed = false;
  const buildNearest = (position: number) => {
    if (building) return;
    const missing = places
      .map((place, index) => ({ ...place, distance: Math.abs(index - position) }))
      .filter(({ key }) => !textures.has(key))
      .sort((a, b) => a.distance - b.distance)[0];
    if (!missing) return;
    building = true;
    buildShape(missing.shape, swarm.count, missing.aspect).then((cloud) => {
      if (disposed) return;
      textures.set(missing.key, swarm.toTexture(cloud));
      building = false;
      requestFrame();
    });
  };

  let motion = options.motion;
  let position = journey.position();
  let elapsed = 0;
  let intro = motion ? 0 : 1;
  let previous = 0;
  let frameHandle = 0;
  let ready = false;
  let slowFrames = 0;
  let wide = true;
  let viewWidth = VIEW_HEIGHT;
  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0, push: 0, movedAt: -10 };
  const root = document.documentElement;

  const layout = () => {
    const { clientWidth: width, clientHeight: height } = canvas;
    wide = width / height > 1;
    viewWidth = (VIEW_HEIGHT * width) / height;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);
    swarm.uniforms.uSize.value = height * pixelRatio * (compact ? 0.028 : 0.0235);
  };

  /** Where the swarm sits for a stop, and how large it is. */
  const composition = (index: number) => {
    const { id, shape } = places[index];
    const spread = shape === "phones" ? 6.1 : shape === "display" ? 4.4 : 4.2;
    const isList = id === "career" || id === "skills";
    if (!wide) {
      // Short phones leave less room above the title.
      const scale = Math.min(canvas.clientHeight < 700 ? 0.54 : 0.66, (viewWidth * 0.88) / spread);
      // Lists fill a narrow screen, so the swarm steps back behind the text.
      return { x: 0, y: isList ? 0 : VIEW_HEIGHT * 0.2, scale, strength: isList ? 0.16 : 1 };
    }
    if (id === "hero") return { x: 0, y: 0.35, scale: 1.12, strength: 1 };
    const room = Math.min(1, viewWidth / 9.4);
    return isList
      ? { x: viewWidth * 0.3, y: 0, scale: 0.85 * room, strength: 1 }
      : { x: viewWidth * 0.19, y: 0.5, scale: (shape === "phones" ? 0.86 : 0.98) * room, strength: 1 };
  };

  const render = (delta: number) => {
    elapsed += motion ? delta : 0;
    const target = journey.position();
    if (!motion) position = Math.round(target);
    else {
      // After a jump, pick up mid-morph next to the destination instead of
      // flicking through everything in between.
      if (Math.abs(target - position) > 1.6) position = clamp(target + (target > position ? -0.5 : 0.5), 0, last);
      position = damp(position, target, 6, delta);
      if (Math.abs(position - target) < 0.0004) position = target;
    }

    buildNearest(position);
    const index = Math.min(Math.floor(position), last);
    const next = Math.min(index + 1, last);
    const mix = position - index;
    const from = textures.get(places[index].key) ?? textures.get(places[next].key);
    if (!from) return true;
    swarm.uniforms.uFrom.value = from;
    swarm.uniforms.uTo.value = textures.get(places[next].key) ?? from;
    swarm.uniforms.uMix.value = mix;

    intro = motion ? Math.min(1, intro + delta / INTRO_SECONDS) : 1;
    pointer.x = damp(pointer.x, motion ? pointer.targetX : 0, 7, delta);
    pointer.y = damp(pointer.y, motion ? pointer.targetY : 0, 7, delta);
    pointer.push = damp(pointer.push, motion && elapsed - pointer.movedAt < 0.6 ? 1 : 0, 3, delta);
    const shock = swarm.uniforms.uShock.value as THREE.Vector3;
    shock.z = Math.min(1, shock.z + delta * 0.9);

    const a = composition(index);
    const b = composition(next);
    body.position.set(lerp(a.x, b.x, mix), lerp(a.y, b.y, mix), 0);
    body.scale.setScalar(lerp(a.scale, b.scale, mix));
    swarm.uniforms.uStrength.value = lerp(a.strength, b.strength, mix);
    body.rotation.y = Math.sin(elapsed * 0.45) * 0.16 + pointer.x * 0.22;
    body.rotation.x = Math.sin(elapsed * 0.37) * 0.05 - pointer.y * 0.12;

    sampleTheme(position, theme);
    swarm.uniforms.uInk.value.copy(theme.ink);
    swarm.uniforms.uSpark.value.copy(theme.spark);
    swarm.uniforms.uTime.value = elapsed;
    swarm.uniforms.uIntro.value = intro;
    swarm.uniforms.uPush.value = pointer.push;
    swarm.uniforms.uPointer.value.set((pointer.x * viewWidth) / 2, (pointer.y * VIEW_HEIGHT) / 2);
    root.style.setProperty("--ground", theme.ground.getStyle());
    root.style.setProperty("--ink", theme.ink.getStyle());
    root.style.setProperty("--spark", theme.spark.getStyle());

    screens.forEach(({ screen, stop, delay }) => {
      const offset = Math.abs(position - stop);
      const reveal = 1 - smoothstep(0.02 + (0.12 - delay * 0.25), 0.32 - delay * 0.2, offset);
      screen.update(offset < 1.3, reveal, motion && offset < 0.4 && !document.hidden);
    });

    renderer.render(scene, camera);
    if (!ready) {
      ready = true;
      options.onReady();
    }
    return position !== target || textures.size < new Set(places.map(({ key }) => key)).size;
  };

  const tick = (now: number) => {
    frameHandle = 0;
    const raw = (now - previous) / 1000;
    previous = now;
    const moving = render(clamp(raw, 0.001, 0.05));

    // Drop the resolution once if this machine can't keep up.
    if (ready && !building && pixelRatio > 1) {
      slowFrames = raw > 0.026 && raw < 0.2 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
      if (slowFrames > 40) {
        pixelRatio = 1;
        layout();
      }
    }
    if (motion || moving) requestFrame();
  };

  function requestFrame() {
    if (!frameHandle && !document.hidden && !disposed) frameHandle = requestAnimationFrame(tick);
  }

  const controller = new AbortController();
  const listen = { signal: controller.signal, passive: true };
  const toView = (event: PointerEvent) => ({
    x: (event.clientX / window.innerWidth) * 2 - 1,
    y: 1 - (event.clientY / window.innerHeight) * 2,
  });
  window.addEventListener("scroll", requestFrame, listen);
  window.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType !== "mouse") return;
      const { x, y } = toView(event);
      Object.assign(pointer, { targetX: x, targetY: y, movedAt: elapsed });
    },
    listen,
  );
  document.documentElement.addEventListener(
    "pointerleave",
    () => Object.assign(pointer, { targetX: 0, targetY: 0 }),
    listen,
  );
  window.addEventListener(
    "click",
    (event) => {
      if (!motion || !(event instanceof PointerEvent) || event.detail === 0) return;
      const { x, y } = toView(event);
      swarm.uniforms.uShock.value.set((x * viewWidth) / 2, (y * VIEW_HEIGHT) / 2, 0);
    },
    listen,
  );
  document.addEventListener(
    "visibilitychange",
    () => {
      if (document.hidden) screens.forEach(({ screen }) => screen.update(false, 0, false));
      requestFrame();
    },
    listen,
  );
  const observer = new ResizeObserver(() => {
    layout();
    requestFrame();
  });
  observer.observe(canvas);
  layout();
  renderer.compile(scene, camera);
  requestFrame();

  return {
    setMotion(enabled) {
      motion = enabled;
      requestFrame();
    },
    dispose() {
      disposed = true;
      controller.abort();
      observer.disconnect();
      journey.dispose();
      cancelAnimationFrame(frameHandle);
      screens.forEach(({ screen }) => screen.dispose());
      textures.forEach((texture) => texture.dispose());
      swarm.points.geometry.dispose();
      renderer.dispose();
    },
  };
}
