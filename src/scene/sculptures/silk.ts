import * as THREE from "three";
import type { Daylight } from "../daylight";

const WIDTH = 8.6;
const HEIGHT = 7.4;

const drape = /* glsl */ `
  uniform float uTime;
  vec3 drape(vec2 place) {
    float fall = (1.0 - place.y) * 0.85 + 0.15;
    float fold = sin(place.x * 24.0 + sin(place.y * 3.0 + uTime * 0.6) * 1.3) * 0.3 + sin(place.x * 53.0 + place.y * 2.0) * 0.05;
    float wind = sin(place.x * 5.0 - uTime * 1.3 + place.y * 3.2) * 0.62 + sin(place.x * 9.5 - uTime * 2.1 - place.y * 4.0) * 0.2;
    float lift = (sin(uTime * 0.7) * 0.5 + 0.9) * (1.0 - place.y) * (1.0 - place.y);
    return vec3(
      (place.x - 0.5) * ${WIDTH.toFixed(1)} * (1.0 - 0.06 * fall) + sin(uTime * 0.8 + place.y * 3.0) * 0.18 * fall,
      place.y * ${HEIGHT.toFixed(1)} + lift * 0.45 + sin(place.x * 5.0 - uTime * 1.3) * 0.16 * fall,
      fold * (0.75 + fall * 0.4) + wind * fall + lift * 1.5
    );
  }
`;

/** A length of silk on a rail, lit through by the setting sun. */
export function createSilk(metal: THREE.Material, daylight: Daylight) {
  const time = { value: 0 };
  const material = new THREE.MeshPhysicalMaterial({ color: "#f3e3da", roughness: 0.42, sheen: 1, sheenRoughness: 0.35, sheenColor: "#ffd9c4", side: THREE.DoubleSide });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uTime: time, uSunLight: daylight.uniforms.uSun, uSunTint: daylight.uniforms.uGlow });
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\n${drape}`)
      .replace(
        "#include <beginnormal_vertex>",
        `vec3 cloth = drape(uv);
        vec3 across = drape(uv + vec2(0.004, 0.0)) - cloth;
        vec3 along = drape(uv + vec2(0.0, 0.004)) - cloth;
        vec3 objectNormal = normalize(cross(across, along));`,
      )
      .replace("#include <begin_vertex>", "vec3 transformed = cloth;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform vec3 uSunLight, uSunTint;")
      .replace(
        "#include <emissivemap_fragment>",
        `vec3 sunward = normalize((viewMatrix * vec4(uSunLight, 0.0)).xyz);
        float through = pow(max(dot(-normalize(vViewPosition), sunward), 0.0), 2.0);
        totalEmissiveRadiance += diffuseColor.rgb * mix(uSunTint, vec3(1.0, 0.84, 0.72), 0.5) * through * 0.85 * pow(abs(dot(normal, sunward)), 2.4);`,
      );
  };
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 150, 90), material);
  cloth.frustumCulled = false;
  cloth.position.y = 0.75;
  // The shader hangs the cloth from its own coordinates.
  material.defines = { ...material.defines, USE_UV: "" };
  const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, WIDTH + 1.4, 20).rotateZ(Math.PI / 2), metal);
  rail.position.y = HEIGHT + 0.8;
  const posts = [-1, 1].map((side) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, HEIGHT + 2, 20), metal);
    post.position.set((side * (WIDTH + 1.4)) / 2, HEIGHT / 2 - 0.16, 0);
    return post;
  });
  const root = new THREE.Group().add(cloth, rail, ...posts);
  return {
    root,
    update(seconds: number) {
      time.value = seconds;
    },
  };
}
