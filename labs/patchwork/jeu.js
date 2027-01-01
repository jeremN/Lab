import { lagoon } from './lagon.js'
import { village } from './escales.js'
import { duvet, padded, pressure } from "./feutre.js?v=13";
import { atelier, random, fabric } from "./fil.js?v=12";
const T = THREE,
  $ = (s) => document.querySelector(s),
  V = (...v) => new T.Vector3(...v),
  { sin, cos, PI, abs, hypot } = Math,
  TAU = 2 * PI;
const world = new T.Scene(),
  camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 95);
const renderer = new T.WebGLRenderer({ antialias: true, alpha: true }),
  canvas = renderer.domElement;
$("main").append(canvas);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
const sun = new T.DirectionalLight(0xffefd7, 2),
  sky = new T.HemisphereLight(0xfff9ea, 0xffcfbc, 1.8);
sun.position.set(-6, 13, 6);
sun.castShadow = true;
Object.assign(sun.shadow.camera, {
  left: -12,
  right: 12,
  top: 12,
  bottom: -12,
  near: 0.1,
  far: 36,
});
sun.shadow.mapSize.setScalar(innerWidth < 680 ? 1024 : 2048);
sun.shadow.bias = -0.00045;
sun.shadow.normalBias = 0.018;
world.add(sun, sky);
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;
const [model, kit] = await Promise.all([atelier(),atelier("camp.bin")]).catch((err) => {
    $("#note").textContent =
      "Chargement interrompu · touche ici pour réessayer";
    $("#note").style.pointerEvents = "auto";
    $("#note").onclick = () => location.reload();
    throw err;
  }),
  seed = random(289),
  storage = "lab.patchwork.v1";
let data = {};
try {
  data = JSON.parse(localStorage.getItem(storage)) || {};
} catch {}
const count = 18;
let score = Number.isInteger(data.score)
  ? Math.max(0, Math.min(count, data.score))
  : 0;
let decor = Array.isArray(data.decor)
  ? data.decor
      .filter(
        (a) =>
          Array.isArray(a) &&
          a.length === 3 &&
          a.every(Number.isFinite) &&
          [0, 1, 2].includes(a[0]),
      )
      .slice(-28)
  : [];
let night = !!data.night,
  period = 0,
  txtTimer;
function say(s, t = 3400) {
  clearTimeout(txtTimer);
  $("#note").textContent = s;
  txtTimer = setTimeout(() => ($("#note").textContent = ""), t);
}
function save() {
  $("#score").textContent = score + " / " + count + " pièces cousues";
  try {
    localStorage.setItem(storage, JSON.stringify({ score, night, decor }));
  } catch {
    say("Sauvegarde locale indisponible");
  }
}
const linen = fabric(4),
  mat = (color, opt = {}) => new T.MeshStandardMaterial({ color, ...opt });
const wool = mat("white", {
    vertexColors: true,
    roughness: 1,
    map: linen,
    bumpMap: linen,
    bumpScale: 0.011,
  }),
  plain = mat("white", { roughness: 0.88 }),
  thread = mat("#fff2c3");
function mesh(g, m, p = world) {
  const o = new T.Mesh(g, m);
  o.castShadow = o.receiveShadow = true;
  p.add(o);
  return o;
}
function group(p = world) {
  const o = new T.Group();
  p.add(o);
  return o;
}
const ball = new T.SphereGeometry(1, 14, 9),
  rod = new T.CylinderGeometry(1, 1, 1, 7),
  box = new T.BoxGeometry();
function piece(p, g, m, x, y, z, w = 1, h = w, d = w) {
  const o = mesh(g, m, p);
  o.position.set(x, y, z);
  o.scale.set(w, h, d);
  return o;
}
const bead = new T.SphereGeometry(1, 7, 5);
const inst = new Map(),
  tmp = new T.Object3D(),
  up = V(0, 1, 0),
  col = new T.Color();
function stamp(g, c, x, y, z, w, h = w, d = w, rotation = null, m = plain) {
  if (g === ball) g = bead;
  let set = inst.get(g);
  if (!set) {
    set = { m, arr: [] };
    inst.set(g, set);
  }
  tmp.position.set(x, y, z);
  tmp.scale.set(w, h, d);
  tmp.rotation.set(0, 0, 0);
  if (rotation) tmp.quaternion.copy(rotation);
  tmp.updateMatrix();
  set.arr.push([tmp.matrix.clone(), col.set(c).clone()]);
}
function segment(a, b, r, color) {
  const mid = a.clone().lerp(b, 0.5),
    d = b.clone().sub(a);
  stamp(
    rod,
    color,
    ...mid.toArray(),
    r,
    d.length(),
    r,
    new T.Quaternion().setFromUnitVectors(up, d.normalize()),
  );
}
const springs = [],
  batches = new Map();
function batch() {
  for (const [g, { arr, m }] of inst) {
    const o = new T.InstancedMesh(g, m, arr.length);
    arr.forEach(([a, c], i) => {
      o.setMatrixAt(i, a);
      o.setColorAt(i, c);
    });
    batches.set(g, o);
    o.castShadow = g !== rod;
    o.receiveShadow = true;
    world.add(o);
  }
  inst.clear();
}
const R = 1.65,
  D = R * Math.sqrt(3),
  A = D / 2;
const cells = [];
for (let q = -3; q <= 3; q++)
  for (let r = -3; r <= 3; r++) {
    let ring = Math.max(abs(q), abs(r), abs(q + r));
    if (ring > 3) continue;
    cells.push({ x: q * 1.5 * R, z: (r + q * 0.5) * D, q, r, ring });
  }
