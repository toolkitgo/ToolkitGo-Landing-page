import {
  CanvasTexture, CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, Group, LinearMipmapLinearFilter, Mesh, NearestFilter, NoBlending,
  OrthographicCamera, PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial, Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector2,
  Vector3, WebGLRenderer, WebGLRenderTarget, type BufferGeometry, type Object3D,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { Robot, RobotPose } from "@/types/robot";

/**
 * The ToolkitGO robot in 3D. One model unit is 100 px of the approved drawing, so sizes can be read
 * off it. Flat cartoon look: two color steps per part, then a second pass that draws an even dark line
 * wherever two parts meet. No lights, shadows, or model files to load.
 */
const INK = "#01041F";
const NAVY_LIGHT = "#3F497F";
const ORANGE_DARK = "#E85F12";
const CREAM = "#F8F6ED";
/** Line and cream edge thickness, in model units. */
const LINE = 0.22;
const HALO = 0.14;
/** What the camera frames, in model units. Wider on the left, where the robot leans when it peeks. */
const VIEW = { width: 14, height: 13.4, x: -0.6, y: 6 };

const rgb = (hex: string) => new Vector3(...[1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255));

/** Part colors, each with the tint of its shaded side. */
interface Paint { hex: string; shade: Vector3 }
const WHITE: Paint = { hex: "#FFFFFF", shade: rgb("#D3DAEE") };
const STEEL: Paint = { hex: "#DCE2F1", shade: rgb("#D3DAEE") };
const ORANGE: Paint = { hex: "#FF8113", shade: new Vector3(0.91, 0.74, 0.92) };
/** The peak of the cap is seen from below, so its shaded side stays bright. */
const PEAK: Paint = { hex: ORANGE.hex, shade: new Vector3(0.97, 0.88, 1) };
const NAVY: Paint = { hex: "#081643", shade: new Vector3(0.72, 0.72, 0.78) };
const TEAR: Paint = { hex: "#8CC4FF", shade: new Vector3(0.82, 0.88, 0.96) };
const LIGHT: Paint = { hex: NAVY_LIGHT, shade: new Vector3(1, 1, 1) };

const VERTEX = `
  varying vec3 vFacing; varying vec3 vAt;
  void main() { vAt = position; vFacing = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
/** Writes the color, and the part's number in the alpha channel for the line pass. */
const FRAGMENT = `
  uniform vec3 color; uniform vec3 shade; uniform float part; uniform sampler2D decal; uniform vec4 decalBox;
  varying vec3 vFacing; varying vec3 vAt;
  void main() {
    vec3 c = color;
    if (decalBox.z > 0.0 && vAt.z > 0.0) c = texture2D(decal, (vAt.xy - decalBox.xy) / decalBox.zw + 0.5).rgb;
    float lit = dot(normalize(vFacing), normalize(vec3(-0.35, 0.75, 0.65))) + 0.05;
    float edge = fwidth(lit);
    gl_FragColor = vec4(c * mix(shade, vec3(1.0), smoothstep(-edge, edge, lit)), part);
  }`;
const SCREEN_VERTEX = "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";
/** Distance to the nearest other part decides line, cream edge, or color. Smooth, so no extra antialiasing is needed. */
const LINE_FRAGMENT = `
  uniform sampler2D drawing; uniform vec2 pixel; uniform float line; uniform float halo; uniform vec3 ink; uniform vec3 cream;
  varying vec2 vUv;
  void main() {
    vec4 here = texture2D(drawing, vUv);
    float reach = here.a == 0.0 ? line + halo : line;
    float near = 99.0;
    for (int y = -6; y <= 6; y++) for (int x = -6; x <= 6; x++) {
      vec2 step2 = vec2(float(x), float(y));
      float far = length(step2);
      if (far > reach + 1.0 || far >= near) continue;
      if (abs(texture2D(drawing, vUv + step2 * pixel).a - here.a) > 0.001) near = far;
    }
    float inked = clamp(line + 0.5 - near, 0.0, 1.0);
    float solid = here.a > 0.0 ? 1.0 : clamp(line + halo + 0.5 - near, 0.0, 1.0);
    gl_FragColor = vec4(mix(here.a > 0.0 ? here.rgb : cream, ink, inked) * solid, solid);
  }`;

/** A picture drawn with 2D canvas commands in model units, projected onto the front of a part. */
class Decal {
  readonly texture: CanvasTexture;
  readonly box: number[];
  private readonly pen: CanvasRenderingContext2D;
  constructor(private readonly width: number, private readonly height: number, x: number, y: number, private readonly scale: number,
    private readonly paint: (pen: CanvasRenderingContext2D) => void) {
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    this.pen = canvas.getContext("2d") as CanvasRenderingContext2D;
    this.texture = new CanvasTexture(canvas);
    this.texture.minFilter = LinearMipmapLinearFilter;
    this.box = [x, y, width, height];
    this.redraw();
  }
  redraw() {
    const { pen, scale } = this;
    pen.setTransform(scale, 0, 0, -scale, (this.width / 2 - this.box[0]) * scale, (this.height / 2 + this.box[1]) * scale);
    pen.lineCap = "round";
    pen.lineJoin = "round";
    this.paint(pen);
    this.texture.needsUpdate = true;
  }
}

function fill(pen: CanvasRenderingContext2D, color: string, draw: () => void) {
  pen.beginPath();
  draw();
  pen.fillStyle = color;
  pen.fill();
}

function line(pen: CanvasRenderingContext2D, color: string, width: number, draw: () => void) {
  pen.beginPath();
  draw();
  pen.strokeStyle = color;
  pen.lineWidth = width;
  pen.stroke();
}

function paintFace(pen: CanvasRenderingContext2D, pose: RobotPose) {
  fill(pen, WHITE.hex, () => pen.rect(-4, -3, 8, 6));
  fill(pen, "#D3DAEE", () => { pen.moveTo(-3, 3); pen.lineTo(-2.7, 1.62); pen.quadraticCurveTo(0, 2, 3.2, 1.5); pen.lineTo(3.2, 3); });
  fill(pen, INK, () => pen.roundRect(-2.75, -1.52, 5.76, 3.14, 1.25));
  fill(pen, NAVY.hex, () => pen.roundRect(-2.55, -1.32, 5.36, 2.74, 1.05));
  line(pen, NAVY_LIGHT, 0.23, () => { pen.moveTo(-2.12, 0.62); pen.quadraticCurveTo(-2.05, 0.85, -1.87, 0.95); });
  fill(pen, NAVY_LIGHT, () => pen.arc(-2.16, 0.24, 0.11, 0, 7));
  const x = 0.13 + pose.lookX * 0.55;
  const y = pose.lookY * 0.3;
  if (pose.mood === "crying") return paintCrying(pen, x, y, pose.tears);
  for (const eye of [x - 1.3, x + 1.3]) {
    if (pose.mood === "happy") line(pen, WHITE.hex, 0.25, () => pen.arc(eye, y - 0.12, 0.45, 0.12, Math.PI - 0.12));
    else {
      const big = pose.mood === "surprised" ? 1.2 : 1;
      const tall = Math.max(0.09, 0.52 * big * pose.lids);
      fill(pen, WHITE.hex, () => pen.ellipse(eye, y + 0.05, 0.33 * big, tall, 0, 0, 7));
    }
  }
  if (pose.mood === "surprised") fill(pen, ORANGE.hex, () => pen.ellipse(x, y - 0.82, 0.2, 0.25, 0, 0, 7));
  else {
    const wide = pose.mood === "happy" ? 0.45 : 0.3;
    const mouth = () => { pen.moveTo(x - wide, y - 0.42); pen.lineTo(x + wide, y - 0.42); pen.bezierCurveTo(x + wide, y - 0.42 - wide * 1.6, x - wide, y - 0.42 - wide * 1.6, x - wide, y - 0.42); };
    fill(pen, ORANGE.hex, mouth);
    line(pen, ORANGE.hex, 0.09, mouth);
    fill(pen, ORANGE_DARK, () => { pen.moveTo(x + wide * 0.1, y - 0.42); pen.lineTo(x + wide, y - 0.42); pen.quadraticCurveTo(x + wide * 0.95, y - 0.42 - wide * 0.8, x + wide * 0.6, y - 0.42 - wide); pen.quadraticCurveTo(x + wide * 0.5, y - 0.42 - wide * 0.4, x + wide * 0.1, y - 0.42); });
  }
}

/** Eyes pressed shut, two streams of tears, and a wobbling open mouth. */
function paintCrying(pen: CanvasRenderingContext2D, x: number, y: number, seconds: number) {
  for (const side of [-1, 1]) {
    const eye = x + side * 1.3;
    const sway = Math.sin(seconds * 16 + side) * 0.05;
    fill(pen, TEAR.hex, () => { pen.moveTo(eye - 0.2, y - 0.1); pen.lineTo(eye + 0.2, y - 0.1); pen.lineTo(eye + 0.3 + sway, -1.32); pen.lineTo(eye - 0.3 + sway, -1.32); });
    const run = (seconds * 2.4) % 1;
    line(pen, WHITE.hex, 0.09, () => { pen.moveTo(eye, y - 0.3 - run * 0.6); pen.lineTo(eye + sway, y - 0.55 - run * 0.6); });
    line(pen, WHITE.hex, 0.23, () => { pen.moveTo(eye + side * 0.36, y + 0.5); pen.lineTo(eye - side * 0.34, y + 0.14); pen.lineTo(eye + side * 0.36, y - 0.2); });
  }
  const open = 0.36 + Math.sin(seconds * 13) * 0.07;
  fill(pen, ORANGE.hex, () => pen.ellipse(x, y - 0.72, 0.46, open, 0, 0, 7));
  fill(pen, ORANGE_DARK, () => pen.ellipse(x, y - 0.8, 0.28, open * 0.55, 0, 0, 7));
}

function paintCap(pen: CanvasRenderingContext2D) {
  fill(pen, NAVY.hex, () => pen.rect(-4, -1, 8, 5));
  line(pen, NAVY_LIGHT, 0.17, () => pen.ellipse(0, 0, 2.86, 2.7, 0, 0.12, 1.75));
  line(pen, NAVY_LIGHT, 0.13, () => pen.ellipse(0, 0, 2.88, 2.72, 0, 2.05, 2.5));
  line(pen, INK, 0.17, () => { pen.moveTo(-1.1, 2.85); pen.quadraticCurveTo(-1.8, 1.5, -1.62, -0.2); });
  fill(pen, ORANGE.hex, () => { pen.roundRect(-0.38, 2.02, 1.24, 0.36, 0.08); pen.roundRect(0.02, 1.28, 0.44, 0.9, 0.08); });
}

function paintBody(pen: CanvasRenderingContext2D) {
  fill(pen, ORANGE.hex, () => pen.rect(-3, -3, 6, 6));
  fill(pen, INK, () => pen.arc(0, -0.05, 1.05, 0, 7));
  fill(pen, WHITE.hex, () => pen.arc(0, -0.05, 0.84, 0, 7));
  line(pen, INK, 0.21, () => { pen.moveTo(-0.04, 0.36); pen.lineTo(-0.04, -0.09); pen.lineTo(0.37, -0.26); });
}

function spannerShape() {
  const radius = 0.88;
  const slot = 0.33;
  const grip = 0.3;
  const a = Math.asin(slot / radius);
  const b = Math.asin(grip / radius);
  return new Shape()
    .moveTo(-slot, 0.05)
    .lineTo(-slot, Math.cos(a) * radius)
    .absarc(0, 0, radius, Math.PI / 2 + a, Math.PI * 1.5 - b, false)
    .lineTo(-grip, -2.75)
    .absarc(0, -2.75, grip, Math.PI, Math.PI * 2, false)
    .lineTo(grip, -Math.cos(b) * radius)
    .absarc(0, 0, radius, -Math.PI / 2 + b, Math.PI / 2 - a, false)
    .lineTo(slot, 0.05)
    .closePath();
}

const plate = (shape: Shape, depth: number, bevel: number) => {
  const geometry = new ExtrudeGeometry(shape, { depth: depth - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: 20 });
  geometry.translate(0, 0, -depth / 2 + bevel);
  return geometry;
};

/** Throws when the browser has no WebGL; the caller then keeps the flat drawing. */
/** Hands the page back to the visitor between two pieces of work. */
const breathe = () => new Promise<void>((next) => setTimeout(next));

/** Built in small steps, so a slow phone still answers taps while the robot gets ready. */
export async function createRobot(canvas: HTMLCanvasElement): Promise<Robot> {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "low-power" });
  renderer.setClearColor(0x000000, 0);
  const drawing = new WebGLRenderTarget(1, 1, { minFilter: NearestFilter, magFilter: NearestFilter });
  const scene = new Scene();
  const camera = new PerspectiveCamera(18, VIEW.width / VIEW.height, 20, 70);
  camera.position.set(VIEW.x, VIEW.y, VIEW.height / 2 / Math.tan((9 * Math.PI) / 180));

  const lines = new ShaderMaterial({
    vertexShader: SCREEN_VERTEX, fragmentShader: LINE_FRAGMENT, blending: NoBlending, depthTest: false,
    uniforms: {
      drawing: { value: drawing.texture }, pixel: { value: new Vector2() }, line: { value: 1 }, halo: { value: 1 },
      ink: { value: rgb(INK) }, cream: { value: rgb(CREAM) },
    },
  });
  const sheet = new Scene();
  sheet.add(new Mesh(new PlaneGeometry(2, 2), lines));
  const flat = new OrthographicCamera();

  await breathe();

  let parts = 0;
  const add = (parent: Object3D, geometry: BufferGeometry, paint: Paint, x = 0, y = 0, z = 0, decal?: Decal) => {
    parts += 1;
    const mesh = new Mesh(geometry, new ShaderMaterial({
      vertexShader: VERTEX, fragmentShader: FRAGMENT, blending: NoBlending,
      uniforms: {
        color: { value: rgb(paint.hex) }, shade: { value: paint.shade }, part: { value: (parts * 5) / 255 },
        decal: { value: decal?.texture ?? null }, decalBox: { value: decal?.box ?? [0, 0, 0, 0] },
      },
    }));
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };
  const group = (parent: Object3D, x = 0, y = 0, z = 0) => {
    const made = new Group();
    made.position.set(x, y, z);
    parent.add(made);
    return made;
  };

  const root = group(scene);
  const figure = group(root);
  const upper = group(figure);

  // Legs and boots, hinged at the hip.
  const legs = [-1, 1].map((side) => {
    const leg = group(figure, side * 0.92, 1.75);
    add(leg, new RoundedBoxGeometry(1.2, 1.5, 1.3, 3, 0.25), NAVY, 0, -0.55);
    const shine = new Decal(2.2, 1.4, 0, 0, 90, (pen) => {
      fill(pen, NAVY.hex, () => pen.rect(-2, -1, 4, 2));
      line(pen, NAVY_LIGHT, 0.14, () => { pen.moveTo(side * 0.1, 0.42); pen.quadraticCurveTo(side * 0.72, 0.42, side * 0.76, -0.12); });
    });
    const boot = add(leg, new RoundedBoxGeometry(1.8, 1.1, 2.1, 5, 0.5), NAVY, side * 0.46, -1.14, 0.35, shine);
    boot.rotation.y = side * 0.3;
    return leg;
  });

  await breathe();
  const body = new RoundedBoxGeometry(3.4, 3.05, 1.9, 6, 0.6);
  const corners = body.getAttribute("position");
  for (let i = 0; i < corners.count; i++) corners.setX(i, corners.getX(i) * (1 - 0.045 * (corners.getY(i) + 1.6)));
  add(upper, body, ORANGE, 0.05, 3, 0, new Decal(4, 4, 0, 0, 90, paintBody));

  // The arm that holds the spanner.
  await breathe();
  const holding = group(upper, -1.45, 4, 0.2);
  add(holding, new TubeGeometry(new CatmullRomCurve3([new Vector3(0.3, 0.1, 0), new Vector3(-0.45, -0.25, 0.1), new Vector3(-0.85, -0.85, 0.4)]), 16, 0.37, 14), NAVY);
  const cuff = add(holding, new CylinderGeometry(0.5, 0.5, 0.42, 20), NAVY, -0.82, -0.78, 0.4);
  cuff.rotation.z = -0.55;
  const fist = new SphereGeometry(0.6, 22, 16);
  fist.scale(0.95, 1.08, 0.8);
  add(holding, fist, WHITE, -1.18, -1.25, 0.55);
  add(holding, new SphereGeometry(0.44, 18, 12), WHITE, -2.08, -1.6, 0.6);
  const spanner = group(holding, -2.48, 0.02, 1.0);
  spanner.rotation.z = 0.47;
  add(spanner, plate(spannerShape(), 0.4, 0.1), STEEL, 0, 0, 0);
  const knob = add(spanner, new CylinderGeometry(0.36, 0.36, 0.5, 24), ORANGE, 0.02, -1.5, 0.25);
  knob.rotation.x = Math.PI / 2;

  // The arm that waves.
  await breathe();
  const waving = group(upper, 1.55, 3.95, 0.5);
  add(waving, new TubeGeometry(new CatmullRomCurve3([new Vector3(-0.2, 0, -0.3), new Vector3(0.75, 0, 0), new Vector3(1.6, 0.55, 0.2), new Vector3(1.98, 1.5, 0.25)]), 24, 0.38, 14), NAVY);
  const hand = group(waving, 1.98, 1.45, 0.25);
  hand.rotation.z = -0.3;
  add(hand, new CylinderGeometry(0.5, 0.46, 0.46, 20), ORANGE, 0, 0.12);
  const palm = new SphereGeometry(0.5, 22, 16);
  palm.scale(0.95, 1.2, 0.85);
  add(hand, palm, WHITE, 0.06, 0.78);
  const sparks = group(upper, 4.55, 7.95, 0.6);
  for (const [x, y, turn] of [[0, 0.45, -0.7], [0.5, -0.4, -1.4]]) {
    const wedge = new Shape().moveTo(-0.12, -0.45).lineTo(0.12, -0.45).lineTo(0.27, 0.42).lineTo(-0.27, 0.42).closePath();
    add(sparks, plate(wedge, 0.3, 0.08), ORANGE, x, y, 0).rotation.z = turn;
  }

  // Head: helmet with the screen, headphones, cap, and antenna.
  await breathe();
  const head = group(upper, -0.35, 6.45);
  const shown: { key: string; pose: RobotPose | null } = { key: "", pose: null };
  const face = new Decal(6.9, 4.4, 0, 0, 84, (pen) => { if (shown.pose) paintFace(pen, shown.pose); });
  add(head, new RoundedBoxGeometry(6.7, 4.2, 4.1, 10, 1.9), WHITE, 0, 0, 0, face);
  const band = new TorusGeometry(3.52, 0.17, 10, 40, Math.PI);
  band.scale(1, 0.95, 1);
  add(head, band, WHITE, 0, 0.35, -0.1);
  for (const side of [-1, 1]) {
    const ear = group(head, side * 3.5, -0.1, -0.1);
    ear.rotation.z = side * 0.03;
    add(ear, new RoundedBoxGeometry(0.8, 1.6, 1.7, 4, 0.24), NAVY);
    add(ear, new RoundedBoxGeometry(0.36, 1.68, 1.86, 3, 0.1), ORANGE, side * 0.1, 0, 0);
  }
  await breathe();
  // Tears that fly off when it cries, two on each side.
  const drops = [0, 1, 2, 3].map((at) => ({ side: at % 2 ? 1 : -1, delay: at * 0.27, part: add(head, new SphereGeometry(0.34, 14, 10), TEAR, 0, 0, 1.6) }));
  const cap = group(head, 0.05, 1.72);
  cap.rotation.set(-0.15, 0, 0.06);
  const dome = new SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2 + 0.05);
  dome.scale(3.12, 2.95, 2.6);
  add(cap, dome, NAVY, 0, 0, 0, new Decal(6.8, 3.6, 0, 1.5, 56, paintCap));
  const brim = plate(new Shape().moveTo(-3, 0.6).bezierCurveTo(-3.1, -2.4, -1.4, -4.9, 0.9, -4.9).bezierCurveTo(2.8, -4.9, 3.4, -2.4, 3, 0.6).closePath(), 0.3, 0.12);
  brim.rotateX(-Math.PI / 2);
  const visor = add(cap, brim, PEAK, 0, 0, 0);
  visor.rotation.y = 0.32;
  const antenna = group(cap, -2.5, 1.75, -0.3);
  antenna.rotation.z = 0.02;
  add(antenna, new CylinderGeometry(0.03, 0.03, 1.7, 8), LIGHT, 0, 0.35);
  add(antenna, new SphereGeometry(0.2, 18, 12), LIGHT, -0.05, 1.3);

  // Shaders are prepared for the target they will draw to, without holding up the page.
  await breathe();
  renderer.setRenderTarget(drawing);
  const modelReady = renderer.compileAsync(scene, camera);
  renderer.setRenderTarget(null);
  await modelReady;
  await renderer.compileAsync(sheet, flat);
  await breathe();

  return {
    resize(width, height, pixelRatio) {
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(width, height, false);
      const size = renderer.getDrawingBufferSize(new Vector2());
      drawing.setSize(size.x, size.y);
      lines.uniforms.pixel.value.set(1 / size.x, 1 / size.y);
      lines.uniforms.line.value = Math.min((LINE / 2 / VIEW.height) * size.y, 3.6);
      lines.uniforms.halo.value = Math.min((HALO / VIEW.height) * size.y, 2.2);
    },
    draw(pose) {
      const swing = Math.sin(pose.phase);
      const beat = Math.sin(pose.waveTime * 11) * pose.wave;
      root.position.y = pose.hop + Math.abs(swing) * 0.3 * pose.stride;
      root.rotation.set(0, pose.yaw, pose.roll + swing * 0.07 * pose.stride);
      figure.scale.set(2 - pose.squash, pose.squash, 2 - pose.squash);
      legs[0].rotation.x = swing * 0.75 * pose.stride;
      legs[1].rotation.x = -swing * 0.75 * pose.stride;
      holding.rotation.x = -swing * 0.35 * pose.stride;
      waving.rotation.set(swing * 0.4 * pose.stride, 0, beat * 0.13);
      hand.rotation.z = -0.3 + beat * 0.4;
      sparks.visible = pose.wave > 0.5 && pose.cry < 0.1;
      for (const { side, delay, part } of drops) {
        const flight = (pose.tears * 1.5 + delay) % 1;
        part.visible = pose.cry > 0.3;
        part.position.set(side * (3.3 + flight * 1.3), 0.7 + flight * 1.6 - flight * flight * 4, 1.6);
        part.scale.set(0.8, 1.2, 0.8).multiplyScalar(Math.max(0.01, Math.sin(flight * Math.PI)));
      }
      sparks.scale.setScalar(1 + beat * 0.12);
      head.rotation.set(pose.headPitch, pose.headYaw, 0.105 + beat * 0.035);
      const key = [pose.mood, pose.lids.toFixed(1), pose.lookX.toFixed(2), pose.lookY.toFixed(2), pose.mood === "crying" ? Math.floor(pose.tears * 15) : 0].join();
      if (key !== shown.key) {
        shown.key = key;
        shown.pose = pose;
        face.redraw();
      }
      renderer.setRenderTarget(drawing);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      renderer.render(sheet, flat);
    },
    dispose() {
      scene.traverse((part) => {
        if (!(part instanceof Mesh)) return;
        part.geometry.dispose();
        const material = part.material as ShaderMaterial;
        material.uniforms.decal?.value?.dispose();
        material.dispose();
      });
      sheet.children.forEach((child) => { if (child instanceof Mesh) child.geometry.dispose(); });
      lines.dispose();
      drawing.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
