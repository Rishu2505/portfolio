import * as THREE from "three";
import { isFlipped, route } from "@/content/route";
import { createJourney } from "./journey";
import { clamp, damp, lerp, smoothstep } from "./math";
import { createPhone } from "./phone";
import { screenCard } from "./phone/artwork";
import { createDisplayMaterial, type Picture } from "./phone/display";
import { createFootage } from "./phone/footage";
import { WIDTH } from "./phone/shapes";
import { poses, type Pose } from "./poses";
import { createStudio } from "./studio";
import { applyTheme, themes } from "./theme";

const FIELD_OF_VIEW = 30;
const DISTANCE = 11.4;
const VIEW_HEIGHT = 2 * Math.tan(THREE.MathUtils.degToRad(FIELD_OF_VIEW / 2)) * DISTANCE;
const INTRO_SECONDS = 2.4;
const RING_SIZE = 8;
const ROW_SIZE = 4;
const ringColours = ["#ff5a1c", "#10191d", "#0b6b50", "#e4ecef", "#2b6cff", "#ff5a1c", "#10191d", "#0b6b50"];

export type World = {
  setMotion(enabled: boolean): void;
  dispose(): void;
};

const stops = route.map((stop) => ({ ...stop, pose: poses[stop.id] }));

/** Every numeric part of a pose, blended. */
function blend(a: Pose, b: Pose, t: number) {
  const mix = (key: "spread" | "front" | "rear" | "row" | "ring") => lerp(a[key], b[key], t);
  return {
    turn: a.turn.map((value, axis) => lerp(value, b.turn[axis], t)),
    zoom: Math.exp(lerp(Math.log(a.zoom), Math.log(b.zoom), t)),
    spread: mix("spread"),
    front: mix("front"),
    rear: mix("rear"),
    row: mix("row"),
    ring: mix("ring"),
  };
}

