import * as THREE from "three";
import { groundHeight, ROUTE_LENGTH, routeX, routeY } from "./valley";

const WIDTH = 210;
const CHUNK = 60;
const START = 60;
const END = -ROUTE_LENGTH - 240;

const vertexShader = /* glsl */ `
  attribute float floorHeight;
  uniform float uRise;
  varying vec3 vWorld;
  varying vec3 vNormal;
  varying float vElevation;

  void main() {
    vElevation = position.y - floorHeight;
    vec3 point = position;
    point.y = mix(floorHeight - 6.0, position.y, uRise);
    vWorld = point;
    vNormal = normal;
    gl_Position = projectionMatrix * viewMatrix * vec4(point, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uSun;
  uniform vec3 uSunDirection;
  uniform vec3 uAmbient;
  uniform vec3 uHorizon;
  uniform vec3 uGlowPosition;
  uniform vec3 uGlowColor;
  uniform float uContour;
  varying vec3 vWorld;
  varying vec3 vNormal;
  varying float vElevation;

  void main() {
    vec3 normal = normalize(vNormal);
    float distanceToCamera = length(vWorld - cameraPosition);

    float grain = sin(vWorld.x * 1.7 + vWorld.z * 0.6) * sin(vWorld.z * 1.3 - vWorld.x * 0.4);
    float snow = smoothstep(8.0, 16.0, vElevation + grain * 1.6) * smoothstep(0.34, 0.62, normal.y);
    vec3 albedo = mix(vec3(0.13, 0.23, 0.27), vec3(0.93, 0.95, 0.97), snow);

    float sun = max(dot(normal, uSunDirection), 0.0);
    vec3 color = albedo * (uAmbient * (0.55 + 0.45 * normal.y) + uSun * sun);

    vec3 toGlow = uGlowPosition - vWorld;
    float glow = max(dot(normal, normalize(toGlow)), 0.0) / (1.0 + dot(toGlow, toGlow) * 0.05);
    color += uGlowColor * glow;

    float level = vElevation / 1.7;
    float line = 1.0 - smoothstep(0.0, 1.3, abs(fract(level - 0.5) - 0.5) / max(fwidth(level), 1e-4));
    line *= smoothstep(95.0, 15.0, distanceToCamera) * smoothstep(0.6, 1.6, vElevation);
    color += vec3(0.55, 0.78, 0.85) * line * uContour;

    float haze = 1.0 - exp(-pow(distanceToCamera / 165.0, 2.0));
    gl_FragColor = vec4(mix(color, uHorizon, haze), 1.0);
    #include <colorspace_fragment>
  }
`;

function buildChunk(near: number, spacing: number) {
  const columns = Math.round(WIDTH / spacing);
  const rows = Math.round(CHUNK / spacing);
  const stride = columns + 3;
  const centre = Math.round(routeX(near - CHUNK / 2));
  const xAt = (column: number) => centre - WIDTH / 2 + column * spacing;
  const zAt = (row: number) => near - row * spacing;

  // One extra sample on every side, so normals match across chunk seams.
  const heights = new Float32Array(stride * (rows + 3));
  for (let row = -1; row <= rows + 1; row++) {
    for (let column = -1; column <= columns + 1; column++) {
      heights[(row + 1) * stride + column + 1] = groundHeight(xAt(column), zAt(row));
    }
  }

  const count = (columns + 1) * (rows + 1);
  const positions = new Float32Array(count * 3);
  const normals = new Float32Array(count * 3);
  const floors = new Float32Array(count);
  const indices: number[] = [];
  const normal = new THREE.Vector3();

  for (let row = 0; row <= rows; row++) {
    const floor = routeY(zAt(row));
    for (let column = 0; column <= columns; column++) {
      const vertex = row * (columns + 1) + column;
      const sample = (row + 1) * stride + column + 1;
      positions.set([xAt(column), heights[sample], zAt(row)], vertex * 3);
      normal
        .set(
          heights[sample - 1] - heights[sample + 1],
          2 * spacing,
          heights[sample + stride] - heights[sample - stride],
        )
        .normalize();
      normals.set([normal.x, normal.y, normal.z], vertex * 3);
      floors[vertex] = floor;
      if (row < rows && column < columns) {
        const below = vertex + columns + 1;
        indices.push(vertex, vertex + 1, below, vertex + 1, below + 1, below);
      }
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
  geometry.setAttribute("floorHeight", new THREE.BufferAttribute(floors, 1));
  geometry.setIndex(indices);
  geometry.computeBoundingSphere();
  return geometry;
}

export function createTerrain(spacing: number) {
  const group = new THREE.Group();
  const material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    side: THREE.DoubleSide,
    uniforms: {
      uRise: { value: 1 },
      uSun: { value: new THREE.Color() },
      uSunDirection: { value: new THREE.Vector3(0, 1, 0) },
      uAmbient: { value: new THREE.Color() },
      uHorizon: { value: new THREE.Color() },
      uGlowPosition: { value: new THREE.Vector3() },
      uGlowColor: { value: new THREE.Color(0, 0, 0) },
      uContour: { value: 0 },
    },
  });

  const pending: number[] = [];
  for (let near = START; near > END; near -= CHUNK) pending.push(near);

  return {
    group,
    uniforms: material.uniforms,
    /**
     * Builds the missing chunk closest to the camera. Returns false when none
     * are left. Called once per frame so generation never blocks the page.
     */
    buildNext(cameraZ: number) {
      if (pending.length === 0) return false;
      let closest = 0;
      const distance = (near: number) => Math.abs(near - CHUNK / 2 - (cameraZ - 40));
      pending.forEach((near, index) => {
        if (distance(near) < distance(pending[closest])) closest = index;
      });
      const [near] = pending.splice(closest, 1);
      group.add(new THREE.Mesh(buildChunk(near, spacing), material));
      return true;
    },
  };
}
