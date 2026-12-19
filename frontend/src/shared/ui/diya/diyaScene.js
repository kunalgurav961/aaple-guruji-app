import {
  AdditiveBlending, Color, DirectionalLight, Group, HemisphereLight, Mesh, PerspectiveCamera, PlaneGeometry, PointLight, Scene, ShaderMaterial, Vector3, WebGLRenderer,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import panatiUrl from "../../../icons/3d-models/panati.glb?url";

const REST_YAW = 0.5; // turned a little, so the spout and the flame are seen from the side
const calm = () => document.documentElement.dataset.motion === "calm";

const vertexShader = "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }";

// A teardrop that bends and stretches with two slow waves and a quick flutter.
const flameShader = `
  varying vec2 vUv; uniform float time;
  void main() {
    vec2 p = vec2(vUv.x * 2.0 - 1.0, vUv.y);
    float sway = sin(time * 2.1) * 0.10 + sin(time * 5.3 + 1.0) * 0.05 + sin(time * 11.0) * 0.015;
    p.x += sway * p.y * p.y * 1.6;
    float h = p.y / (0.90 + 0.05 * sin(time * 3.7) + 0.03 * sin(time * 8.9));
    float width = 0.62 * pow(max(h, 0.0), 0.42) * pow(max(1.0 - h, 0.0), 0.8);
    float d = abs(p.x) / max(width, 0.001);
    float body = (1.0 - smoothstep(0.72, 1.0, d)) * step(h, 1.0);
    float core = 1.0 - smoothstep(0.0, 0.85, d + h * 0.55);
    vec3 c = mix(vec3(1.0, 0.45, 0.06), vec3(1.0, 0.78, 0.22), 1.0 - smoothstep(0.1, 0.95, d * 0.6 + h * 0.55));
    c = mix(c, vec3(1.0, 0.97, 0.84), core);
    c = mix(vec3(0.35, 0.45, 0.95), c, smoothstep(0.0, 0.14, h));
    gl_FragColor = vec4(c, body * smoothstep(0.0, 0.08, h) * 0.97);
  }`;
const glowShader = `
  varying vec2 vUv; uniform float power;
  void main() { float a = 1.0 - smoothstep(0.0, 0.5, distance(vUv, vec2(0.5))); gl_FragColor = vec4(1.0, 0.66, 0.22, a * a * 0.5 * power); }`;

function release(scene) {
  scene.traverse((o) => {
    o.geometry?.dispose();
    o.material?.dispose();
  });
}

/**
 * Draws the panati on `canvas`. It stays still by itself: it leans towards the pointer
 * or the phone's tilt (`readTilt`), turns with the page's scroll, and can be turned by hand.
 * `stop` is an AbortSignal that ends everything. Resolves to false if it ended before drawing began.
 */
export async function startDiya(canvas, readTilt, stop) {
  const { scene: model } = await new GLTFLoader().loadAsync(panatiUrl);
  // Two renderers on one canvas spoil each other's drawing, so a screen that has closed must not start one.
  if (stop.aborted) return false;
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

  const scene = new Scene();
  const camera = new PerspectiveCamera(28, 1, 0.1, 20);
  camera.position.set(0, 2.05, 5);
  camera.lookAt(0, 0.74, 0);

  const turning = new Group();
  model.position.x = -0.15;
  turning.add(model);
  const key = new DirectionalLight("#ffe3c2", 1.9);
  key.position.set(-2.5, 4, 3);
  const edge = new DirectionalLight("#7f93ff", 1.6);
  edge.position.set(3, 1.5, -3);
  const fire = new PointLight("#ffab45", 3.2, 5, 1.4);
  const flame = new Mesh(new PlaneGeometry(0.62, 0.84).translate(0, 0.39, 0), new ShaderMaterial({ vertexShader, fragmentShader: flameShader, uniforms: { time: { value: 0 } }, transparent: true, depthWrite: false }));
  const glow = new Mesh(new PlaneGeometry(2.2, 2.2).translate(0, 0.3, 0), new ShaderMaterial({ vertexShader, fragmentShader: glowShader, uniforms: { power: { value: 1 } }, transparent: true, depthWrite: false, depthTest: false, blending: AdditiveBlending }));
  scene.add(turning, new HemisphereLight(new Color("#cfd6ff"), new Color("#5a2a14"), 1.1), key, edge, fire, glow, flame);

  const anchor = model.getObjectByName("flame");
  const at = new Vector3();
  const view = { yaw: REST_YAW, pitch: 0 };
  const hand = { yaw: 0, speed: 0, x: 0, held: false };
  let frame = 0;
  let visible = true;
  let last = 0;

  function draw(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const still = calm();
    if (!hand.held) {
      hand.yaw += hand.speed * dt;
      hand.speed *= Math.exp(-3 * dt);
      hand.yaw *= Math.exp(-0.9 * dt); // drifts back to its place
    }
    const tilt = still ? { x: 0, y: 0 } : readTilt();
    const scroll = still ? 0 : Math.min(scrollY / innerHeight, 1.5) * 1.1;
    const follow = still ? 1 : 1 - Math.exp(-7 * dt);
    view.yaw += (REST_YAW + tilt.x * 0.65 + scroll + hand.yaw - view.yaw) * follow;
    view.pitch += (tilt.y * 0.2 - view.pitch) * follow;
    turning.rotation.set(view.pitch, view.yaw, 0);
    turning.updateMatrixWorld();

    const t = still ? 0 : now / 1000;
    anchor.getWorldPosition(at);
    flame.position.copy(at);
    glow.position.copy(at);
    fire.position.set(at.x, at.y + 0.35, at.z + 0.1);
    const flicker = 1 + 0.07 * Math.sin(t * 7.3) + 0.05 * Math.sin(t * 12.7 + 2);
    fire.intensity = 3.2 * flicker;
    glow.material.uniforms.power.value = flicker;
    flame.material.uniforms.time.value = t;
    flame.quaternion.copy(camera.quaternion);
    glow.quaternion.copy(camera.quaternion);
    renderer.render(scene, camera);
  }

  function loop(now) {
    draw(now);
    // In calm mode one picture is enough, unless a hand is turning it.
    const busy = !calm() || hand.held || Math.abs(hand.yaw) > 0.002;
    frame = visible && !document.hidden && busy ? requestAnimationFrame(loop) : 0;
  }
  const wake = () => {
    if (!frame) frame = requestAnimationFrame(loop);
  };

  const resize = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    wake();
  });
  resize.observe(canvas);
  const seen = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) wake();
  });
  seen.observe(canvas);

  const on = (target, name, fn) => target.addEventListener(name, fn, { signal: stop, passive: true });
  on(canvas, "pointerdown", (e) => {
    canvas.setPointerCapture(e.pointerId);
    Object.assign(hand, { held: true, x: e.clientX, speed: 0 });
    wake();
  });
  on(canvas, "pointermove", (e) => {
    if (!hand.held) return;
    const turn = ((e.clientX - hand.x) / canvas.clientWidth) * 3.4;
    hand.x = e.clientX;
    hand.yaw += turn;
    hand.speed = turn * 30;
  });
  for (const name of ["pointerup", "pointercancel"]) on(canvas, name, () => { hand.held = false; });
  on(document, "visibilitychange", wake);
  const mode = new MutationObserver(wake);
  mode.observe(document.documentElement, { attributeFilter: ["data-motion"] });

  draw(performance.now());
  stop.addEventListener("abort", () => {
    resize.disconnect();
    seen.disconnect();
    mode.disconnect();
    cancelAnimationFrame(frame);
    visible = false;
    release(scene);
    renderer.dispose();
  }, { once: true });
  return true;
}
