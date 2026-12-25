import * as THREE from "three";
import { createLandscape } from "./landscape";
import { clamp, damp, lerp, smoothstep } from "./math";
import { createStudio } from "./studio";
import { createTruck } from "./truck";

const FIELD_OF_VIEW = 32;
const SPEED = 5;

export type Ride = {
  setMotion(enabled: boolean): void;
  /** Bounces the truck, as if it had just been honked. */
  honk(): void;
  dispose(): void;
};

type Options = {
  /** The tall element whose scroll position drives the camera. */
  track: HTMLElement;
  cargo: readonly string[];
  motion: boolean;
  onReady: () => void;
};

/** The camera's lap of the truck: front, side, back, then in through the doors. */
const shots = [
  { at: 0, camera: [11.5, 2.3, 9.8], target: [0.9, 2.35, 0.9] },
  { at: 0.34, camera: [-1.2, 2.5, 14], target: [-0.4, 2.1, 0] },
  { at: 0.62, camera: [-13, 2.7, 3.6], target: [-2, 2.2, 0] },
  { at: 0.76, camera: [-10.4, 2.3, 0], target: [0, 2.2, 0] },
  { at: 1, camera: [-5.3, 2.12, 0], target: [0, 2.05, 0] },
] as const;

export function createRide(canvas: HTMLCanvasElement, options: Options): Ride {
  const compact = window.innerWidth < 768;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.setClearColor(0, 0);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  let pixelRatio = Math.min(window.devicePixelRatio, 2);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FIELD_OF_VIEW, 1, 0.3, 140);
  const { environment, sun } = createStudio(renderer);
  scene.environment = environment;
  scene.environmentIntensity = 0.55;
  if (compact) sun.shadow.mapSize.set(1024, 1024);
  const truck = createTruck(options.cargo);
  const landscape = createLandscape(compact ? 26 : 10);
  scene.add(sun, truck.root, landscape.root);

  const path = (key: "camera" | "target") => new THREE.CatmullRomCurve3(shots.map((shot) => new THREE.Vector3(...shot[key])), false, "catmullrom", 0.4);
  const [cameraPath, targetPath] = [path("camera"), path("target")];
  const target = new THREE.Vector3();
  const sideways = new THREE.Vector3();

  let motion = options.motion;
  let distance = 0;
  let elapsed = 0;
  let progress = 0;
  let bounce = 0;
  let previous = 0;
  let frameHandle = 0;
  let ready = false;
  let onScreen = true;
  let disposed = false;
  let slowFrames = 0;
  let aspect = 1;
  const pointer = { x: 0, target: 0 };

  const layout = () => {
    const { clientWidth: width, clientHeight: height } = canvas;
    aspect = width / height;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);
  };

  const scrolled = () => {
    const box = options.track.getBoundingClientRect();
    const room = box.height - window.innerHeight;
    return room > 1 ? clamp(-box.top / room) : 0;
  };

  const render = (delta: number) => {
    const goal = scrolled();
    progress = ready ? damp(progress, goal, 7, delta) : goal;
    if (Math.abs(progress - goal) < 0.0002) progress = goal;

    // The truck slows to a stop before its doors open.
    const speed = motion ? SPEED * (1 - smoothstep(0.55, 0.72, progress)) : 0;
    distance += speed * delta;
    elapsed += motion ? delta : 0;
    truck.roll(distance);
    landscape.drive(distance);
    truck.openDoors(smoothstep(0.76, 0.92, progress));

    bounce = motion ? damp(bounce, 0, 2.2, delta) : 0;
    const rumble = (speed / SPEED) * 0.012;
    truck.body.position.y = Math.sin(elapsed * 17) * rumble + Math.abs(Math.sin(elapsed * 13)) * bounce * 0.16;
    truck.body.rotation.x = Math.sin(elapsed * 2.1) * rumble * 0.9 + Math.sin(elapsed * 15) * bounce * 0.035;
    truck.body.rotation.z = Math.sin(elapsed * 1.6) * rumble * 0.6;

    // Shots are not evenly spaced, so find the leg we are on.
    const leg = Math.max(0, shots.findLastIndex(({ at }, index) => at <= progress && index < shots.length - 1));
    const along = clamp((progress - shots[leg].at) / (shots[leg + 1].at - shots[leg].at));
    const t = (leg + lerp(along, smoothstep(0, 1, along), 0.75)) / (shots.length - 1);
    cameraPath.getPoint(t, camera.position);
    targetPath.getPoint(t, target);

    // Tall screens step back to fit the truck, except inside the doors.
    const opening = 1 - smoothstep(0, 0.3, progress);
    const inside = smoothstep(0.76, 1, progress);
    // Seen from behind the truck is narrow, so there is less need to.
    const rear = smoothstep(0.4, 0.7, progress);
    const back = lerp(Math.max(1, lerp(1.2, 0.72, rear) / aspect), Math.max(1, 0.78 / aspect), inside);
    camera.position.sub(target).multiplyScalar(back).add(target);
    camera.position.y = Math.max(camera.position.y, 1.2);
    camera.lookAt(target);
    pointer.x = damp(pointer.x, motion ? pointer.target : 0, 4, delta);
    sideways.setFromMatrixColumn(camera.matrixWorld, 0);
    camera.position.addScaledVector(sideways, pointer.x * 0.7 * (1 - inside));
    camera.lookAt(target);
    // At the start, leave room for the words: on the left, or below on phones.
    const { clientWidth: width, clientHeight: height } = canvas;
    if (aspect > 1) camera.setViewOffset(width, height, -width * 0.17 * opening, 0, width, height);
    else camera.setViewOffset(width, height, 0, height * lerp(-0.06, 0.13, opening), width, height);

    renderer.render(scene, camera);
    if (!ready) {
      ready = true;
      options.onReady();
    }
    return progress !== goal;
  };

  const tick = (now: number) => {
    frameHandle = 0;
    const raw = (now - previous) / 1000;
    previous = now;
    const moving = render(clamp(raw, 0.001, 0.05));
    if (pixelRatio > 1) {
      // Drop the resolution once if this machine can't keep up.
      slowFrames = raw > 0.026 && raw < 0.2 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
      if (slowFrames > 40) {
        pixelRatio = 1;
        layout();
      }
    }
    if (motion || moving) requestFrame();
  };

  function requestFrame() {
    if (!frameHandle && onScreen && !document.hidden && !disposed) frameHandle = requestAnimationFrame(tick);
  }

  const controller = new AbortController();
  const listen = { signal: controller.signal, passive: true };
  window.addEventListener("scroll", requestFrame, listen);
  document.addEventListener("visibilitychange", requestFrame, listen);
  window.addEventListener("pointermove", (event) => event.pointerType === "mouse" && (pointer.target = (event.clientX / window.innerWidth) * 2 - 1), listen);
  const resize = new ResizeObserver(() => {
    layout();
    requestFrame();
  });
  resize.observe(canvas);
  // Nothing is drawn once the ride has scrolled away.
  const visibility = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    requestFrame();
  });
  visibility.observe(options.track);
  layout();
  requestFrame();

  return {
    setMotion(enabled) {
      motion = enabled;
      requestFrame();
    },
    honk() {
      bounce = 1;
      requestFrame();
    },
    dispose() {
      disposed = true;
      controller.abort();
      resize.disconnect();
      visibility.disconnect();
      cancelAnimationFrame(frameHandle);
      renderer.dispose();
    },
  };
}