cells.sort(
  (a, b) => a.ring - b.ring || Math.atan2(a.x, a.z) - Math.atan2(b.x, b.z),
);
const stream = (x) => 1.48 + 0.38 * sin(x * 1.06);
function local(x, z) {
  const q = x / (1.5 * R),
    a = Math.round(q),
    b = Math.round(z / D - a / 2);
  let dist = Infinity,
    cell;
  for (let i = a - 1; i <= a + 1; i++)
    for (let j = b - 1; j <= b + 1; j++) {
      const dx = abs(x - i * 1.5 * R),
        dz = abs(z - (j + i / 2) * D),
        d = Math.max(dz / A, dx / R + dz / D);
      if (d < dist) {
        dist = d;
        cell = [i, j];
      }
    }
  return { dist, cell };
}
function ground(x, z, d = local(x, z).dist) {
  const bank = Math.min(1, Math.max(0, (abs(z - stream(x)) - 0.42) * 1.6));
  const hill =
    0.21 +
    0.15 * sin(x * 1.2 + z * 0.6) +
    0.14 * cos(z * 1.4) +
    1.4 * Math.exp(-((x + 1) ** 2 + (z + 3.6) ** 2) / 6) +
    0.6 * Math.exp(-((x - 3) ** 2 + z * z) / 4);
  return (
    0.14 +
    bank * hill +
    0.192 * (1 - Math.pow(Math.min(1, d), 5)) * (0.2 + 0.8 * bank)
  );
}
const palette = [
  "#85b778",
  "#eda08a",
  "#efbb59",
  "#68b7af",
  "#f39eaa",
  "#9dbd65",
  "#e6b4ce",
  "#84bfa7",
  "#ecc66c",
  "#8ebdd2",
];
const fabrics = palette.map((color, i) => {
  const style = [0, 0, 3, 1, 2, 1, 0, 2, 3, 0][i],
    map = fabric(style, color);
  return mat([1, 2].includes(style) ? "white" : color, {
    map,
    roughness: 1,
    bumpMap: map,
    bumpScale: 0.017,
    vertexColors: true,
  });
});
for (const m of [...fabrics, thread]) padded(m);
function geometry(p, uv, idx, colors) {
  const g = new T.BufferGeometry();
  for (const [key, v, k] of [
    ["position", p, 3],
    ["uv", uv, 2],
    ["color", colors, 3],
  ])
    if (v) g.setAttribute(key, new T.Float32BufferAttribute(v, k));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
function edge(t) {
  const j = Math.floor(t),
    k = t - j,
    l = (j * PI) / 3;
  return [
    R * (cos(l) * (1 - k) + cos(l + PI / 3) * k),
    R * (sin(l) * (1 - k) + sin(l + PI / 3) * k),
  ];
}
const trim = palette.map((c) => mat(c, { vertexColors: true }));
const floor = [],
  sides = ["#80475a", "#bb8054", "#e1b076", "#758950"].map((c) =>
    mat(c, { map: linen, side: T.DoubleSide }),
  );
function sew(cell, i) {
  const { x, z } = cell,
    p = [],
    uv = [],
    idx = [],
    colors = [],
    n = 72,
    m = 16;
  const type = (i * 7 + Math.floor(i / 3)) % palette.length;
  const parent = (cell.node = group());
  parent.position.set(x, 0, z);
  for (let j = 0; j <= m; j++)
    for (let k = 0; k < n; k++) {
      const [a, b] = edge(k / 12),
        u = j / m,
        dx = a * u,
        dz = b * u;
      p.push(dx, ground(x + dx, z + dz, u), dz);
      uv.push((dx + 0.19 * dz) / 1.92, (dz - 0.19 * dx) / 1.92);
      const tint = 1 - 0.35 * u ** 12;
      colors.push(tint, tint, tint);
      if (j) {
        let l = j * n + k,
          r = j * n + ((k + 1) % n);
        idx.push(l - n, r, l, r - n, r, l - n);
      }
    }
  const top = (cell.top = mesh(
    geometry(p, uv, idx, colors),
    fabrics[type],
    parent,
  ));
  top.castShadow = false;
  floor.push(top);
  const level = [-1.42, -0.91, -0.52, -0.22];
  for (let j = 0; j < 4; j++) {
    const P = [],
      U = [],
      I = [];
    for (let k = 0; k <= n; k++) {
      let [a, b] = edge(k / 12),
        high = ground(x + a, z + b, 1);
      for (let h of [level[j], level[j + 1] ?? high]) {
        P.push(a, h, b);
        U.push(k / 12, h);
      }
      let l = 2 * k;
      if (k) I.push(l - 2, l - 1, l, l, l - 1, l + 1);
    }
    mesh(geometry(P, U, I), sides[j], parent).castShadow = false;
  }
  // One batch of sloping embroidery per panel, including the outer binding.
  const P = [],
    I = [];
  for (let j = 0; j < 60; j++) {
    let [a, b] = edge((j + 0.5) / 10);
    const path = [];
    for (let k = 0; k <= 4; k++) {
      let u = 0.912 + (0.084 * k) / 4,
        dx = a * u - 0.021 * b * (k - 2),
        dz = b * u + 0.021 * a * (k - 2);
      path.push(
        V(dx, ground(x + dx, z + dz) + 0.012 + 0.022 * sin((k * PI) / 4), dz),
      );
    }
    const tangent = V(-b, 0, a).normalize();
    path.forEach((v, k) => {
      const l = P.length / 3;
      for (let f = 0; f < 5; f++) {
        const s = (f * TAU) / 5,
          w = v.clone().addScaledVector(tangent, 0.018 * cos(s));
        w.y += 0.018 * sin(s);
        P.push(...w.toArray());
        const h = l + f,
          h2 = l + ((f + 1) % 5);
        if (k) I.push(h - 5, h, h2, h2, h2 - 5, h - 5);
      }
    });
  }
  if (i >= 19) {
    const patch = trim[(i + 2) % 10],
      h = ground(x, z);
    if (i % 3 === 0) {
      piece(parent, rod, thread, 0, h + 0.5, 0, 0.068, 1, 0.068);
      piece(parent, model.pompon, patch, 0, h + 1.06, 0, 0.88, 1.12, 0.88);
    } else if (i % 3 === 1) {
      piece(parent, model.bobine, patch, 0, h, 0, 1.08);
    } else {
      piece(parent, rod, thread, 0, h + 0.29, 0, 0.028, 0.58, 0.028);
      piece(parent, model.bouton, patch, 0, h + 0.62, 0, 1.15).rotation.x =
        -0.48;
    }
    for (let k = 0; k < 6; k++) {
      let a = k * 1.047,
        b = 0.86 * cos(a),
        d = 0.86 * sin(a);
      const obj = piece(
        parent,
        model.bouton,
        trim[(i + k) % 10],
        b,
        ground(x + b, z + d) + 0.072,
        d,
        0.56,
      );
      obj.rotation.x = -1.42;
      obj.castShadow = false;
    }
  }
  thread.side = T.DoubleSide;
  cell.seam = mesh(geometry(P, null, I), thread, parent);
  cell.seam.castShadow = false;
}
cells.slice(0, 19 + score).forEach(sew);
const ribbon = mat("white", { map: fabric(5, "#48a6cc"), roughness: 0.32 });
{
  const p = [],
    uv = [],
    idx = [];
  for (let i = 0; i <= 150; i++) {
    let x = (i / 150 - 0.5) * 12.2;
    for (let j = 0; j <= 8; j++) {
      let z = stream(x) + 0.11 * (j - 4);
      p.push(x, ground(x, z) + 0.028, z);
      uv.push(x * 1.2, j / 8);
      let k = i * 9 + j;
      if (i && j) idx.push(k - 10, k - 9, k, k, k - 1, k - 10);
      if (i % 2 && (!j || j === 8)) {
        const a = V(x, ground(x, z) + 0.046, z),
          b = V(x + 0.105, 0, stream(x + 0.105) + 0.11 * (j - 4));
        b.y = ground(b.x, b.z) + 0.046;
        segment(a, b, 0.012, "#e1fbff");
      }
    }
  }
  floor.push(mesh(geometry(p, uv, idx), ribbon));
}
const wave = { value: new T.Vector3(0, 0, 5) };
function waveAt(point) {
  wave.value.set(point.x, point.z, 0);
}
ribbon.onBeforeCompile = (shader) => {
  shader.uniforms.pulse = wave;
  shader.vertexShader =
    "uniform vec3 pulse;\nvarying float crest;\n" +
    shader.vertexShader.replace(
      "#include <begin_vertex>",
      `
 #include <begin_vertex>
 float radius=distance(position.xz,pulse.xy);
 crest=max(0.,1.-pulse.z*.73)*sin(21.*(radius-pulse.z))*exp(-7.*abs(radius-pulse.z));
 transformed.y+=crest*.065;
 `,
    );
  shader.fragmentShader =
    "varying float crest;\n" +
    shader.fragmentShader.replace(
      "#include <color_fragment>",
      "#include <color_fragment>\ndiffuseColor.rgb+=vec3(.44,.55,.57)*max(0.,crest);",
    );
};
function deck(z) {
  return 0.26 + 0.178 * cos((z - 1.48) * 1.54);
}
for (let j = 0; j < 11; j++) {
  let z = 0.58 + j * 0.18;
  stamp(
    box,
    j % 2 ? "#c98658" : "#edb670",
    0,
    deck(z),
    z,
    0.94,
    0.096,
    0.164,
    new T.Quaternion().setFromAxisAngle(
      V(1, 0, 0),
      0.26 * sin((z - 1.48) * 1.54),
    ),
  );
  for (let s of [-1, 1]) {
    const x = s * 0.434;
    if (j % 5 === 0)
      segment(V(x, 0.115, z), V(x, deck(z) + 0.39, z), 0.038, "#85452e");
    if (j)
      segment(
        V(x, deck(z) + 0.33, z),
        V(x, deck(z - 0.18) + 0.33, z - 0.18),
        0.018,
        "#ffdea2",
      );
  }
}
const flowerColors = [
  "#ed5a5a",
  "#fbad32",
  "#fa7ead",
  "#f6df92",
  "#b977ca",
  "#fdf7df",
];
const treeColors = [
  "#85b744",
  "#459978",
  "#db8167",
  "#d6aa35",
  "#997ac1",
  "#528c57",
];
const lights = [],
  treeSites = [],
  led = new T.MeshBasicMaterial({ color: "#fff49a" });
const home = piece(
  world,
  model.maison,
  wool,
  0,
  ground(0, -D) - 0.16,
  -D,
  1.05,
);
const puff = mat("#fff6df");
for (let j = 0; j < 4; j++)
  piece(
    world,
    ball,
    puff,
    0.56 + j * 0.1,
    home.position.y + 2.31 + j * 0.21,
    -D,
    0.083 + j * 0.032,
  );
function flower(x, z, r, s) {
  const g = model["fleur" + Math.floor(s * 6)],
    y = ground(x, z);
  const q = new T.Quaternion().setFromEuler(
    new T.Euler(-0.48, (s - 0.5) * 0.8, 0.16 * sin(x * 17 + z), "YXZ"),
  );
  // Offset the stem so the tilted petals still sit over their patch.
  stamp(g, "white", x, y, z + 0.08, r, r, r, q, wool);
  const arr = inst.get(g).arr;
  springs.push({
    g,
    i: arr.length - 1,
    x,
    y,
    z,
    base: arr.at(-1)[0],
    angle: 0,
    speed: 0,
    near: false,
  });
}
function tree(x, z, size, s) {
  const y = ground(x, z),
    h = y + size * 1.13;
  segment(V(x, y - 0.04, z), V(x, h, z), 0.082 * size, "#945535");
  stamp(
    model.pompon,
    treeColors[Math.floor(6 * s)],
    x,
    h,
    z,
    size,
    size * (s > 0.6 ? 1.39 : 1),
    size,
    null,
    wool,
  );
  const arr = inst.get(model.pompon).arr;
  springs.push({
    g: model.pompon,
    i: arr.length - 1,
    x,
    y,
    z,
    base: arr.at(-1)[0],
    angle: 0,
    speed: 0,
    near: false,
    tree: true,
  });
  treeSites.push([x, z]);
  for (let i = 0; i < 10; i++) {
    const a = i * 2.4;
    lights.push(
      V(
        x + 0.564 * size * cos(a),
        h + 0.075 * size * (i - 4.5),
        z + 0.564 * size * sin(a),
      ),
    );
  }
}
const buttons = [
  [1.38, 0.13],
  [-1.28, -1.34],
  [1.18, 3.35],
  [-2.65, 2.77],
  [-3.72, -0.3],
  [2.65, -2.36],
  [3.77, 0.67],
  [-1.7, -4.12],
  [0.5, 4.7],
  [-5.1, 2.77],
  [4.42, -1],
  [-0.65, -1.21],
  [2.7, 3.08],
  [-2.61, 0.14],
  [-4.62, -2.63],
  [1.46, -3.95],
  [5.03, 2.66],
  [-0.86, 3.41],
];
function openSpot(x, z) {
  return (
    abs(z - stream(x)) > 0.64 &&
    hypot(x - 1.79,z + 1.23) > 1.04 && hypot(x + 1.92,z + 1.13) > .67 &&
    hypot(x, z + D) > 1.24 &&
    hypot(x, z) > 0.94 &&
    !buttons.some(([a, b]) => hypot(a - x, b - z) < 0.58)
  );
}
for (const [x, z, r] of [
  [-1.6, -2.9, 1.14],
  [1.69, -2.87, 0.99],
  [-3.04, -0.78, .92],
  [3.45, -1.32, 1.02],
  [-4.83, 0, 1.1],
  [4.99, -2.5, 1.2],
  [-2.52, 4.31, 0.86],
  [3.43, 4, 0.83],
  [-3.4, -3.62, 1.22],
  [0.55, -4.85, 1],
  [2.47, -4.53, 1.2],
  [-4.46, 3.23, 0.86],
  [5.17, 0.46, 0.91],
])
  tree(x, z, r, seed());
for (const { x, z } of cells.slice(0, 19)) {
  for (let i = 0; i < 32; i++) {
    const a = seed() * TAU,
      r = Math.sqrt(seed()) * 1.37,
      X = x + r * cos(a),
      Z = z + r * sin(a);
    if (!openSpot(X, Z)) continue;
    if (i < 11) flower(X, Z, 0.61 + seed() * 0.67, seed());
    else
      for (let j = -1; j < 2; j++)
        stamp(
          ball,
          i % 2 ? "#75934c" : "#60874d",
          X + 0.044 * j,
          ground(X, Z) + 0.052,
          Z,
          0.021,
          0.063 + seed() * 0.105,
          0.023,
          new T.Quaternion().setFromAxisAngle(V(0, 0, 1), -0.4 * j),
        );
  }
}
for (const [x, z, c] of [
  [-1.67, 0.08, "#ff7461"],
  [2.34, 0.77, "#ffe266"],
  [-0.97, 3.21, "#ffaa44"],
  [4, -2.4, "#ef89aa"],
  [-3.39, -2.5, "#e97059"],
])
  stamp(
    model.bobine,
    c,
    x,
    ground(x, z) - 0.02,
    z,
    1.16,
    1.16,
    1.16,
    null,
    wool,
  );
batch();
for (const side of [-1, 1]) {
  for (let j = 0; j <= 10; j += 2) {
    const z = 0.58 + j * 0.18;
    lights.push(V(side * 0.434, deck(z) + 0.35, z));
  }
  for (let j = 0; j < 7; j++)
    lights.push(
      V(side * j * 0.155, home.position.y + 1.94 - 0.126 * j, -D + 0.95),
    );
}
const lamps = new T.InstancedMesh(ball, led, lights.length);
lights.forEach((v, i) =>
  lamps.setMatrixAt(
    i,
    new T.Matrix4().makeScale(0.048, 0.048, 0.048).setPosition(v),
  ),
);
world.add(lamps);
function halo() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 96;
  const c = canvas.getContext("2d"),
    g = c.createRadialGradient(48, 48, 0, 48, 48, 48);
  for (const [t, col] of [
    [0, "#fffed9"],
    [0.24, "#ffbe5290"],
    [1, "#ff942500"],
  ])
    g.addColorStop(t, col);
  c.fillStyle = g;
  c.fillRect(0, 0, 96, 96);
  return new T.CanvasTexture(canvas);
}
const glows = new T.BufferGeometry().setFromPoints(lights);
const fairy = new T.Points(
  glows,
  new T.PointsMaterial({
    map: halo(),
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    size: 38,
    sizeAttenuation: false,
  }),
);
world.add(fairy);
const porch = new T.PointLight(0xff9c38, 0, 5, 1.6);
porch.position.copy(home.position).add(V(0, 1, 0.98));
world.add(porch);
const clouds = [];
for (let j = 0; j < 9; j++) {
  const o = group(),
    a = (j * TAU) / 9;
  o.position.set(sin(a) * 11, seed() * 2 - 1, cos(a) * 11);
  for (let k = -2; k <= 2; k++)
    piece(o, ball, puff, k * 0.49, 0, 0, 0.62, 0.86 - 0.24 * abs(k), 0.49);
  clouds.push(o);
}
const cat = group(),
  body = piece(cat, model.ventre, wool, 0, 0, 0),
  face = piece(cat, model.museau, wool, 0, 0.975, 0.262),
  tail = piece(cat, model.queue, wool, 0, 0.47, -0.43);
