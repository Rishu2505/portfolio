import * as THREE from "three";
import { profile } from "@/content/profile";
import { clipsOf, route } from "@/content/route";
import { createDaylight } from "./daylight";
import { createJourney } from "./journey";
import { clamp, damp, lerp, smoothstep } from "./math";
import { createDoorways } from "./sculptures/doorways";
import { createFilms } from "./sculptures/films";
import { createFrames } from "./sculptures/frames";
import { createLanterns } from "./sculptures/lanterns";
import { createName } from "./sculptures/name";
import { createPlanets } from "./sculptures/planets";
import { createRings } from "./sculptures/rings";
import { createSilk } from "./sculptures/silk";
import { createVoice } from "./sculptures/voice";
import { places, shots } from "./shots";
import { createSky } from "./sky";
import { createWater } from "./water";

const FIELD_OF_VIEW = 36;
const INTRO_SECONDS = 3.6;

export type World = {
  setMotion(enabled: boolean): void;
  dispose(): void;
};

const stops = route.map((stop) => ({ ...stop, shot: shots[stop.id] }));
const last = stops.length - 1;
const indexOf = (id: string) => stops.findIndex((stop) => stop.id === id);

export function createWorld(canvas: HTMLCanvasElement, options: { motion: boolean; onReady: () => void }): World {
  const compact = window.innerWidth < 768;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.setClearColor(0, 0);
  let pixelRatio = Math.min(window.devicePixelRatio, compact ? 2 : 1.75);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FIELD_OF_VIEW, 1, 0.3, 4000);
  const daylight = createDaylight();
  const { uniforms: light } = daylight;
  const sky = createSky(daylight);
  const water = createWater(sky);
  const haze = new THREE.FogExp2(0, 0.0075);
  const sun = new THREE.DirectionalLight();
  scene.fog = haze;
  scene.add(sky.mesh, water.mesh, sun, sun.target);

  // Metal is only as good as what it reflects, so it reflects the real sky.
  const surroundings = new THREE.Scene();
  surroundings.add(new THREE.Mesh(sky.mesh.geometry, sky.mesh.material));
  const cube = new THREE.WebGLCubeRenderTarget(128, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const cubeCamera = new THREE.CubeCamera(0.1, 10, cube);
  scene.environment = cube.texture;

  const metal = new THREE.MeshStandardMaterial({ color: "#efe6da", metalness: 1, roughness: 0.15 });
  const mirror = new THREE.MeshStandardMaterial({ color: "#f6efe6", metalness: 1, roughness: 0.04 });
  const graphite = new THREE.MeshStandardMaterial({ color: "#5d6a75", metalness: 1, roughness: 0.3 });

  type Rise = {
    /** Distances at which a sculpture starts to rise from the lake, and stands. */
    from: number;
    to: number;
    /** How far it reaches back along the route. */
    depth?: number;
  };
  const sculptures: { root: THREE.Object3D; rest: number; rise: Rise }[] = [];
  const stand = <T extends { root: THREE.Object3D }>(sculpture: T, id: keyof typeof places, rise: Rise = { from: 56, to: 33 }) => {
    const [x, y, z] = places[id];
    sculpture.root.position.set(x, y, z);
    scene.add(sculpture.root);
    sculptures.push({ root: sculpture.root, rest: y, rise });
    return sculpture;
  };
  /** Turns a sculpture beside the route to face the camera. */
  const face = (root: THREE.Object3D, id: string, amount = 0.8) => {
    const [x, , z] = shots[id].camera;
    root.rotation.y = Math.atan2(x - root.position.x, z - root.position.z) * amount;
  };

  const portrait = window.innerWidth < window.innerHeight;
  const name = createName(portrait ? profile.name.split(" ") : [profile.name], renderer);
  name.root.position.set(...places.name);
  scene.add(name.root);
  const rings = stand(createRings(metal, 7), "rings", { from: 400, to: 300 });
  const halo = stand(createRings(metal, 1), "halo", { from: 50, to: 37 });
  halo.update(0, 1);
  const planets = stand(createPlanets(mirror), "tapkro");
  const silk = stand(createSilk(metal, daylight), "tryon-ugc");
  const voice = stand(createVoice(graphite), "pca-dictation");
  const doorways = stand(createDoorways(sky, metal), "genio");
  const frames = stand(createFrames(metal), "video-engine", { from: 48, to: 22, depth: 50 });
  const lanterns = stand(createLanterns(light.uHorizon), "earlier", { from: 118, to: 84, depth: 80 });
  face(silk.root, "tryon-ugc", 0.7);
  face(voice.root, "pca-dictation");
  face(doorways.root, "genio");
  const films = (["easyed", "spontaneous", "force-for-good", "agrim", "open-source"] as const).map((id) => {
    const group = stand(createFilms(clipsOf(id), id === "open-source" ? 6.7 : 6.8, graphite), id);
    face(group.root, id);
    return { index: indexOf(id), ...group };
  });

  const curve = (key: "camera" | "target") => new THREE.CatmullRomCurve3(stops.map(({ shot }) => new THREE.Vector3(...shot[key])), false, "catmullrom", 0.35);
  const [cameraPath, targetPath] = [curve("camera"), curve("target")];

  const journey = createJourney();
  let motion = options.motion;
  let position = journey.position();
  let elapsed = 40;
  let intro = motion ? 0 : 1;
  let previous = 0;
  let frameHandle = 0;
  let ready = false;
  let disposed = false;
  let slowFrames = 0;
  let aspect = 1;
  let litAt = -1;
  let litAgo = 0;
  const root = document.documentElement;
  const target = new THREE.Vector3();
  const eye = new THREE.Vector3();
  const forward = new THREE.Vector3();
  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };

  const layout = () => {
    const { clientWidth: width, clientHeight: height } = canvas;
    aspect = width / height;
    camera.aspect = aspect;
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);
    water.resize(width * pixelRatio, height * pixelRatio, compact ? 0.5 : 0.6);
  };

  /** How far to slide the picture so the words have room, as a share of the screen. */
  const offset = (index: number) => {
    const { id, flipped } = stops[index];
    if (aspect < 1) return { x: 0, y: id === "top" ? 0 : 0.2 };
    if (id === "top" || id === "career" || id === "skills") return { x: 0, y: 0 };
    return { x: flipped ? 0.215 : -0.215, y: 0 };
  };

  const draw = () => {
    sky.mesh.visible = water.mesh.visible = false;
    water.reflect(renderer, scene, camera);
    sky.mesh.visible = water.mesh.visible = true;
    renderer.render(scene, camera);
  };

  /** Draws every sculpture once out of sight, so none of them stutters when it first appears. */
  const prepare = () => {
    const changed: { object: THREE.Object3D; visible: boolean; frustumCulled: boolean }[] = [];
    for (const { root: sculpture } of sculptures) {
      sculpture.traverse((object) => {
        changed.push({ object, visible: object.visible, frustumCulled: object.frustumCulled });
        object.visible = true;
        object.frustumCulled = false;
      });
    }
    draw();
    for (const { object, visible, frustumCulled } of changed) Object.assign(object, { visible, frustumCulled });
  };

  const render = (delta: number) => {
    if (motion) {
      elapsed += delta;
      intro = Math.min(1, intro + delta / INTRO_SECONDS);
    } else intro = 1;

    const goal = journey.position();
    if (!motion) position = Math.round(goal);
    else {
      // After a jump, pick up next to the destination instead of racing there.
      if (Math.abs(goal - position) > 1.6) position = clamp(goal + (goal > position ? -0.7 : 0.7), 0, last);
      position = damp(position, goal, 4.5, delta);
      if (Math.abs(position - goal) < 0.0003) position = goal;
    }
    const index = Math.min(Math.floor(position), last - 1);
    const mix = position - index;
    const [a, b] = [stops[index].shot, stops[index + 1].shot];

    // The day, and the sunrise that opens the page.
    daylight.set(a.moment, b.moment, mix, lerp(a.sun, b.sun, mix));
    const waking = 1 - Math.pow(1 - intro, 3);
    light.uSun.value.y -= (1 - waking) * 0.09;
    light.uSun.value.normalize();
    sky.uniforms.uDrift.value = elapsed * 0.02;

    // The camera.
    cameraPath.getPoint(position / last, camera.position);
    targetPath.getPoint(position / last, target);
    const back = Math.max(1, lerp(1.15, 1, smoothstep(0, 1, Math.abs(position))) / aspect);
    if (back > 1) camera.position.sub(target).multiplyScalar(lerp(1, back, 0.72)).add(target);
    pointer.x = damp(pointer.x, motion ? pointer.targetX : 0, 2.5, delta);
    pointer.y = damp(pointer.y, motion ? pointer.targetY : 0, 2.5, delta);
    camera.position.x += pointer.x * 0.9;
    camera.position.y = Math.max(0.7, camera.position.y + pointer.y * 0.35 + Math.sin(elapsed * 0.35) * 0.06);
    camera.lookAt(target);
    const { clientWidth: width, clientHeight: height } = canvas;
    const [from, to] = [offset(index), offset(index + 1)];
    camera.setViewOffset(width, height, width * lerp(from.x, to.x, mix), height * lerp(from.y, to.y, mix), width, height);
    camera.updateMatrixWorld();
    camera.getWorldDirection(forward);

    // The air between the camera and everything else takes the colour of the horizon.
    const facing = Math.max(0, forward.dot(light.uSun.value));
    haze.color.copy(light.uHorizon.value).lerp(light.uGlow.value, Math.pow(facing, 5) * 0.2);
    sun.position.copy(light.uSun.value).multiplyScalar(60).add(camera.position);
    sun.target.position.copy(camera.position);
    sun.color.copy(light.uSunColour.value).multiplyScalar(0.16);
    litAgo += delta;
    if (Math.abs(position - litAt) > 0.004 && (litAgo > 0.09 || litAt < 0 || position === goal)) {
      cubeCamera.update(renderer, surroundings);
      cube.texture.needsPMREMUpdate = true;
      litAt = intro < 1 ? -1 : position;
      litAgo = 0;
    }

    // The name rises with the sun, and slips back under as the journey starts.
    const sunk = Math.max(1 - smoothstep(0.1, 1, waking), smoothstep(0.05, 0.62, position));
    const breadth = 2 * Math.tan(THREE.MathUtils.degToRad(FIELD_OF_VIEW / 2)) * (camera.position.z - name.root.position.z) * aspect;
    if (position < 0.1) name.root.scale.setScalar(Math.min(1.1, (breadth * 0.84) / name.width));
    name.root.position.y = -sunk * (name.height + 0.3) - 0.28;

    rings.update(elapsed, lerp(a.order ?? 1, b.order ?? 1, smoothstep(0, 1, mix)));
    planets.update(elapsed);
    silk.update(elapsed);
    voice.update(elapsed);
    frames.update(elapsed);
    lanterns.update(elapsed, (height * pixelRatio) / (2 * Math.tan(THREE.MathUtils.degToRad(FIELD_OF_VIEW / 2))));
    // Everything waits under the lake until the camera comes near.
    const along = cameraPath.getPoint(position / last, eye).z;
    for (const { root: sculpture, rest, rise } of sculptures) {
      const ahead = along - sculpture.position.z;
      sculpture.visible = ahead < rise.from && ahead > -(rise.depth ?? 6);
      sculpture.position.y = rest - smoothstep(rise.to, rise.from, ahead) * 11;
    }
    name.root.visible = sunk < 1;
    for (const film of films) {
      const away = Math.abs(position - film.index);
      film.update(away < 1.6, motion && away < 0.5 && !document.hidden, requestFrame);
    }

    water.flow(motion ? delta : 0, camera.position);
    if (!ready) prepare();
    draw();

    root.dataset.tone = stops[Math.round(position)].tone;
    if (!ready) {
      ready = true;
      options.onReady();
    }
    return position !== goal;
  };

  const tick = (now: number) => {
    frameHandle = 0;
    const raw = (now - previous) / 1000;
    previous = now;
    const moving = render(clamp(raw, 0.001, 0.05));
    // Lower the resolution in steps if this machine can't keep up.
    if (pixelRatio > 1) {
      slowFrames = raw > 0.024 && raw < 0.2 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
      if (slowFrames > 24) {
        slowFrames = 0;
        pixelRatio = Math.max(1, pixelRatio - 0.35);
        layout();
      }
    }
    if (motion || moving) requestFrame();
  };

  function requestFrame() {
    if (!frameHandle && !document.hidden && !disposed) frameHandle = requestAnimationFrame(tick);
  }

  // Touching the water leaves ripples.
  const raycaster = new THREE.Raycaster();
  const surface = new THREE.Plane(new THREE.Vector3(0, 1, 0));
  const touched = new THREE.Vector3();
  const lastTouch = new THREE.Vector3(Infinity, 0, 0);
  const touch = (event: PointerEvent, strength: number, spacing: number) => {
    if (!motion) return;
    raycaster.setFromCamera(new THREE.Vector2((event.clientX / window.innerWidth) * 2 - 1, 1 - (event.clientY / window.innerHeight) * 2), camera);
    if (!raycaster.ray.intersectPlane(surface, touched) || touched.distanceTo(camera.position) > 70) return;
    if (touched.distanceTo(lastTouch) < spacing) return;
    lastTouch.copy(touched);
    water.touch(touched.x, touched.z, strength);
  };

  const controller = new AbortController();
  const listen = { signal: controller.signal, passive: true };
  window.addEventListener("scroll", requestFrame, listen);
  window.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType !== "mouse") return;
      pointer.targetX = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.targetY = 1 - (event.clientY / window.innerHeight) * 2;
      touch(event, 0.05, 1.3);
    },
    listen,
  );
  window.addEventListener("pointerdown", (event) => touch(event, 0.16, 0), listen);
  root.addEventListener("pointerleave", () => Object.assign(pointer, { targetX: 0, targetY: 0 }), listen);
  document.addEventListener(
    "visibilitychange",
    () => {
      if (document.hidden) films.forEach((film) => film.update(false, false, requestFrame));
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
      films.forEach((film) => film.dispose());
      water.dispose();
      cube.dispose();
      renderer.dispose();
    },
  };
}
