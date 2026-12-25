import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { apps, openSource } from "@/content/apps";
import { roles } from "@/content/experience";
import { stops, type StopKind } from "@/content/stops";
import { systems } from "@/content/systems";
import { createAtmosphere, sampleAtmosphere } from "./atmosphere";
import { createConstellation } from "./constellation";
import { createDevice, type Device } from "./device";
import { createJourney } from "./journey";
import { clamp, damp, lerp, smoothstep } from "./math";
import { createSnow, createStars } from "./particles";
import { createRoute } from "./route";
import { createDotTexture, createTextTexture } from "./sprites";
import { createTerrain } from "./terrain";
import { groundHeight, routeX, routeY, STEP } from "./valley";

const FIELD_OF_VIEW = 42;
const INTRO_SECONDS = 2.4;

/** Camera height above the valley floor, and how far it looks up. */
const shots: Record<StopKind, { height: number; pitch: number }> = {
  hero: { height: 9, pitch: 0.1 },
  about: { height: 7, pitch: 0.06 },
  app: { height: 5.5, pitch: 0.05 },
  "open-source": { height: 5.5, pitch: 0.05 },
  system: { height: 8, pitch: 0.36 },
  role: { height: 6.5, pitch: 0.1 },
  skills: { height: 18, pitch: 0.04 },
  contact: { height: 42, pitch: 0.13 },
};

const stopIndex = (id: string) => stops.findIndex((stop) => stop.id === id);

/** Direction of travel along the valley, as a rotation around the y axis. */
const headingAt = (z: number) => Math.atan2(routeX(z) - routeX(z - 12), 12);

function frameAt(position: number) {
  const z = -position * STEP;
  const index = Math.min(Math.floor(position), stops.length - 1);
  const from = shots[stops[index].kind];
  const to = shots[stops[Math.min(index + 1, stops.length - 1)].kind];
  const t = position - index;
  return {
    x: routeX(z),
    y: routeY(z) + lerp(from.height, to.height, t),
    z,
    heading: headingAt(z),
    pitch: lerp(from.pitch, to.pitch, t),
  };
}

/** Places an object relative to the camera's view from a given stop. */
function placeInView(object: THREE.Object3D, stop: number, right: number, up: number, ahead: number) {
  const frame = frameAt(stop);
  const rotation = new THREE.Euler(frame.pitch, frame.heading, 0, "YXZ");
  object.position
    .set(right, up, -ahead)
    .applyEuler(rotation)
    .add(new THREE.Vector3(frame.x, frame.y, frame.z));
  object.rotation.set(0, frame.heading, 0);
}

export type World = {
  setMotion(enabled: boolean): void;
  dispose(): void;
};