const paws = [-1, 1, -1, 1].map((s, i) =>
  piece(cat, model.patte, wool, 0.185 * s, 0.373, i < 2 ? 0.195 : -0.31),
);
const ears = [],
  eyes = [];
for (let s of [-1, 1]) {
  const ear = piece(face, model.oreille, wool, s * 0.23, 0.16, -0.012);
  ear.scale.x = s;
  ears.push(ear);
  eyes.push(piece(face, model.oeil, wool, s * 0.17, -0.017, 0.349));
}
const fluff = [
  duvet(face, 6400, 0.017, 42),
  duvet(body, 5300, 0.021, 23),
  ...ears.map((o) => duvet(o, 880, 0.016, 4)),
];
const plush = wool.clone();
for (const part of [body, face, tail, ...ears, ...paws]) part.material = plush;
cat.scale.setScalar(0.965);
cat.traverse((o) => (o.castShadow = false));

const tokenMat = mat("#e83c54", { vertexColors: true, roughness: 0.34 }),
  coin = group();
piece(coin, model.bouton, tokenMat, 0, 0, 0, 1.38);
const glint = new T.MeshBasicMaterial({ color: "#fff6c1" });
piece(coin, new T.TorusGeometry(0.367, 0.015, 7, 48), glint, 0, 0, 0);
for (let i = 0; i < 4; i++)
  piece(
    coin,
    ball,
    glint,
    cos((i * PI) / 2) * 0.433,
    sin((i * PI) / 2) * 0.433,
    0,
    0.031,
  );
