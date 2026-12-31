import { atelier, random, fabric } from "./fil.js";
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
const model = await atelier().catch((err) => {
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
const wool = mat("white", { vertexColors: true, roughness: 1, map: linen }),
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
function batch() {
  for (const [g, { arr, m }] of inst) {
    const o = new T.InstancedMesh(g, m, arr.length);
    arr.forEach(([a, c], i) => {
      o.setMatrixAt(i, a);
      o.setColorAt(i, c);
    });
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
  const y = ground(x, z),
    h = r * 0.42,
    c = flowerColors[Math.floor(s * 6)];
  segment(V(x, y - 0.054, z), V(x, y + h, z), r * 0.015, "#487038");
  for (let j = 0; j < 6; j++) {
    const a = (j * PI) / 3;
    stamp(
      ball,
      c,
      x + r * 0.117 * cos(a),
      y + h + r * 0.105 * sin(a),
      z - r * 0.056 * sin(a),
      0.092 * r,
      0.09 * r,
      0.059 * r,
    );
  }
  stamp(
    ball,
    s > 0.78 ? "#f6a234" : "#fff0a5",
    x,
    y + h + 0.021,
    z + 0.052 * r,
    0.094 * r,
    0.09 * r,
    0.054 * r,
  );
  for (let k of [-1, 1])
    stamp(
      ball,
      "#995544",
      x + k * 0.031 * r,
      y + h + 0.023,
      z + 0.102 * r,
      0.014 * r,
    );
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
  treeSites.push([x, z]);
  for (let i = 0; i < 6; i++) {
    const a = i * 2.4;
    lights.push(
      V(
        x + 0.537 * size * cos(a),
        h + 0.068 * size * (i - 2),
        z + 0.537 * size * sin(a),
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
    hypot(x, z + D) > 1.24 &&
    hypot(x, z) > 0.94 &&
    !buttons.some(([a, b]) => hypot(a - x, b - z) < 0.58)
  );
}
for (const [x, z, r] of [
  [-1.6, -2.9, 1.14],
  [1.69, -2.87, 0.99],
  [-2.91, -0.6, 1],
  [3.14, -0.94, 1.28],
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
    color: 0x3e1f1b,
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
    foot.setY(i, height(x + foot.getX(i), z + foot.getZ(i)) + 0.026);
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
    score === count ? "Le plaid est terminé !" : "Une nouvelle pièce cousue !",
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
  if (selected === 3) {
    const found = caster.intersectObjects(ornaments, true)[0];
    if (found) return ornament(found.object.parent.position);
  }
  const hit = caster.intersectObjects(floor, false)[0];
  if (!hit) return;
  if (selected >= 0) return ornament(hit.point);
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
  sun.intensity = night ? 0.78 : 2;
  sky.intensity = night ? 0.87 : 1.8;
  lamps.visible = fairy.visible = night;
  porch.intensity = night ? 2.45 : 0;
  tokenMat.emissive.set(night ? 0xa31c24 : 0x240000);
  wool.emissive.set(night ? 0x281813 : 0x000000);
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
say("Touche le bouton rouge pour le rejoindre", 5200);
// A hanging felt mobile follows the edge of the sky when the view turns.
const mobile = group(),
  ochre = mat("#ffc846", { map: linen }),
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
  if (period > (night ? 75 : 165)) {
    night = !night;
    day();
  }
  let walk = path.length > 0,
    catP = cat.position;
  if (walk) {
    const d = path[0].clone().sub(catP);
    d.y = 0;
    const dist = d.length(),
      a = Math.atan2(d.x, d.z) - cat.rotation.y;
    cat.rotation.y += Math.atan2(sin(a), cos(a)) * Math.min(1, dt * 13);
    const l = Math.min(dt * 2.35, dist);
    catP.addScaledVector(d.normalize(), l);
    stride += l * 5.7;
    if (dist <= l + 0.001) path.shift();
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
  const bob = walk ? 0.036 * abs(sin(stride)) : 0.009 * sin(t * 3);
  face.position.y = 0.975 + bob + 0.045 * sin(cuddle * PI);
  face.rotation.z = 0.049 * sin(t * 2) + 0.32 * sin(cuddle * PI);
  rest = walk ? 0 : rest + dt;
  face.rotation.y = rest > 1 ? 0.21 * sin(t * 1.15) : 0;
  face.rotation.x = walk ? -0.06 : -0.14 + 0.047 * sin(t * 1.6);
  body.position.y = bob;
  tail.rotation.z = 0.38 * sin(t * 2.8);
  paws.forEach((o, i) => {
    const a = stride + [0, 3, 3, 0][i];
    o.rotation.x = walk ? 0.47 * sin(a) : 0;
    o.position.y = 0.373 + (walk ? 0.087 * Math.max(0, cos(a)) : 0);
  });
  for (let i = 0; i < clouds.length; i++) clouds[i].rotation.y = yaw;
  const dest = focus || catP;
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
