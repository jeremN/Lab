import { random } from "./fil.js";
const T = THREE;
// Scatter tapered hairs over the surface, sampling triangles by area rather than vertex density.
export function duvet(parent, count, length, seed, black=false) {
  const rng = random(seed),
    geo = parent.geometry,
    idx = geo.index.array;
  const { position, normal, color } = geo.attributes,
    areas = [];
  const a = new T.Vector3(),
    b = a.clone(),
    c = a.clone(),
    n = a.clone(),
    p = a.clone(),
    tone = a.clone(),
    side = a.clone();
  let sum = 0;
  for (let i = 0; i < idx.length; i += 3) {
    a.fromBufferAttribute(position, idx[i]);
    b.fromBufferAttribute(position, idx[i + 1]);
    c.fromBufferAttribute(position, idx[i + 2]);
    sum += b.sub(a).cross(c.sub(a)).length();
    areas.push(sum);
  }
  const coatNormals=[], comb=a.clone(),
    pts = [],
    colors = [];
  for (let i = 0; i < count; i++) {
    const choice = rng() * sum;
    let lo = 0,
      hi = areas.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (areas[mid] < choice) lo = mid + 1;
      else hi = mid;
    }
    const u = Math.sqrt(rng()),
      v = u * rng();
    p.setScalar(0);
    tone.setScalar(0);
    n.setScalar(0);
    [1 - u, u - v, v].forEach((w, k) => {
      const j = idx[lo * 3 + k];
      p.addScaledVector(a.fromBufferAttribute(position, j), w);
      n.addScaledVector(a.fromBufferAttribute(normal, j), w);
      tone.addScaledVector(a.fromBufferAttribute(color, j), w);
    });
    if (!black && tone.x < 0.26) continue;
    n.normalize();
    side
      .set(rng() - 0.5, rng() - 0.5, rng() - 0.5)
      .cross(n)
      .normalize();
    let l = length * (0.45 + rng() * 0.78);
    if(black){
      // A shared comb direction at each root makes adjacent fibres fall in locks.
      const wave=Math.sin(p.x*39+p.y*8+3*Math.sin(p.z*16))
      comb.set(.57*p.x+.17*wave,-.68,-.21+.095*wave)
      comb.addScaledVector(n,-comb.dot(n))
      l*=.82+.25*wave
      if(p.z>.294 && Math.abs(p.y)<.175){
        const socket=Math.hypot(Math.abs(p.x)-.176,p.y-.012)
        l*=Math.min(.33,Math.max(0,(socket-.105)*8))
      }
      for(let j=0;j<3;j++)coatNormals.push(n.x,n.y,n.z)
      side.crossVectors(n,comb).addScaledVector(a.set(rng()-.5,rng()-.5,rng()-.5),.39).normalize()
    }
    p.addScaledVector(n, -0.002);
    pts.push(
      ...a
        .copy(p)
        .addScaledVector(side, -length * 0.12)
        .toArray(),
      ...p.addScaledVector(side, length * 0.12).toArray(),
      ...p
        .addScaledVector(n, l).addScaledVector(comb,black?l*1.22:0)
        .addScaledVector(side, l * (rng() - 0.56))
        .toArray(),
    );
    tone.multiplyScalar(black ? .56 + .75*rng() : 0.68 + rng() * 0.26);
    colors.push(
      ...tone.toArray(),
      ...tone.toArray(),
      ...tone.multiplyScalar(black?1.67:1.065).toArray(),
    );
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  if(black)g.setAttribute("normal",new T.Float32BufferAttribute(coatNormals,3))
  else g.computeVertexNormals();
  const o = new T.Mesh(
    g,
    new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }),
  );
  if(black){
    o.material.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        float fuzz=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
        outgoingLight+=vec3(.017,.017,.024)*fuzz*(.68+.32*normal.y);
        #include <opaque_fragment>
      `)
    }
    o.receiveShadow=true
  }
  parent.add(o);
  return o;
}
// Real time local indentation, shared by every swatch and its stitches.
export const pressure = { value: new T.Vector3(100, 0, 100) };
export function padded(material) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.paw = pressure;
    shader.vertexShader =
      "varying float contactAO; uniform vec3 paw;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `
 #include <begin_vertex>
 vec2 delta=(modelMatrix*vec4(position,1.)).xz-paw.xz;
 contactAO=1.-.52*exp(-5.3*dot(delta,delta));
 transformed.y-=paw.y*max(0.,1.-dot(delta,delta)*2.65);
 `,
      );
    shader.fragmentShader =
      "varying float contactAO;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        "#include <color_fragment>\ndiffuseColor.rgb*=contactAO;",
      );
  };
}