coin.traverse((o) => (o.castShadow = false));
const shade = piece(
  world,
  new T.PlaneGeometry(1.44, 1.56, 12, 12),
  new T.MeshBasicMaterial({
    map: halo(),
    color: 0x311427,
    transparent: true,
    opacity: 0.64,
    depthWrite: false,
  }),
  0,
  0,
  0,
);
shade.castShadow = false;

shade.geometry.rotateX(-PI / 2);
const foot = shade.geometry.attributes.position;
function height(x, z) {
  const h = ground(x, z);
  return abs(x) < 0.49 && z > 0.49 && z < 2.48
    ? Math.max(h, deck(z) + 0.058)
    : h;
}
function contact(x, z) {
  if (shade.position.x === x && shade.position.z === z && shade.userData.ready)
    return;
  shade.userData.ready = true;
  shade.position.set(x, 0, z);
  for (let i = 0; i < foot.count; i++)
    foot.setY(i, height(x + foot.getX(i), z + foot.getZ(i)) + 0.016);
  foot.needsUpdate = true;
}
let path = [],
  stride = 0,
  cuddle = 0,
  stitch = 0,
  focus = null,
  selected = -1,
  rest = 0;
function next() {
  coin.visible = score < count;
  if (coin.visible) {
    const [x, z] = buttons[score];
    coin.position.set(x, ground(x, z) + 0.48, z);
  }
}
next();
const ornaments = [];
function decorate([k, x, z], i) {
  const shapes = [model.bouton, model.bobine, model.pompon],
    parent = group();
  parent.position.set(x, ground(x, z), z);
  renderer.shadowMap.needsUpdate = true;
  const m = mat((k === 2 ? treeColors : flowerColors)[i % 6], {
    vertexColors: true,
  });
  const o = piece(
    parent,
    shapes[k],
    m,
    0,
    [0.4, 0, 1][k],
    0,
    k === 2 ? 0.82 : 1,
  );
  if (k !== 1)
    piece(
      parent,
      rod,
      thread,
      0,
      o.position.y * 0.5,
      0,
      0.04,
      o.position.y,
      0.04,
    );
  if (k === 0) o.rotation.x = -0.5;
  ornaments.push(parent);
}
decor.forEach(decorate);
function ornament(v) {
  if (stitch) return;
  if (selected === 3) {
    let j = -1,
      d = 0.86;
    ornaments.forEach((o, i) => {
      const a = hypot(o.position.x - v.x, o.position.z - v.z);
      if (a < d) {
        j = i;
        d = a;
      }
    });
    if (j < 0) return say("Touche le pied de ta décoration");
    const [o] = ornaments.splice(j, 1);
    world.remove(o);
    o.children[0].material.dispose();
    decor.splice(j, 1);
    renderer.shadowMap.needsUpdate = true;
  } else {
    if (decor.length >= 28)
      return say("Retire une décoration pour faire de la place");
    if (
      abs(v.z - stream(v.x)) < 0.58 ||
      !free(v.x, v.z) ||
      buttons.some(([a, b]) => hypot(a - v.x, b - v.z) < 0.44) ||
      ornaments.some((o) => hypot(o.position.x - v.x, o.position.z - v.z) < 0.4)
    )
      return say("Choisis un coin de tissu libre");
    decor.push([selected, v.x, v.z]);
    decorate(decor.at(-1), decor.length - 1);
  }
  save();
}
function gift() {
  stopChase();
  if (score >= count || stitch > 0) return;
  path = [];
  const cell = cells[19 + score];
  sew(cell, 19 + score);
  score++;
  save();
  coin.visible = false;
  stitch = 1;
  focus = cell.node.position.clone();
  say(
    score === count
      ? "Le plaid est terminé !"
      : score === 1
        ? "Touche une bobine pour jouer"
        : "Une nouvelle pièce cousue !",
    1800,
  );
}
function inside(x, z) {
  const [q, r] = local(x, z).cell;
  return cells.some((c) => c.node && c.q === q && c.r === r);
}
// Sample the walking grid and search around missing tiles, water and trunks.
function free(x, z) {
  return (
    inside(x, z) &&
    (abs(z - stream(x)) > 0.575 || abs(x) < 0.31) &&
    !(abs(x) < 0.94 && abs(z + D) < 0.85) &&
    !treeSites.some(([a, b]) => hypot(x - a, z - b) < 0.35)
  );
}
function go(pos) {
  stopChase();
  if (stitch) return;
  focus = null;
  const step = 0.2,
    id = (x, z) => x + z * 128;
  const x = Math.round(cat.position.x / step),
    z = Math.round(cat.position.z / step);
  const queue = [{ x, z }],
    seen = new Set([id(x, z)]);
  let nearest = null,
    best = Infinity;
  for (let i = 0; i < queue.length; i++) {
    const p = queue[i],
      dist = hypot(p.x * step - pos.x, p.z * step - pos.z);
    if (dist < best) {
      nearest = p;
      best = dist;
    }
    if (best < 0.148) break;
    for (const [dx, dz] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [1, 1],
      [-1, -1],
      [1, -1],
      [-1, 1],
    ]) {
      const a = p.x + dx,
        b = p.z + dz,
        k = id(a, b);
      if (seen.has(k)) continue;
      seen.add(k);
      if (free(a * step, b * step)) queue.push({ x: a, z: b, prev: p });
    }
  }
  path = [];
  for (let p = nearest; p?.prev; p = p.prev)
    path.unshift(V(p.x * step, 0, p.z * step));
  rest = 0;
}
function love() {
  stopChase();
  path = [];
  cuddle = 1;
  focus = null;
  rest = 0;
  say("Rrrron…", 1100);
}
const heart = new T.Shape();
heart.moveTo(0, 0.08);
heart.bezierCurveTo(-0.21, 0.35, -0.35, 0.04, 0, -0.19);
heart.bezierCurveTo(0.35, 0.04, 0.21, 0.35, 0, 0.08);
const joy = mesh(
  new T.ShapeGeometry(heart),
  new T.MeshBasicMaterial({ color: "#fc5566" }),
);
let yaw = 0.19,
  tilt = 0.66,
  zoom = innerWidth < 620 ? 7.2 : 10.4,
  center = V(0, 0.5, 0);