export function createWorld(canvas: HTMLCanvasElement, options: { motion: boolean; onReady: () => void }): World {
  const compact = window.innerWidth < 768;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.setClearColor(0, 0);
  let pixelRatio = Math.min(window.devicePixelRatio, compact ? 1.5 : 1.75);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FIELD_OF_VIEW, 1, 0.1, 600);
  camera.rotation.order = "YXZ";

  const environment = new THREE.PMREMGenerator(renderer);
  scene.environment = environment.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  environment.dispose();

  const journey = createJourney();
  const atmosphere = createAtmosphere();
  const dot = createDotTexture();
  const terrain = createTerrain(compact ? 2 : 1.5);
  const route = createRoute();
  const stars = createStars(compact ? 700 : 1500);
  const snow = createSnow(compact ? 160 : 380, dot);
  scene.add(terrain.group, route.mesh, stars.points, snow.points);

  const sun = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: dot, color: "#fff3d6", transparent: true, depthWrite: false }),
  );
  sun.scale.setScalar(90);
  scene.add(sun);

  // Devices: one per shipped app, then a row of open-source builds.
  const redraw = () => requestFrame();
  const appDevices = apps.map((app, index) => ({
    device: createDevice(app.clip, redraw),
    stop: stopIndex(`app-${app.id}`),
    side: index % 2 === 0 ? 1 : -1,
  }));
  const rowDevices = openSource.map((project) => createDevice(project.clip, redraw));
  const rowStop = stopIndex("open-source");
  const allDevices: Device[] = [...appDevices.map(({ device }) => device), ...rowDevices];
  allDevices.forEach(({ group }) => scene.add(group));

  const constellations = systems.map((system, index) => ({
    constellation: createConstellation(system, dot),
    stop: stopIndex(`system-${system.id}`),
    side: index % 2 === 0 ? 1 : -1,
  }));
  constellations.forEach(({ constellation }) => scene.add(constellation.group));

  // Start years, standing in the valley like landmarks.
  const years = roles.map((role, index) => {
    const { texture, aspect } = createTextTexture(role.year, { size: 360, weight: 700, padding: 0.05 });
    const material = new THREE.MeshBasicMaterial({ map: texture, color: "#ffd9b8", transparent: true });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(aspect, 1), material);
    scene.add(mesh);
    return { mesh, material, aspect, stop: stopIndex(`role-${role.id}`), side: index % 2 === 0 ? 1 : -1 };
  });

  let wide = true;
  const layout = () => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    wide = width / height > 1;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);
    stars.uniforms.uPixelRatio.value = pixelRatio;
    snow.uniforms.uPixelRatio.value = pixelRatio;

    /** Width of the view at a given distance, in world units. */
    const viewWidth = (distance: number) =>
      2 * Math.tan(THREE.MathUtils.degToRad(FIELD_OF_VIEW / 2)) * distance * camera.aspect;

    constellations.forEach(({ constellation, stop, side }) => {
      const span = viewWidth(44);
      const share = wide ? 0.38 : 0.68;
      constellation.group.scale.setScalar(Math.min(1.25, (span * share) / constellation.width));
      placeInView(constellation.group, stop, wide ? side * span * 0.225 : 0, wide ? 1.5 : 7.5, 44);
    });
    years.forEach(({ mesh, aspect, stop, side }) => {
      const span = viewWidth(34);
      const size = Math.min(13, (span * (wide ? 0.46 : 0.85)) / aspect);
      mesh.scale.setScalar(size);
      placeInView(mesh, stop, wide ? side * span * 0.21 : 0, wide ? -1.6 : 5.5, 34);
    });
    placeInView(sun, stops.length - 1, wide ? 40 : 10, 6, 330);
  };

  let motion = options.motion;
  let position = journey.position();
  let elapsed = 0;
  let intro = motion ? 0 : 1;
  let previous = 0;
  let frameHandle = 0;
  let ready = false;
  let slowFrames = 0;
  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  const root = document.documentElement;
  const glowColor = new THREE.Color("#8fc4e8");

  const placeDevice = (device: Device, stop: number, right: number, up: number, ahead: number, scale: number, seed: number) => {
    const offset = position - stop;
    const isNear = offset > -0.92 && offset < 0.8;
    device.group.visible = isNear;
    device.update(offset > -1.6 && offset < 0.8, motion && Math.abs(offset) < 0.55 && !document.hidden);
    if (!isNear) return;
    // Once passed, a device swings out of the way so the camera never hits it.
    const passed = Math.max(0, offset);
    const outwards = Math.sign(right) || 1;
    placeInView(device.group, stop, right + outwards * passed * 14, up + passed * 3, ahead);
    device.group.position.y += Math.sin(elapsed * 0.9 + seed) * 0.09;
    device.group.rotation.y += -outwards * 0.2 + clamp(offset, -1, 1) * outwards * -1.1 + pointer.x * 0.16;
    device.group.rotation.x = pointer.y * 0.09;
    device.group.scale.setScalar(scale * smoothstep(-0.92, -0.6, offset) + 0.0001);
  };

  const render = (delta: number) => {
    elapsed += motion ? delta : 0;
    const target = journey.position();
    // Without motion the view cuts between stops instead of flying.
    position = motion ? damp(position, target, 5, delta) : Math.round(target);
    if (Math.abs(position - target) < 0.0004) position = target;
    intro = motion ? Math.min(1, intro + delta / INTRO_SECONDS) : 1;
    pointer.x = damp(pointer.x, motion ? pointer.targetX : 0, 4, delta);
    pointer.y = damp(pointer.y, motion ? pointer.targetY : 0, 4, delta);

    const frame = frameAt(position);
    camera.position.set(frame.x + pointer.x * 0.5, frame.y - pointer.y * 0.3, frame.z);
    camera.position.y = Math.max(camera.position.y, groundHeight(camera.position.x, frame.z) + 2);
    camera.rotation.set(frame.pitch - pointer.y * 0.012, frame.heading - pointer.x * 0.02, 0);

    sampleAtmosphere(position, atmosphere);
    const last = stops.length - 1;
    const sunrise = smoothstep(last - 1, last, position);
    terrain.uniforms.uRise.value = 1 - Math.pow(1 - intro, 3);
    terrain.uniforms.uSun.value.copy(atmosphere.sun);
    terrain.uniforms.uSunDirection.value.set(0.75, 0.42, lerp(0.25, -0.5, sunrise)).normalize();
    terrain.uniforms.uAmbient.value.copy(atmosphere.ambient);
    terrain.uniforms.uHorizon.value.copy(atmosphere.horizon);
    terrain.uniforms.uContour.value = atmosphere.contour;
    route.uniforms.uHead.value = frame.z - 16;
    stars.points.position.copy(camera.position);
    stars.uniforms.uOpacity.value = atmosphere.stars;
    stars.uniforms.uTime.value = elapsed;
    snow.uniforms.uTime.value = elapsed;
    sun.material.opacity = sunrise;
    sun.visible = sunrise > 0.01;

    const viewAspect = Math.min(1, camera.aspect / 1.6);
    appDevices.forEach(({ device, stop, side }, index) => {
      if (wide) placeDevice(device, stop, side * 3.15 * viewAspect, 0.15, 11, viewAspect, index);
      else placeDevice(device, stop, 0, 1.75, 11, Math.min(1, (camera.aspect * 8.4 * 0.86) / device.width), index);
    });
    rowDevices.forEach((device, index) => {
      const spread = index - (rowDevices.length - 1) / 2;
      const scale = wide ? 0.72 * viewAspect : Math.min(0.6, (camera.aspect * 8.4 * 0.9) / (rowDevices.length * device.width * 1.14));
      const right = wide ? 2.5 * viewAspect + spread * 1.95 * viewAspect : spread * device.width * scale * 1.14;
      placeDevice(device, rowStop, right, (wide ? 0.1 : 2) + Math.abs(spread) * -0.12, 11, scale, index * 1.7);
    });

    const active = appDevices.find(({ stop }) => Math.abs(position - stop) < 0.6);
    const activeStop = active?.stop ?? rowStop;
    const strength = 1 - smoothstep(0.2, 0.6, Math.abs(position - activeStop));
    terrain.uniforms.uGlowPosition.value.copy(active?.device.group.position ?? rowDevices[1].group.position);
    terrain.uniforms.uGlowColor.value.copy(glowColor).multiplyScalar(strength * 0.9);

    constellations.forEach(({ constellation, stop }) => constellation.update(position - stop, elapsed));
    years.forEach(({ mesh, material, stop }) => {
      const presence = 1 - smoothstep(0.4, 0.8, Math.abs(position - stop));
      mesh.visible = presence > 0.01;
      material.opacity = presence;
    });

    // The sky is a CSS gradient behind the transparent canvas, so the hero
    // name can sit between the two. Keep its horizon level with the camera's.
    const horizon = 50 + (Math.tan(camera.rotation.x) / Math.tan(THREE.MathUtils.degToRad(FIELD_OF_VIEW / 2))) * 50;
    root.style.setProperty("--sky-zenith", atmosphere.zenith.getStyle());
    root.style.setProperty("--sky-middle", atmosphere.middle.getStyle());
    root.style.setProperty("--sky-horizon", atmosphere.horizon.getStyle());
    root.style.setProperty("--sky-line", `${horizon.toFixed(2)}%`);
    root.dataset.sky = position > last - 0.45 ? "light" : "dark";

    renderer.render(scene, camera);
    return position !== target;
  };

  const tick = (now: number) => {
    frameHandle = 0;
    const raw = (now - previous) / 1000;
    const delta = clamp(raw, 0.001, 0.05);
    previous = now;

    const building = terrain.buildNext(camera.position.z);
    const moving = render(delta);

    if (!ready && terrain.group.children.length >= 4) {
      ready = true;
      intro = motion ? 0 : 1;
      options.onReady();
    }
    // Drop the resolution once if this machine can't keep up.
    if (ready && !building && pixelRatio > 1) {
      slowFrames = raw > 0.026 && raw < 0.2 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
      if (slowFrames > 40) {
        pixelRatio = 1;
        layout();
      }
    }
    if (building || motion || moving) requestFrame();
  };

  function requestFrame() {
    if (!frameHandle && !document.hidden) frameHandle = requestAnimationFrame(tick);
  }

  const controller = new AbortController();
  const listen = { signal: controller.signal, passive: true };
  window.addEventListener("scroll", requestFrame, listen);
  document.addEventListener(
    "visibilitychange",
    () => {
      if (document.hidden) allDevices.forEach((device) => device.update(false, false));
      requestFrame();
    },
    listen,
  );
  window.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType !== "mouse") return;
      pointer.targetX = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.targetY = (event.clientY / window.innerHeight) * 2 - 1;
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
  years.forEach(({ material }) => material.map && renderer.initTexture(material.map));
  requestFrame();

  return {
    setMotion(enabled) {
      motion = enabled;
      requestFrame();
    },
    dispose() {
      controller.abort();
      observer.disconnect();
      journey.dispose();
      cancelAnimationFrame(frameHandle);
      allDevices.forEach((device) => device.dispose());
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Points) object.geometry.dispose();
      });
      renderer.dispose();
    },
  };
}
