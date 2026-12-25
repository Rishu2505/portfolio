import * as THREE from "three";
import type { System } from "@/content/systems";
import { smoothstep } from "./math";
import { createTextTexture } from "./sprites";

const WIDTH = 10;
const HEIGHT = 6;

/** Draws a system's architecture as named stars joined by lines. */
export function createConstellation(system: System, dot: THREE.Texture) {
  const group = new THREE.Group();
  const points = system.nodes.map(({ x, y }, index) =>
    new THREE.Vector3(x * WIDTH, y * HEIGHT, Math.sin(index * 2.4) * 1.6),
  );

  const starMaterial = new THREE.SpriteMaterial({ map: dot, color: "#ffd48a", transparent: true, depthWrite: false, depthTest: false });
  const labelMaterials: THREE.SpriteMaterial[] = [];
  const stars = points.map((point, index) => {
    const star = new THREE.Sprite(starMaterial);
    star.position.copy(point);
    group.add(star);

    const { texture, aspect } = createTextTexture(system.nodes[index].label, { size: 44, weight: 500 });
    const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false, depthTest: false });
    const label = new THREE.Sprite(material);
    label.scale.set(1.15 * aspect, 1.15, 1);
    label.position.copy(point).add(new THREE.Vector3(0, system.nodes[index].y > 0.3 ? 1.15 : -1.15, 0));
    labelMaterials.push(material);
    group.add(label);
    return star;
  });

  const lineMaterial = new THREE.MeshBasicMaterial({ color: "#a9d3e6", transparent: true, depthWrite: false, depthTest: false });
  const lines = system.links.map(([from, to]) => {
    const start = points[from];
    const direction = points[to].clone().sub(start);
    const length = direction.length();
    // Stop short of each star so the line reads as a link, not a stroke through it.
    const gap = 0.75;
    const geometry = new THREE.CylinderGeometry(0.028, 0.028, length - gap * 2, 5);
    geometry.translate(0, (length - gap * 2) / 2, 0);
    const line = new THREE.Mesh(geometry, lineMaterial);
    direction.normalize();
    line.position.copy(start).addScaledVector(direction, gap);
    line.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction);
    group.add(line);
    return line;
  });

  return {
    group,
    width: WIDTH * 2,
    /** `offset` is how far the visitor is from this stop, in stops. */
    update(offset: number, time: number) {
      const presence = 1 - smoothstep(0.42, 0.85, Math.abs(offset));
      group.visible = presence > 0.01;
      if (!group.visible) return;

      const drawn = smoothstep(-0.75, -0.15, offset);
      lines.forEach((line, index) => {
        const start = (index / lines.length) * 0.6;
        line.scale.y = Math.max(0.0001, smoothstep(start, start + 0.4, drawn));
      });
      stars.forEach((star, index) => star.scale.setScalar(1.5 + Math.sin(time * 1.4 + index * 2) * 0.15));
      starMaterial.opacity = presence;
      lineMaterial.opacity = presence * 0.6;
      labelMaterials.forEach((material) => (material.opacity = presence));
      group.rotation.y = offset * 0.35;
    },
  };
}