function resize() {
  renderer.setPixelRatio(
    Math.min(
      devicePixelRatio,
      1.65,
      Math.sqrt(2350000 / (innerWidth * innerHeight)),
    ),
  );
  renderer.setSize(innerWidth, innerHeight);
}
resize();
addEventListener("resize", resize);
const pointers = new Map(),
  caster = new T.Raycaster();
function pick(x, y) {
  caster.setFromCamera(
    new T.Vector2((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2),
    camera,
  );
  if(island.place>=0)return island.hit(caster);
  if (
    selected < 0 &&
    coin.visible &&
    caster.ray.distanceToPoint(coin.position) < 0.6
  )
    return go(coin.position);
  if (
    selected < 0 &&
    caster.ray.distanceToPoint(cat.position.clone().add(V(0, 0.65, 0))) < 0.49
  )
    return love();
  if (selected < 0) {
    const spool = spindles.find((s) => caster.ray.distanceToPoint(s.p) < 0.296);
    if (spool) return release(spool);
  }
  if (selected === 3) {
    const found = caster.intersectObjects(ornaments, true)[0];
    if (found) return ornament(found.object.parent.position);
  }
  if(selected<0 && island.hit(caster)) return;
  const hit = caster.intersectObjects(floor, false)[0];
  if (!hit) return;
  if (selected >= 0) return ornament(hit.point);
  if (hit.object.material === ribbon) waveAt(hit.point);
  else stir(hit.point);
  go(hit.point);
}
let moved = false;
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, [e.clientX, e.clientY]);
  moved = pointers.size > 1;
};
canvas.onpointermove = (e) => {
  const a = pointers.get(e.pointerId);
  if (!a) return;
  const dx = e.clientX - a[0],
    dy = e.clientY - a[1];
  if (!moved && hypot(dx, dy) < 6) return;
  moved = true;
  if (pointers.size === 2) {
    const b = [...pointers.values()].find((x) => x !== a);
    zoom = T.MathUtils.clamp(
      (zoom * hypot(a[0] - b[0], a[1] - b[1])) /
        Math.max(1, hypot(e.clientX - b[0], e.clientY - b[1])),
      3.6,
      23,
    );
  } else {
    yaw -= dx * 0.009;
    tilt = T.MathUtils.clamp(tilt + dy * 0.005, 0.38, 1.26);
  }
  pointers.set(e.pointerId, [e.clientX, e.clientY]);
};
canvas.onpointerup = (e) => {
  pointers.delete(e.pointerId);
  if (!moved) pick(e.clientX, e.clientY);
};
canvas.onpointercancel = (e) => pointers.delete(e.pointerId);
canvas.onwheel = (e) => {
  e.preventDefault();
  zoom = T.MathUtils.clamp(zoom * Math.exp(e.deltaY * 0.001), 3.6, 23);
};
function day() {
  document.body.classList.toggle("night", night);
  $("#light span").textContent = night ? "☾" : "☀";
  sky.color.set(night ? "#9598fa" : "#fff9ea");
  sky.groundColor.set(night ? "#94628f" : "#ffcfbc");
  sun.color.set(night ? "#a2b3ff" : "#ffefd7");
  sun.intensity = night ? 1.04 : 2;
  sky.intensity = night ? 1.06 : 1.8;
  lamps.visible = fairy.visible = night;
  porch.intensity = night ? 2.12 : 0;
  tokenMat.emissive.set(night ? 0xa31c24 : 0x240000);
  wool.emissive.set(night ? 0x281813 : 0x000000);
  plush.emissive.set(night ? 0x695046 : 0x000000);
  period = 0;
  save();
}
$("#light").onclick = () => {
  night = !night;
  day();
};
$("#hint").onclick = () => {
  if (score < count) go(coin.position);
  else say("Les 18 pièces sont cousues !");
};
$("#pet").onclick = love;
$("#center").onclick = () => {
  focus = null;
  zoom = 5.1;
  tilt = 0.53;
  yaw = cat.rotation.y + 0.18;
};
$("#decorate").onclick = () => {
  const tray = $("#tray");
  tray.hidden = !tray.hidden;
  $("#decorate").setAttribute("aria-pressed", !tray.hidden);
  selected = -1;
  say("");
  if (!tray.hidden) tray.children[0].click();
};
Array.from($("#tray").children).forEach(
  (el, k) =>
    (el.onclick = () => {
      selected = k;
      for (const btn of $("#tray").children)
        btn.setAttribute("aria-pressed", btn === el);
    }),
);
day();
say(
  score
    ? "Touche une bobine pour jouer"
    : "Touche le bouton rouge pour le rejoindre",
  5200,
);
// A hanging felt mobile follows the edge of the sky when the view turns.
const mobile = group(),
  ochre = mat("#ffc846", { map: linen, bumpMap: linen, bumpScale: 0.011 }),
  ink = mat("#663b36"),
  moon = mat("#fff6c1"),
  rays = group(mobile);