export function createWorld(canvas: HTMLCanvasElement, options: { motion: boolean; onReady: () => void }): World {
  const compact = window.innerWidth < 768;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.setClearColor(0, 0);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  let pixelRatio = Math.min(window.devicePixelRatio, 2);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FIELD_OF_VIEW, 1, 0.5, 40);
  camera.position.z = DISTANCE;
  const studio = createStudio(renderer);
  scene.environment = studio.environment;
  if (compact) studio.sun.shadow.mapSize.set(1024, 1024);
  scene.add(studio.sun);

  const phone = createPhone(studio.environment);
  const body = new THREE.Group();
  body.add(phone.root);
  scene.add(body);

  // Simpler phones that join in when a project needs a group.
  const { shell } = phone;
  const companions = Array.from({ length: RING_SIZE - 1 }, () => {
    const display = createDisplayMaterial();
    const shellMesh = new THREE.Mesh(shell.body, shell.material);
    const border = new THREE.Mesh(shell.screen, shell.border);
    border.scale.set(1.03, 1.015, 1);
    border.position.z = 0.0905;
    const screen = new THREE.Mesh(shell.screen, display.material);
    screen.position.z = 0.092;
    const sheen = new THREE.Mesh(shell.screen, shell.sheen);
    sheen.position.z = 0.094;
    const root = new THREE.Group().add(shellMesh, border, screen, sheen);
    shellMesh.castShadow = shellMesh.receiveShadow = true;
    root.visible = false;
    body.add(root);
    return { root, display };
  });

  const footage = stops.map(({ clips = [] }) => clips.map((clip) => createFootage(clip, () => requestFrame())));

  // Title cards are only drawn for the stops where the screen can be seen.
  const cards = new Map<number, Picture>();
  let photo: HTMLImageElement | undefined;
  const card = (index: number): Picture | undefined => {
    const stop = stops[index];
    if (!cards.has(index)) {
      const isHero = stop.id === "hero";
      if (isHero && !photo) return undefined;
      const texture = screenCard(stop.title, ...themes[stop.chapter].card, isHero ? photo : undefined);
      cards.set(index, { texture, aspect: 660 / 1448 });
    }
    return cards.get(index);
  };
  const picture = (index: number) => footage[index][0]?.picture ?? card(index);
  const ringCards = ringColours.map((colour): Picture => {
    const isLight = colour === "#e4ecef" || colour === "#ff5a1c";
    return { texture: screenCard("TapKro", colour, isLight ? "#10191d" : "#fff"), aspect: 660 / 1448 };
  });

  const journey = createJourney();
  const last = stops.length - 1;
  const rowIndex = stops.findIndex(({ pose }) => pose.row);
  const labels = [...document.querySelectorAll<HTMLElement>("[data-label]")].map((element) => {
    const [id, order] = element.dataset.label!.split(":");
    const index = stops.findIndex((stop) => stop.id === id);
    return { element, index, part: stops[index].pose.labels![Number(order)].part };
  });

  let motion = options.motion;
  let position = journey.position();
  let elapsed = 0;
  let intro = motion ? 0 : 1;
  let previous = 0;
  let frameHandle = 0;
  let ready = false;
  let disposed = false;
  let slowFrames = 0;
  let wide = true;
  let viewWidth = VIEW_HEIGHT;
  let pop = 0;
  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  const root = document.documentElement;
  const focusA = new THREE.Vector3();
  const focusB = new THREE.Vector3();
  const point = new THREE.Vector3();

  const layout = () => {
    const { clientWidth: width, clientHeight: height } = canvas;
    wide = width / height > 1;
    viewWidth = (VIEW_HEIGHT * width) / height;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);
  };

  /** Where the phone sits on screen for a stop, and how large it is. */
  const composition = (index: number) => {
    const { id, chapter, pose } = stops[index];
    const isList = id === "career" || id === "skills";
    if (!wide) {
      if (isList) return { x: viewWidth * 0.42, y: VIEW_HEIGHT * 0.3, scale: 0.4 };
      const isHero = id === "hero";
      const isShort = canvas.clientHeight < 700;
      let scale = isShort ? 0.5 : isHero ? 0.6 : 0.54;
      if (pose.row) scale = Math.min(0.62, (viewWidth * 0.9) / 4.9);
      else if (pose.turn[2] > 1) scale = Math.min(0.62, (viewWidth * 0.9) / 4.7);
      return { x: 0, y: VIEW_HEIGHT * (isHero ? 0.09 : 0.2), scale: scale * Math.min(1, viewWidth / 2.5) };
    }
    const room = Math.min(1, viewWidth / 9.2);
    if (id === "hero") return { x: 0, y: -0.1, scale: room };
    const side = isFlipped(chapter) ? -1 : 1;
    return { x: viewWidth * (isList ? 0.33 : pose.focus ? 0.255 : 0.215) * side, y: 0, scale: room };
  };

  const focusOf = (pose: Pose, out: THREE.Vector3) => (pose.focus ? phone.locate(pose.focus, out) : out.set(0, 0, 0));

  const render = (delta: number) => {
    elapsed += motion ? delta : 0;
    const target = journey.position();
    if (!motion) position = Math.round(target);
    else {
      // After a jump, pick up next to the destination instead of flicking
      // through everything in between.
      if (Math.abs(target - position) > 1.6) position = clamp(target + (target > position ? -0.6 : 0.6), 0, last);
      position = damp(position, target, 6, delta);
      if (Math.abs(position - target) < 0.0004) position = target;
    }
    const index = Math.min(Math.floor(position), last);
    const next = Math.min(index + 1, last);
    const mix = position - index;
    const [a, b] = [stops[index].pose, stops[next].pose];
    const pose = blend(a, b, mix);

    intro = motion ? Math.min(1, intro + delta / INTRO_SECONDS) : 1;
    pop = damp(pop, 0, 4, delta);
    pointer.x = damp(pointer.x, motion ? pointer.targetX : 0, 5, delta);
    pointer.y = damp(pointer.y, motion ? pointer.targetY : 0, 5, delta);

    // On load the parts fly together. A click makes them breathe apart again.
    const open = Math.pow(1 - intro, 3);
    phone.arrange(pose.spread + open * 1.1 + pop * 0.12, pose.front, pose.rear);

    const from = composition(index);
    const to = composition(next);
    const scale = pose.zoom * lerp(from.scale, to.scale, mix);
    const calm = 1 / Math.max(1, pose.zoom / 1.5);
    body.rotation.set(
      pose.turn[0] + (Math.sin(elapsed * 0.6) * 0.03 - pointer.y * 0.16) * calm + open * 0.5,
      pose.turn[1] + (Math.sin(elapsed * 0.45) * 0.07 + pointer.x * 0.28) * calm - open * 1.6,
      pose.turn[2],
    );
    body.scale.setScalar(scale);
    // The part in focus stays put on screen while the phone turns around it.
    point.lerpVectors(focusOf(a, focusA), focusOf(b, focusB), mix).multiplyScalar(-scale).applyEuler(body.rotation);
    body.position.set(
      lerp(from.x, to.x, mix) + point.x,
      lerp(from.y, to.y, mix) + point.y + Math.sin(elapsed * 0.8) * 0.03,
      point.z,
    );

    footage.forEach((clips, stop) => {
      const offset = Math.abs(position - stop);
      clips.forEach((clip) => clip.update(offset < 1.3, motion && offset < 0.45 && !document.hidden));
    });
    const wipe = smoothstep(0.25, 0.75, mix);
    phone.display.show(picture(index), picture(next), wipe);

    const spin = elapsed * 0.25;
    const slot = (order: number, object: THREE.Object3D) => {
      const angle = (order / RING_SIZE) * Math.PI * 2 + spin;
      const inRow = order < ROW_SIZE ? pose.row : 0;
      object.position.set(
        (order - (ROW_SIZE - 1) / 2) * (WIDTH + 0.16) * inRow + Math.sin(angle) * 3 * pose.ring,
        0,
        Math.cos(angle) * 3 * pose.ring - order * 0.01,
      );
      object.rotation.y = pose.ring * (((angle + Math.PI) % (Math.PI * 2)) - Math.PI);
    };
    slot(0, phone.root);
    const isRing = pose.ring > pose.row;
    companions.forEach(({ root: companion, display }, i) => {
      const order = i + 1;
      companion.visible = pose.ring > 0.02 || (pose.row > 0.02 && order < ROW_SIZE);
      if (!companion.visible) return;
      slot(order, companion);
      const image = isRing ? ringCards[order] : footage[rowIndex][order]?.picture;
      display.show(image, image, 0);
    });

    phone.chips.forEach((material, name) => {
      const lit = Math.max(a.focus === name ? 1 - mix * 2 : 0, b.focus === name ? mix * 2 - 1 : 0);
      material.emissiveIntensity = Math.max(0, lit) * (0.42 + Math.sin(elapsed * 2.4) * 0.12);
    });

    applyTheme(position, root);
    body.updateMatrixWorld();
    labels.forEach(({ element, index: stop, part }) => {
      const strength = 1 - smoothstep(0.02, 0.2, Math.abs(position - stop));
      element.style.opacity = strength.toFixed(3);
      if (!strength) return;
      phone.locate(part, point, true).applyMatrix4(phone.root.matrixWorld).project(camera);
      element.style.transform = `translate(${((point.x + 1) / 2) * canvas.clientWidth}px, ${((1 - point.y) / 2) * canvas.clientHeight}px)`;
    });

    renderer.render(scene, camera);
    if (!ready) {
      ready = true;
      options.onReady();
    }
    return position !== target;
  };

  const tick = (now: number) => {
    frameHandle = 0;
    const raw = (now - previous) / 1000;
    previous = now;
    const moving = render(clamp(raw, 0.001, 0.05));

    // Drop the resolution once if this machine can't keep up.
    if (ready && pixelRatio > 1) {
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

  const image = new Image();
  image.src = "/portrait.png";
  image.decode().then(() => {
    photo = image;
    requestFrame();
  });

  const controller = new AbortController();
  const listen = { signal: controller.signal, passive: true };
  window.addEventListener("scroll", requestFrame, listen);
  window.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType !== "mouse") return;
      pointer.targetX = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.targetY = 1 - (event.clientY / window.innerHeight) * 2;
    },
    listen,
  );
  root.addEventListener("pointerleave", () => Object.assign(pointer, { targetX: 0, targetY: 0 }), listen);
  window.addEventListener("click", () => (pop = motion ? 1 : 0), listen);
  document.addEventListener(
    "visibilitychange",
    () => {
      if (document.hidden) footage.flat().forEach((clip) => clip.update(false, false));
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
  companions.forEach(({ root: companion }) => (companion.visible = true));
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
      footage.flat().forEach((clip) => clip.dispose());
      renderer.dispose();
    },
  };
}
