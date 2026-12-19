// Shapes the clay panati and saves it as src/icons/3d-models/panati.glb. Run: node scripts/build-panati.mjs
import { writeFile } from "node:fs/promises";
import * as THREE from "three";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// The exporter expects the browser's FileReader.
globalThis.FileReader = class {
  readAsArrayBuffer(blob) { blob.arrayBuffer().then((b) => { this.result = b; this.onloadend(); }); }
};

const AROUND = 72;
// [radius, height] from the foot, up the outside, over the lip and down the inside.
const WALL = [[0, 0], [0.44, 0], [0.5, 0.03], [0.5, 0.09], [0.6, 0.17], [0.77, 0.31], [0.9, 0.47], [0.97, 0.62], [0.985, 0.68], [0.96, 0.725], [0.9, 0.72], [0.86, 0.66], [0.78, 0.48], [0.6, 0.3], [0.3, 0.2], [0, 0.18]];

/** Pulls the lip out into a spout at angle 0, where the wick rests. */
function shape(r, y, angle) {
  const a = Math.atan2(Math.sin(angle), Math.cos(angle));
  const high = THREE.MathUtils.smoothstep(y, 0.12, 0.72);
  const pull = Math.exp(-((a / 0.33) ** 2)) * high;
  const R = r * (1 + 0.42 * pull);
  return new THREE.Vector3(Math.cos(a) * R, y + 0.07 * pull * r, Math.sin(a) * R * (1 - 0.12 * high));
}

const clay = new THREE.Color("#b4552c");
const dark = new THREE.Color("#7d3315");
const paint = new THREE.Color("#f3c25a");

const curve = new THREE.CatmullRomCurve3(WALL.map(([r, y]) => new THREE.Vector3(r, y, 0)), false, "centripetal");
const profile = curve.getPoints(44);
const pos = [];
const col = [];
const index = [];
profile.forEach((p, i) => {
  for (let j = 0; j <= AROUND; j++) {
    const v = shape(Math.max(0, p.x), p.y, (j / AROUND) * Math.PI * 2);
    pos.push(v.x, v.y, v.z);
    // Fired clay is never one flat colour; the lip carries a painted line.
    const shade = 0.5 + 0.5 * Math.sin(p.y * 38 + Math.sin(j * 0.35));
    const c = clay.clone().lerp(dark, 0.1 + 0.16 * shade + (i > 30 ? 0.25 : 0));
    if (p.y > 0.7) c.lerp(paint, 0.85);
    col.push(c.r, c.g, c.b);
    if (i && j) {
      const a = i * (AROUND + 1) + j;
      const b = a - AROUND - 1;
      index.push(a, b, a - 1, b, b - 1, a - 1);
    }
  }
});
const body = new THREE.BufferGeometry();
body.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
body.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
body.setIndex(index);
body.computeVertexNormals();

// Painted dots around the belly.
const dots = mergeGeometries(Array.from({ length: 22 }, (_, i) => {
  const at = shape(0.9, 0.5, ((i + 0.5) / 22) * Math.PI * 2);
  return new THREE.SphereGeometry(i % 2 ? 0.026 : 0.038, 10, 6).translate(at.x, at.y, at.z);
}));

const oil = new THREE.BufferGeometry();
const rim = Array.from({ length: AROUND + 1 }, (_, j) => shape(0.855, 0.6, (j / AROUND) * Math.PI * 2).setY(0.6));
oil.setAttribute("position", new THREE.Float32BufferAttribute([0, 0.6, 0, ...rim.flatMap((v) => [v.x, v.y, v.z])], 3));
oil.setIndex(Array.from({ length: AROUND }, (_, j) => [0, j + 2, j + 1]).flat());
oil.computeVertexNormals();

const tip = new THREE.Vector3(1.3, 0.93, 0);
const wick = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.3, 0.6, 0.12), new THREE.Vector3(0.8, 0.64, 0.02), new THREE.Vector3(1.16, 0.77, 0), tip]), 20, 0.034, 8);

const mat = (o) => new THREE.MeshStandardMaterial({ metalness: 0, ...o });
const panati = new THREE.Group();
panati.name = "panati";
panati.add(
  new THREE.Mesh(body, mat({ vertexColors: true, roughness: 0.78, side: THREE.DoubleSide })),
  new THREE.Mesh(dots, mat({ color: "#ffe9bd", roughness: 0.6 })),
  new THREE.Mesh(oil, mat({ color: "#c07a12", roughness: 0.12 })),
  new THREE.Mesh(wick, mat({ color: "#f6ead2", roughness: 1 })),
);
// The app places its living flame here.
const flame = new THREE.Object3D();
flame.name = "flame";
flame.position.copy(tip);
panati.add(flame);

const glb = await new GLTFExporter().parseAsync(panati, { binary: true });
await writeFile(new URL("../src/icons/3d-models/panati.glb", import.meta.url), Buffer.from(glb));