const disc = piece(mobile, ball, ochre, 0, 0, 0, 0.49, 0.49, 0.18);
for (let i = 0; i < 12; i++) {
  const a = (i * PI) / 6;
  piece(
    rays,
    new T.ConeGeometry(0.122, 0.38, 5),
    ochre,
    0.59 * sin(a),
    0.59 * cos(a),
    0,
  ).rotation.z = -a;
}
for (let s of [-1, 1]) {
  piece(mobile, ball, ink, s * 0.163, 0.032, 0.17, 0.029, 0.041, 0.018);
  piece(
    mobile,
    ball,
    mat("#ed8a60"),
    s * 0.23,
    -0.048,
    0.153,
    0.045,
    0.02,
    0.01,
  );
}
const smile = new T.TorusGeometry(0.088, 0.012, 6, 16, PI);
piece(mobile, smile, ink, 0, -0.045, 0.187).rotation.z = PI;
piece(mobile, rod, thread, 0, 2.4, 0, 0.009, 3.8, 0.009);
mobile.traverse((o) => (o.castShadow = false));
const pin = $("#pin");
pin.onclick = () => go(coin.position);
const projected = V();
function compass() {
  projected.copy(coin.position).project(camera);
  const x = (projected.x * innerWidth) / 2,
    y = (-projected.y * innerHeight) / 2;
  const factor = Math.max(
    abs(x) / Math.max(1, innerWidth / 2 - 38),
    abs(y) / Math.max(1, innerHeight / 2 - 121),
  );
  const show = coin.visible && factor > 1.08 && selected < 0;
  pin.style.display = show ? "flex" : "none";
  if (!show) return;
  pin.style.left = innerWidth / 2 + x / factor + "px";
  pin.style.top = innerHeight / 2 + y / factor + "px";
  pin.style.setProperty("--dir", Math.atan2(y, x) + "rad");
}
const needle = piece(world, ball, glint, 0, 0, 0, 0.089);
needle.castShadow = false;
// Feet follow a stance/swing cycle in distance space. Heading anticipates the next corner.
let speed = 0,
  gait = 0,
  lean = 0,
  sniff = 0,
  elapsed = 0;
const clamp = T.MathUtils.clamp;
const tailVertices = tail.geometry.attributes.position,
  neutralTail = tailVertices.array.slice();
function advance(dt) {
  let turn = 0;
  if (path.length) {
    const front = path[Math.min(2, path.length - 1)];
    const a =
      Math.atan2(front.x - cat.position.x, front.z - cat.position.z) -
      cat.rotation.y;
    turn = Math.atan2(sin(a), cos(a));
    cat.rotation.y += turn * (1 - Math.exp(-dt * 12));
    const limit = path.length > 3 ? 2.54 : Math.max(0.66, path.length * 0.62);
    speed = Math.min(
      speed + dt * 6.4,
      limit * (0.25 + 0.75 * Math.max(0, cos(turn))),
    );
    let budget = speed * dt;
    while (budget > 0 && path.length) {
      const d = path[0].clone().sub(cat.position);
      d.y = 0;
      const distance = d.length(),
        l = Math.min(distance, budget);
      cat.position.addScaledVector(d.normalize(), l);
      budget -= l;
      stride += (l * TAU) / 1.055;
      if (distance <= l + 0.0001) path.shift();
    }
  } else speed = Math.max(0, speed - dt * 9);
  gait += (Math.min(1, speed / 1.6) - gait) * (1 - Math.exp(-dt * 19));
  lean += (clamp(turn, -1, 1) - lean) * (1 - Math.exp(-dt * 7));
}
function pose(dt) {
  elapsed += dt;
  const t = elapsed,
    x = cat.position.x,
    z = cat.position.z,
    s = sin(cat.rotation.y),
    c = cos(cat.rotation.y);
  const pet = sin(cuddle * PI),
    bury = sin(PI * sniff) * (1 - gait);
  rest = path.length ? 0 : rest + dt;
  const breath = sin(t * 3.1) * (1 - gait),
    bob = 0.035 * gait * -cos(2 * stride) + 0.009 * breath;
  const pitch = clamp(
    (height(x + 0.24 * s, z + 0.24 * c) - height(x - 0.24 * s, z - 0.24 * c)) /
      0.48,
    -0.42,
    0.42,
  );
  cat.rotation.order = "YXZ";
  cat.rotation.x = -0.58 * pitch;
  const compression = 0.043 + 0.014 * gait * cos(2 * stride) + 0.022 * pet;
  pressure.value.set(
    x,
    abs(x) < 0.51 && abs(z - 1.48) < 1 ? 0 : compression,
    z,
  );
  cat.position.y -= pressure.value.y;
  body.position.y = bob - 0.054 * pet;
  body.rotation.y = 0.076 * gait * sin(stride);
  body.rotation.z = -lean * 0.145 + 0.038 * gait * sin(stride);
  body.scale.set(
    1 + 0.025 * pet,
    1 + 0.019 * breath - 0.05 * pet,
    1 + 0.044 * gait,
  );
  face.position.y = 0.974 + bob * 0.57 - 0.093 * bury - 0.044 * pet;
  face.position.x = 0.033 * gait * sin(stride) + 0.036 * pet;
  face.rotation.set(
    -0.18 +
      0.072 * gait +
      0.059 * sin(t * 1.6) -
      0.09 * pet +
      0.51 * bury +
      0.14 * pitch,
    lean * 0.41 + (rest > 1 ? 0.21 * sin(t * 1.15) : 0),
    -0.084 * lean + 0.03 * sin(t * 2) + 0.32 * pet,
  );
  const blink = Math.max(
    0,
    1 - abs((t % 3.81) - 2.4) * 9,
    1 - abs((t % 8.7) - 3.36) * 11,
    pet * 1.3,
  );
  eyes.forEach((eye, i) => {
    eye.scale.y = Math.max(0.086, 1 - blink);
    ears[i].rotation.z =
      (i ? 1 : -1) *
      (0.23 * pet +
        0.046 * gait * cos(stride) +
        0.36 * Math.exp(-((sin(0.91 * t + 2 * i) * 9) ** 2)));
  });
  for (let j = 0; j < tailVertices.count; j++) {
    const h = neutralTail[j * 3 + 1] / 0.86;
    tailVertices.setX(
      j,
      neutralTail[j * 3] + h * h * (0.24 * sin(t * 3 - h * 2) + 0.19 * lean),
    );
  }
  tailVertices.needsUpdate = true;
  tail.rotation.z = 0.27 * sin(t * 2.35) - 0.24 * lean;
  tail.rotation.x = -0.38 * gait + 0.07 * breath;
  tail.position.y = 0.47 + bob;
  paws.forEach((o, i) => {
    const phase = (stride / TAU + [0, 0.5, 0.56, 0.06][i]) % 1,
      swing = phase > 0.52;
    const lift = swing ? sin(((phase - 0.52) * PI) / 0.48) : 0;
    const reach = swing
      ? -0.181 * cos(((phase - 0.52) * PI) / 0.48)
      : 0.181 - (0.362 * phase) / 0.52;
    const dz = (i < 2 ? 0.195 : -0.31) + reach * gait;
    const dx = o.position.x;
    const floorDelta =
      height(x + c * dx + s * dz, z - s * dx + c * dz) -
      height(x, z) -
      0.58 * dz * pitch;
    const pawLift = sniff > 0 && i === 1 ? 0.108 * sin(PI * sniff) : 0;
    o.position.set(
      dx,
      0.36 + clamp(floorDelta, -0.14, 0.16) + 0.132 * lift * gait + pawLift,
      dz + pawLift * 0.65,
    );
    o.rotation.x = -0.27 * gait * sin(phase * TAU + 0.6);
  });
  for (const o of fluff) o.visible = zoom < 14;
}
const springMatrix = new T.Matrix4(),
  hinge = new T.Matrix4(),
  probe = V();
