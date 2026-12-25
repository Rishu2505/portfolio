import * as THREE from "three";
import type { Clip } from "@/content/project";

const BLANK = new THREE.Color("#0c1a26");

/** Real footage of a project, playing on a slab that stands in the water. */
function createFilm({ file, aspect }: Clip, height: number, metal: THREE.Material) {
  const width = height * aspect;
  const picture = new THREE.MeshBasicMaterial({ color: BLANK, toneMapped: false });
  const slab = new THREE.Mesh(new THREE.BoxGeometry(width + 0.36, height + 2.2, 0.42).translate(0, height / 2 - 0.42, 0), metal);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(width, height).translate(0, height / 2 + 0.5, 0.215), picture);
  const root = new THREE.Group().add(slab, screen);

  let requested = false;
  let video: HTMLVideoElement | null = null;
  const show = (texture: THREE.Texture) => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    picture.map?.dispose();
    picture.map = texture;
    picture.color.set("#fff");
    picture.needsUpdate = true;
  };

  return {
    root,
    load(onLoad: () => void) {
      if (requested) return;
      requested = true;
      new THREE.TextureLoader().load(`/media/${file}.jpg`, (texture) => {
        if (!video) show(texture);
        onLoad();
      });
    },
    play(onEnded: () => void) {
      if (!video) {
        const element = document.createElement("video");
        Object.assign(element, { muted: true, playsInline: true, src: `/media/${file}.mp4` });
        element.addEventListener("playing", () => show(new THREE.VideoTexture(element)), { once: true });
        element.addEventListener("ended", onEnded);
        video = element;
      }
      // Autoplay can be refused, for example in low-power mode. The poster stays up.
      if (video.paused) video.play().catch(() => {});
    },
    pause: () => video?.pause(),
    dispose() {
      video?.pause();
      video?.removeAttribute("src");
      video?.load();
      picture.map?.dispose();
    },
  };
}

/**
 * One or more films side by side. They play one after another: two videos at
 * once make Chrome drop the whole tab to 30 frames a second.
 */
export function createFilms(clips: readonly Clip[], height: number, metal: THREE.Material) {
  const films = clips.map((clip) => createFilm(clip, height, metal));
  const root = new THREE.Group().add(...films.map((film) => film.root));
  const step = height * clips[0].aspect + 1.1;
  films.forEach((film, index) => {
    const place = index - (films.length - 1) / 2;
    film.root.position.set(place * step, 0, -Math.abs(place) * 0.5);
    film.root.rotation.y = -place * 0.1;
  });
  let turn = 0;
  const next = () => {
    turn = (turn + 1) % films.length;
    films[turn].play(next);
  };
  return {
    root,
    update(isNear: boolean, isPlaying: boolean, onLoad: () => void) {
      if (isNear) films.forEach((film) => film.load(onLoad));
      if (isPlaying) films[turn].play(next);
      else films[turn].pause();
    },
    dispose: () => films.forEach((film) => film.dispose()),
  };
}
