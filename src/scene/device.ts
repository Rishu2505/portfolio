import * as THREE from "three";
import type { Clip } from "@/content/apps";

// A 1px stand-in, so swapping in the real texture never recompiles the shader.
const blank = new THREE.DataTexture(new Uint8Array([11, 24, 34, 255]), 1, 1);
blank.colorSpace = THREE.SRGBColorSpace;
blank.needsUpdate = true;

const bodyMaterial = new THREE.MeshStandardMaterial({ color: "#1d2a36", metalness: 0.85, roughness: 0.32 });

function roundedRectangle(width: number, height: number, radius: number) {
  const x = width / 2;
  const y = height / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-x + radius, -y);
  shape.lineTo(x - radius, -y).absarc(x - radius, -y + radius, radius, -Math.PI / 2, 0, false);
  shape.lineTo(x, y - radius).absarc(x - radius, y - radius, radius, 0, Math.PI / 2, false);
  shape.lineTo(-x + radius, y).absarc(-x + radius, y - radius, radius, Math.PI / 2, Math.PI, false);
  shape.lineTo(-x, -y + radius).absarc(-x + radius, -y + radius, radius, Math.PI, Math.PI * 1.5, false);
  return shape;
}

/**
 * A phone or a wide display showing one project clip. The poster loads when the
 * device is near, and the video only plays while it is the one being looked at.
 */
export function createDevice(clip: Clip, onFrame: () => void) {
  const portrait = clip.aspect < 1;
  const height = portrait ? 4.7 : 5.9 / clip.aspect;
  const width = height * clip.aspect;
  const radius = portrait ? 0.32 : 0.14;
  const bezel = portrait ? 0.09 : 0.07;

  const group = new THREE.Group();
  const bodyGeometry = new THREE.ExtrudeGeometry(
    roundedRectangle(width + bezel * 2, height + bezel * 2, radius + bezel),
    { depth: 0.14, bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.035, bevelSegments: 4, curveSegments: 16 },
  );
  bodyGeometry.translate(0, 0, -0.18);
  group.add(new THREE.Mesh(bodyGeometry, bodyMaterial));

  const screenGeometry = new THREE.ShapeGeometry(roundedRectangle(width, height, radius), 16);
  const { position, uv } = screenGeometry.attributes;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, position.getX(i) / width + 0.5, position.getY(i) / height + 0.5);
  }
  const screenMaterial = new THREE.MeshBasicMaterial({ map: blank });
  const screen = new THREE.Mesh(screenGeometry, screenMaterial);
  screen.position.z = 0.012;
  group.add(screen);

  let requested = false;
  let video: HTMLVideoElement | null = null;

  const show = (texture: THREE.Texture) => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    screenMaterial.map = texture;
    onFrame();
  };

  const loadPoster = () => {
    if (requested) return;
    requested = true;
    new THREE.TextureLoader().load(`/media/${clip.file}.jpg`, show);
  };

  const play = () => {
    if (!video) {
      video = document.createElement("video");
      Object.assign(video, { muted: true, loop: true, playsInline: true, src: `/media/${clip.file}.mp4` });
      const element = video;
      element.addEventListener("playing", () => show(new THREE.VideoTexture(element)), { once: true });
    }
    // Autoplay can be refused, for example in low-power mode. The poster stays up.
    if (video.paused) video.play().catch(() => {});
  };

  return {
    group,
    portrait,
    width,
    update(isNear: boolean, isActive: boolean) {
      if (isNear) loadPoster();
      if (isActive) play();
      else video?.pause();
    },
    dispose() {
      video?.pause();
      video?.removeAttribute("src");
      video?.load();
    },
  };
}

export type Device = ReturnType<typeof createDevice>;