let bloom = null;
const sparks = Array.from({ length: 14 }, () => {
  const p = piece(world, ball, glint, 0, 0, 0, 0.03);
  p.visible = false;
  p.castShadow = false;
  return p;
});
function stir(point) {
  let nearest = null,
    best = 0.55;
  for (const f of springs) {
    probe.setFromMatrixPosition(f.base);
    if (!f.tree) probe.y += 0.36;
    const d = caster.ray.distanceToPoint(probe);
    if (d < best && d < (f.tree ? 0.5 : 0.23) && probe.distanceTo(point) < 3) {
      nearest = f;
      best = d;
    }
  }
  if (!nearest) return;
  const f = nearest;
  f.speed = f.tree ? 2 : 6;
  bloom = {
    pos: V(f.x, f.tree ? f.base.elements[13] : f.y + 0.42, f.z),
    age: 0,
  };
  sniff = 1;
}
// A bobbin releases a toy on the same bank. Test the arc against the walking grid.
const yarn = group(),
  spindles = [];
piece(yarn, ball, mat("#ce4763"), 0, 0, 0, 0.181);
const twine = new T.TorusGeometry(0.181, 0.009, 5, 28);
for (let i = 0; i < 19; i++) {
  const o = piece(yarn, twine, i % 2 ? thread : tokenMat, 0, 0, 0);
  o.rotation.set(0.56 * Math.floor(i / 6), i * 0.19, i * 0.7);
}
yarn.visible = false;
yarn.traverse((o) => (o.castShadow = false));
const bobbins = batches.get(model.bobine);
for (let i = 0; i < bobbins.count; i++) {
  const matrix = new T.Matrix4();
  bobbins.getMatrixAt(i, matrix);
  const p = V().setFromMatrixPosition(matrix);
  p.y += 0.32;
  spindles.push({ p, matrix });
}
let chase = null;
function release(spool) {
  if (stitch) return;
  const origin = spool.p,
    theta = Math.atan2(origin.x - cat.position.x, origin.z - cat.position.z);
  for (let i = 0; i < 14; i++) {
    const angle = theta + Math.ceil(i / 2) * (i % 2 ? -0.48 : 0.48);
    const target = origin
      .clone()
      .add(V(1.34 * sin(angle), 0, 1.34 * cos(angle)));
    if (
      ![0.25, 0.5, 0.75, 1].every((t) => {
        const { x, z } = origin.clone().lerp(target, t);
        return (
          free(x, z) &&
          Math.abs(z - stream(x)) > 0.64 &&
          hypot(x - coin.position.x, z - coin.position.z) > 0.53
        );
      })
    )
      continue;
    go(target);
    chase = { spool, target, age: 0 };
    yarn.visible = true;
    yarn.position.copy(origin);
    say("Attrape la pelote !", 1300);
    return;
  }
}
function stopChase() {
  if (!chase) return;
  const { spool } = chase;
  bobbins.setMatrixAt(spindles.indexOf(spool), spool.matrix);
  bobbins.instanceMatrix.needsUpdate = true;
  chase = null;
  yarn.visible = false;
}
function roll(dt) {
  if (!chase) return;
  chase.age += dt;
  const { spool, target, age } = chase,
    u = Math.min(1, age / 0.85),
    d = 1 - (1 - u) ** 2;
  yarn.position.copy(spool.p).lerp(target, d);
  const { x, z } = yarn.position;
  yarn.position.y =
    height(x, z) +
    0.19 +
    0.23 * (1 - u) +
    0.28 * abs(sin(u * PI * 2)) * (1 - u);
  yarn.rotation.set(6.7 * d, 0, 3.8 * d);
  yarn.scale.setScalar(Math.min(1, age * 7));
  bobbins.setMatrixAt(
    spindles.indexOf(spool),
    springMatrix.copy(spool.matrix).multiply(hinge.makeRotationY(TAU * d)),
  );
  bobbins.instanceMatrix.needsUpdate = true;
  if (age > 0.62 && hypot(cat.position.x - x, cat.position.z - z) < 0.48) {
    love();
    sniff = 0.92;
    say("Bien joué, Miso !", 1350);
  } else if (age > 10) stopChase();
}

