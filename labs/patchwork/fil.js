const T = THREE;
export async function atelier(url="atelier.bin?v=11") {
  const bytes = new DataView(
    await (await fetch(url)).arrayBuffer(),
  );
  const models = {};
  for (let o = 0; o < bytes.byteLength; ) {
    const name = new TextDecoder()
      .decode(new Uint8Array(bytes.buffer, o, 12))
      .replaceAll("\0", "");
    const n = bytes.getUint32(o + 12, true),
      size = bytes.getUint32(o + 16, true);
    o += 20;
    const p = [],
      v = [],
      c = [],
      col = new T.Color();
    for (let i = 0; i < n; i++, o += 12) {
      for (let j = 0; j < 3; j++) {
        p.push(bytes.getInt16(o + 2 * j, true) / 1e4);
        v.push(bytes.getInt8(o + 6 + j) / 127);
      }
      c.push(
        ...col
          .setRGB(...[9, 10, 11].map((k) => bytes.getUint8(o + k) / 255))
          .convertSRGBToLinear()
          .toArray(),
      );
    }
    const g = new T.BufferGeometry();
    for (const [a, d] of [
      ["position", p],
      ["normal", v],
      ["color", c],
    ])
      g.setAttribute(a, new T.Float32BufferAttribute(d, 3));
    g.setIndex(
      new T.BufferAttribute(new Uint16Array(bytes.buffer, o, size), 1),
    );
    // No texture coordinates in the compact Blender stream. Bias the weave off axis.
    const uv = [];
    for (let i = 0; i < n; i++)
      uv.push(
        (p[3 * i] + p[3 * i + 2] * 0.54) * 1.78,
        (p[3 * i + 1] + p[3 * i + 2] * 0.39) * 1.78,
      );
    g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    models[name] = g;
    o += size * 2;
  }
  return models;
}
export function random(seed) {
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
export function fabric(style, tint) {
  const canvas = document.createElement("canvas"),
    s = (canvas.width = canvas.height = 512),
    c = canvas.getContext("2d");
  const r = random(426);
  c.fillStyle = "#eee7de";
  c.fillRect(0, 0, s, s);
  c.fillStyle = [1, 2, 5].includes(style) ? tint : "#ffffff";
  c.fillRect(0, 0, s, s);
  if (style === 0) {
    c.fillStyle = "#b9ad9d85";
    for (let i = 0; i < s; i += 128) {
      c.fillRect(0, i, s, 64);
      c.fillRect(i, 0, 64, s);
    }
  } else if (style === 1 || style === 2) {
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        const x = 32 + i * 128,
          y = 32 + j * 128 + (i % 2) * 64;
        c.fillStyle = "#fffffaff";
        for (let k = 0; k < 5; k++) {
          const a = k * 1.257;
          c.beginPath();
          c.arc(
            x + Math.cos(a) * 10,
            y + Math.sin(a) * 10,
            style === 1 ? 8 : 3,
            0,
            7,
          );
          c.fill();
        }
        c.fillStyle = style === 1 ? "#e79b49" : "#fff7dd";
        c.beginPath();
        c.arc(x, y, 7, 0, 7);
        c.fill();
      }
  } else if (style === 3) {
    c.fillStyle = "#ac927779";
    for (let j = 0; j < s; j += 64) c.fillRect(0, j, s, 22);
  } else if (style === 5) {
    c.strokeStyle = "#ffffffcc";
    c.lineWidth = 3;
    for (let j = 0; j < 12; j++) {
      c.beginPath();
      let x = 40 + r() * 374,
        y = 16 + r() * 460;
      c.moveTo(x, y);
      c.bezierCurveTo(x + 20, y + 19, x + 38, y - 17, x + 67, y);
      c.stroke();
    }
  }
  // Loose lint and alternating warp/weft shadows, with a larger pitch for distance.
  for (let i = 0; i < 3400; i++) {
    let x = r() * s,
      y = r() * s;
    c.strokeStyle = r() < 0.55 ? "#fff5ce39" : "#58312620";
    c.lineWidth = 0.5 + r();
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + 2, y + 2, x + 11 * r() - 5, y + r() * 10 - 4);
    c.stroke();
  }
  const pixels = c.getImageData(0, 0, s, s);
  for (let y = 0; y < s; y++)
    for (let x = 0; x < s; x++) {
      const k = (y * s + x) * 4,
        d =
          1 +
          r() * 0.19 -
          0.135 +
          0.092 * Math.sin(x * 0.785) * Math.sin(y * 0.785) +
          0.043 * Math.sin(x * 0.39 + y * 0.12) -
          0.075 * (x % 4 === 0 || y % 4 === 0);
      for (let j = 0; j < 3; j++) pixels.data[k + j] *= d;
    }
  c.putImageData(pixels, 0, 0);
  const map = new T.CanvasTexture(canvas);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
