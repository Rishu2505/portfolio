import * as THREE from "three";
import type { Clip } from "@/content/stops";
import type { Picture } from "./display";

/** Real footage of a project. It only downloads when the visitor gets close. */
export function createFootage(clip: Clip, onChange: () => void) {
  let requested = false;
  let video: HTMLVideoElement | null = null;
  let picture: Picture | undefined;

  const show = (texture: THREE.Texture) => {
    texture.colorSpace = THREE.SRGBColorSpace;
    picture = { texture, aspect: clip.aspect };
    onChange();
  };

  return {
    get picture() {
      return picture;
    },
    update(isNear: boolean, playing: boolean) {
      if (isNear && !requested) {
        requested = true;
        new THREE.TextureLoader().load(`/media/${clip.file}.jpg`, (texture) => !video && show(texture));
      }
      if (!playing) {
        video?.pause();
        return;
      }
      if (!video) {
        const element = document.createElement("video");
        Object.assign(element, { muted: true, loop: true, playsInline: true, src: `/media/${clip.file}.mp4` });
        element.addEventListener("playing", () => show(new THREE.VideoTexture(element)), { once: true });
        video = element;
      }
      // Autoplay can be refused, for example in low-power mode. The poster stays up.
      if (video.paused) video.play().catch(() => {});
    },
    dispose() {
      video?.pause();
      video?.removeAttribute("src");
      video?.load();
      picture?.texture.dispose();
    },
  };
}