function garden(dt) {
  roll(dt);
  sniff = Math.max(0, sniff - dt * 0.86);
  for (const f of springs) {
    const dx = f.x - cat.position.x,
      dz = f.z - cat.position.z;
    const near = dx * dx + dz * dz < (f.tree ? 0.67 : 0.31);
    if (near && !f.near) f.speed = (dx > 0 ? -1 : 1) * (f.tree ? 1.7 : 5);
    f.near = near;
    if (!f.angle && !f.speed) continue;
    const steps = Math.ceil(dt / 0.016);
    for (let i = 0; i < steps; i++) {
      f.speed -= ((f.angle * 94 + f.speed * 6) * dt) / steps;
      f.angle += (f.speed * dt) / steps;
    }
    if (abs(f.angle) + abs(f.speed) < 0.009) f.speed = f.angle = 0;
    const batch = batches.get(f.g);
    springMatrix
      .makeTranslation(f.x, f.y, f.z)
      .multiply(hinge.makeRotationZ(f.angle))
      .multiply(hinge.makeTranslation(-f.x, -f.y, -f.z))
      .multiply(f.base);
    batch.setMatrixAt(f.i, springMatrix);
    batch.instanceMatrix.needsUpdate = true;
  }
  if (bloom) {
    bloom.age += dt;
    const a = bloom.age;
    sparks.forEach((o, i) => {
      o.visible = a < 1;
      const d = 0.65 * a * (1 + (i % 3) * 0.22);
      o.position
        .copy(bloom.pos)
        .add(
          V(
            d * cos(i * 2.4),
            a * (2 + (i % 4) * 0.18) - 2.45 * a * a,
            d * sin(i * 2.4),
          ),
        );
      o.scale.setScalar(0.047 * (1 - a));
    });
    if (a >= 1) bloom = null;
  }
}

const waterTick=lagoon(world,linen)
let savedView, travelFocus,lookAtSite;
const island=village({
  world,models:kit,wool,cat,face,home,ground,stream,go,wave:waveAt,renderer,
  view(dest,place){
    if (!$("#tray").hidden) $("#decorate").click();
    savedView ??= {yaw,tilt,zoom};
    yaw=.05;tilt=.84;zoom=place?5.8:8.1;
    lookAtSite=place?dest:null;
    const wide=innerWidth/innerHeight>=1.5 && innerHeight<=580;
    travelFocus=dest.clone().add(wide?V(1.43,0,0):V(0,0,1.52));
  },
  panorama(){
    const width=score?21.4:15.8
    zoom=width/Math.min(1.42,Math.max(1,innerWidth/innerHeight))
    if(innerWidth<innerHeight)zoom=width*1.42
    tilt=1.07;yaw=.21;focus=V(0,0,0)
    say('Glisse pour tourner · Pince pour zoomer')
  },
  clear(){
    ({yaw,tilt,zoom}=savedView);savedView=travelFocus=focus=lookAtSite=null;
  }
});
const clock = new T.Clock();
document.addEventListener("visibilitychange", () => {
  renderer.setAnimationLoop(document.hidden ? null : frame);
  clock.start();
});
function frame() {
  const dt = Math.min(0.1, clock.getDelta()),
    t = clock.elapsedTime;
  if (document.hidden) return;
  period += dt;
  wave.value.z += dt;
  if (period > (night ? 75 : 165)) {
    night = !night;
    day();
  }
  const catP = cat.position;
  advance(dt);
  if(lookAtSite&&!path.length){
    const ang=Math.atan2(lookAtSite.x-catP.x,lookAtSite.z-catP.z)-cat.rotation.y
    cat.rotation.y+=Math.atan2(sin(ang),cos(ang))*(1-Math.exp(-7*dt))
  }
  catP.y = height(catP.x, catP.z);
  contact(catP.x, catP.z);
  if (
    coin.visible &&
    hypot(coin.position.x - catP.x, coin.position.z - catP.z) < 0.43
  )
    gift();
  needle.visible = stitch > 0;
  if (stitch > 0) {
    stitch = Math.max(0, stitch - dt * 0.59);
    const o = cells[18 + score].node,
      u = Math.min(1, (1 - stitch) * 1.6);
    o.scale.setScalar(0.001 + 0.999 * (1 - (1 - u) ** 3) + 0.09 * sin(u * PI));
    o.position.y = -1.4 * (1 - u);
    const progress = Math.min(1, (1 - stitch) * 1.12),
      [dx, dz] = edge(6 * progress);
    const seam = cells[18 + score].seam.geometry;
    seam.setDrawRange(0, Math.ceil(60 * progress) * 120);
    const x = o.position.x + dx * 0.94,
      z = o.position.z + dz * 0.94;
    needle.position.set(x, ground(x, z) + 0.13 + 0.09 * abs(sin(t * 22)), z);
    if (!stitch) {
      focus = null;
      next();
      renderer.shadowMap.needsUpdate = true;
    }
  }
  cuddle = Math.max(0, cuddle - dt * 0.72);
  joy.visible = cuddle > 0;
  joy.position.copy(catP);
  joy.position.y += 1.75 - cuddle * 0.51;
  joy.quaternion.copy(camera.quaternion);
  joy.scale.setScalar(sin(cuddle * PI));
  garden(dt);
  pose(dt);
  for (let i = 0; i < clouds.length; i++) clouds[i].rotation.y = yaw;
  island.tick(t);
  waterTick(t,night);
  const dest = travelFocus || focus || catP;
  center.lerp(
    V(dest.x, dest.y + 0.35, dest.z),
    1 - Math.exp(-dt * (focus ? 3.9 : 4.7)),
  );
  const ratio = innerWidth / innerHeight,
    h = zoom / Math.min(1, ratio * 1.42);
  Object.assign(camera, {
    top: h / 2,
    bottom: -h / 2,
    left: (-h * ratio) / 2,
    right: (h * ratio) / 2,
  });
  camera.position
    .copy(center)
    .add(
      V(sin(yaw) * cos(tilt), sin(tilt), cos(yaw) * cos(tilt)).multiplyScalar(
        36,
      ),
    );
  camera.lookAt(center);
  camera.updateProjectionMatrix();
  coin.rotation.set(-0.42, yaw + 0.33 * sin(t * 2), 0.2 * t, "YXZ");
  if (coin.visible)
    coin.position.y =
      ground(coin.position.x, coin.position.z) + 0.54 + 0.082 * sin(t * 3);
  fairy.material.opacity = 0.8 + 0.15 * sin(t * 3);
  camera.updateMatrixWorld();
  const anchor = V(0.714, 0.59, -0.34).unproject(camera);
  mobile.position
    .copy(anchor)
    .addScaledVector(camera.getWorldDirection(V()), 1);

  mobile.quaternion.copy(camera.quaternion);
  mobile.rotateZ(0.09 * sin(t * 1.1));
  compass();
  mobile.visible = ratio > 1.1 && zoom > 8 && tilt < 0.96;
  rays.visible = !night;
  disc.material = night ? moon : ochre;
  renderer.render(world, camera);
}
renderer.setAnimationLoop(frame);
addEventListener('pageshow', e => { if (e.persisted) location.reload() })
