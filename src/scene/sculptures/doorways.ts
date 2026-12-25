import * as THREE from "three";
import { createDaylight, type MomentName } from "../daylight";
import { skyShader, type Sky } from "../sky";

const [WIDTH, HEIGHT, WALL] = [2.7, 6, 0.42];

const vertexShader = /* glsl */ `
  varying vec3 vPlace;
  void main() {
    vec4 place = modelMatrix * vec4(position, 1.0);
    vPlace = place.xyz;
    gl_Position = projectionMatrix * viewMatrix * place;
  }
`;

const fragmentShader = /* glsl */ `
  ${skyShader}
  varying vec3 vPlace;
  void main() {
    vec3 direction = normalize(vPlace - cameraPosition);
    direction.y = abs(direction.y) * 1.5 + 0.02;
    gl_FragColor = vec4(sky(normalize(direction), 0.0001), 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

function arch(width: number, height: number) {
  const path = new THREE.Shape();
  const half = width / 2;
  path.moveTo(-half, -1).lineTo(half, -1).lineTo(half, height - half).absarc(0, height - half, half, 0, Math.PI, false).lineTo(-half, -1);
  return path;
}

/** Three doors, each onto a different sky: one tutor, three separate experiences. */
export function createDoorways(sky: Sky, metal: THREE.Material) {
  const frame = arch(WIDTH + WALL * 2, HEIGHT + WALL);
  frame.holes.push(arch(WIDTH, HEIGHT));
  const frameShape = new THREE.ExtrudeGeometry(frame, { depth: 0.9, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 48 }).translate(0, 0, -0.45);
  const opening = new THREE.ShapeGeometry(arch(WIDTH, HEIGHT), 48);
  const root = new THREE.Group();
  const views: { moment: MomentName; bearing: number }[] = [
    { moment: "sunrise", bearing: 18 },
    { moment: "midday", bearing: 60 },
    { moment: "night", bearing: 44 },
  ];
  views.forEach(({ moment, bearing }, index) => {
    const light = createDaylight();
    light.set(moment, moment, 0, bearing);
    const uniforms = { ...sky.uniforms, ...light.uniforms };
    const door = new THREE.Group().add(
      new THREE.Mesh(frameShape, metal),
      new THREE.Mesh(opening, new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader })),
    );
    door.position.set((index - 1) * 4.5, 0, index === 1 ? -1.1 : 0);
    door.rotation.y = (1 - index) * 0.2;
    root.add(door);
  });
  return { root };
}
