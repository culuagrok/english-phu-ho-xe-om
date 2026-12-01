/* Bộ dựng chung cho cảnh 3D: vật liệu, texture vẽ bằng canvas, người, xe máy, cây, gộp mesh tĩnh.
   Không tải ảnh ngoài: mọi texture đều vẽ tại chỗ. */
import * as THREE from "./vendor/three.module.min.js";

/* ---------- Ngẫu nhiên có hạt giống: cảnh giống nhau mỗi lần mở ---------- */
let seed = 7;
export function rnd() {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
}
export function reseed(s) {
  seed = s;
}
export function pick(arr) {
  return arr[Math.floor(rnd() * arr.length)];
}

/* ---------- Vật liệu và hình khối dùng lại ---------- */
const matCache = new Map();
export function mat(color, o) {
  o = o || {};
  const key = [color, o.flat ? 1 : 0, o.shiny || 0, o.emissive || 0, o.ei || 1, o.side || 0, o.opacity || 1].join("|");
  if (!o.unique && matCache.has(key)) return matCache.get(key);
  const m = o.shiny
    ? new THREE.MeshPhongMaterial({ color, shininess: o.shiny, specular: 0x555555, flatShading: !!o.flat })
    : new THREE.MeshLambertMaterial({ color, flatShading: !!o.flat });
  if (o.emissive) {
    m.emissive = new THREE.Color(o.emissive);
    m.emissiveIntensity = o.ei || 1;
  }
  if (o.side) m.side = o.side;
  if (o.opacity && o.opacity < 1) {
    m.transparent = true;
    m.opacity = o.opacity;
    m.depthWrite = false;
  }
  if (!o.unique) matCache.set(key, m);
  return m;
}

export function texMat(texture, o) {
  o = o || {};
  const m = new THREE.MeshLambertMaterial({ map: texture, color: o.color || 0xffffff });
  if (o.alphaTest) {
    m.alphaTest = o.alphaTest;
    m.side = THREE.DoubleSide;
  }
  if (o.transparent) {
    m.transparent = true;
    m.depthWrite = false;
    m.side = THREE.DoubleSide;
  }
  if (o.emissive) {
    m.emissive = new THREE.Color(o.emissive);
    m.emissiveMap = texture;
    m.emissiveIntensity = o.ei || 0.35;
  }
  return m;
}

const geoCache = new Map();
function cached(key, make) {
  let g = geoCache.get(key);
  if (!g) {
    g = make();
    geoCache.set(key, g);
  }
  return g;
}
export const G = {
  box: (w, h, d) => cached("b" + w + "," + h + "," + d, () => new THREE.BoxGeometry(w, h, d)),
  cyl: (rt, rb, h, s) => cached("c" + rt + "," + rb + "," + h + "," + (s || 12), () => new THREE.CylinderGeometry(rt, rb, h, s || 12)),
  sph: (r, ws, hs) => cached("s" + r + "," + (ws || 14) + "," + (hs || 10), () => new THREE.SphereGeometry(r, ws || 14, hs || 10)),
  cap: (r, l, rs) => cached("k" + r + "," + l + "," + (rs || 10), () => new THREE.CapsuleGeometry(r, l, 4, rs || 10)),
  cone: (r, h, s) => cached("n" + r + "," + h + "," + (s || 12), () => new THREE.ConeGeometry(r, h, s || 12)),
  plane: (w, h) => cached("p" + w + "," + h, () => new THREE.PlaneGeometry(w, h)),
  ico: (r, d) => cached("i" + r + "," + (d || 0), () => new THREE.IcosahedronGeometry(r, d || 0)),
  torus: (r, t, rs, ts) => cached("t" + r + "," + t + "," + rs + "," + ts, () => new THREE.TorusGeometry(r, t, rs || 8, ts || 16)),
  dome: (r, frac) => cached("d" + r + "," + frac, () => new THREE.SphereGeometry(r, 16, 10, 0, Math.PI * 2, 0, Math.PI * frac))
};

export function mesh(geo, material, o) {
  const m = new THREE.Mesh(geo, material);
  if (o) {
    if (o.p) m.position.set(o.p[0], o.p[1], o.p[2]);
    if (o.r) m.rotation.set(o.r[0], o.r[1], o.r[2]);
    if (o.s) {
      if (typeof o.s === "number") m.scale.setScalar(o.s);
      else m.scale.set(o.s[0], o.s[1], o.s[2]);
    }
    if (o.cast) m.castShadow = true;
    if (o.recv) m.receiveShadow = true;
  }
  return m;
}

export function addTo(parent, geo, material, o) {
  const m = mesh(geo, material, o);
  parent.add(m);
  return m;
}

/* ---------- Texture canvas ---------- */
function makeCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")];
}

export function toTex(c, rx, ry) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (rx || ry) {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx || 1, ry || 1);
  }
  return t;
}

function shade(hex, amt) {
  const c = new THREE.Color(hex);
  c.offsetHSL(0, 0, amt);
  return "#" + c.getHexString();
}

export function noiseCanvas(base, spots, size, count, maxR) {
  const [c, x] = makeCanvas(size, size);
  x.fillStyle = base;
  x.fillRect(0, 0, size, size);
  for (let i = 0; i < count; i++) {
    x.globalAlpha = 0.25 + rnd() * 0.5;
    x.fillStyle = spots[i % spots.length];
    const r = 1 + rnd() * (maxR || 3);
    x.beginPath();
    x.arc(rnd() * size, rnd() * size, r, 0, Math.PI * 2);
    x.fill();
  }
  x.globalAlpha = 1;
  return c;
}

export function noiseTex(base, spots, rx, ry, count, maxR) {
  return toTex(noiseCanvas(base, spots, 256, count || 900, maxR), rx, ry);
}

export function brickTex(rx, ry) {
  const [c, x] = makeCanvas(256, 256);
  x.fillStyle = "#d6cbbb";
  x.fillRect(0, 0, 256, 256);
  const rows = 8;
  const bh = 256 / rows;
  for (let r = 0; r < rows; r++) {
    const off = r % 2 ? 32 : 0;
    for (let b = -1; b < 5; b++) {
      const bx = b * 64 + off;
      const tone = 0.42 + rnd() * 0.14;
      x.fillStyle = "hsl(" + (12 + rnd() * 10) + ",58%," + Math.round(tone * 100) + "%)";
      x.fillRect(bx + 3, r * bh + 3, 58, bh - 6);
      x.fillStyle = "rgba(0,0,0,0.08)";
      x.fillRect(bx + 3, r * bh + bh - 9, 58, 6);
    }
  }
  return toTex(c, rx, ry);
}

export function tileTex(base, line, rx, ry) {
  const [c, x] = makeCanvas(128, 128);
  x.fillStyle = base;
  x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 4; i++) {
    x.fillStyle = shade(base, (rnd() - 0.5) * 0.06);
    x.fillRect((i % 2) * 64 + 2, Math.floor(i / 2) * 64 + 2, 60, 60);
  }
  x.strokeStyle = line;
  x.lineWidth = 3;
  x.strokeRect(0, 0, 128, 128);
  x.beginPath();
  x.moveTo(64, 0);
  x.lineTo(64, 128);
  x.moveTo(0, 64);
  x.lineTo(128, 64);
  x.stroke();
  return toTex(c, rx, ry);
}

export function stripeTex(a, b, n, vertical) {
  const [c, x] = makeCanvas(128, 128);
  const step = 128 / n;
  for (let i = 0; i < n; i++) {
    x.fillStyle = i % 2 ? b : a;
    if (vertical) x.fillRect(i * step, 0, step, 128);
    else x.fillRect(0, i * step, 128, step);
  }
  return toTex(c);
}

export function corrugatedTex(color, rx) {
  const [c, x] = makeCanvas(64, 64);
  for (let i = 0; i < 64; i++) {
    const l = 0.5 + 0.5 * Math.sin((i / 64) * Math.PI * 8);
    x.fillStyle = shade(color, (l - 0.5) * 0.16);
    x.fillRect(i, 0, 1, 64);
  }
  return toTex(c, rx || 1, 1);
}

export function latticeTex() {
  const [c, x] = makeCanvas(64, 64);
  x.clearRect(0, 0, 64, 64);
  x.strokeStyle = "#e2a50a";
  x.lineWidth = 7;
  x.strokeRect(3, 3, 58, 58);
  x.lineWidth = 4;
  x.beginPath();
  x.moveTo(0, 0);
  x.lineTo(64, 64);
  x.stroke();
  return c;
}

export function labelCanvas(text, bg, fg, w, h, font, border) {
  const [c, x] = makeCanvas(w || 256, h || 96);
  x.fillStyle = bg || "#fffdf8";
  x.fillRect(0, 0, c.width, c.height);
  if (border !== false) {
    x.strokeStyle = typeof border === "string" ? border : "#1a1612";
    x.lineWidth = 8;
    x.strokeRect(4, 4, c.width - 8, c.height - 8);
  }
  x.fillStyle = fg || "#1a1612";
  x.font = "800 " + (font || 42) + "px system-ui, 'Segoe UI', Roboto, Arial, sans-serif";
  x.textAlign = "center";
  x.textBaseline = "middle";
  const lines = String(text).split("\n");
  let fs = font || 42;
  const widest = () => Math.max.apply(null, lines.map((ln) => x.measureText(ln).width));
  while (fs > 12 && widest() > c.width - 28) {
    fs -= 2;
    x.font = "800 " + fs + "px system-ui, 'Segoe UI', Roboto, Arial, sans-serif";
  }
  const lh = fs * 1.1;
  lines.forEach((ln, i) => x.fillText(ln, c.width / 2, c.height / 2 + (i - (lines.length - 1) / 2) * lh + 2));
  return c;
}

export function labelTex(text, bg, fg, w, h, font, border) {
  return toTex(labelCanvas(text, bg, fg, w, h, font, border));
}

export function qrTex() {
  const [c, x] = makeCanvas(160, 160);
  x.fillStyle = "#fff";
  x.fillRect(0, 0, 160, 160);
  x.fillStyle = "#111";
  const cell = 160 / 25;
  const finder = (cx, cy) => {
    x.fillStyle = "#111";
    x.fillRect(cx * cell, cy * cell, 7 * cell, 7 * cell);
    x.fillStyle = "#fff";
    x.fillRect((cx + 1) * cell, (cy + 1) * cell, 5 * cell, 5 * cell);
    x.fillStyle = "#111";
    x.fillRect((cx + 2) * cell, (cy + 2) * cell, 3 * cell, 3 * cell);
  };
  for (let i = 0; i < 25; i++) {
    for (let j = 0; j < 25; j++) {
      if ((i < 8 && j < 8) || (i > 16 && j < 8) || (i < 8 && j > 16)) continue;
      if (rnd() < 0.46) x.fillRect(i * cell, j * cell, cell + 0.5, cell + 0.5);
    }
  }
  finder(0, 0);
  finder(18, 0);
  finder(0, 18);
  return toTex(c);
}

export function skyTex(top, bottom) {
  const [c, x] = makeCanvas(4, 256);
  const g = x.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, top);
  g.addColorStop(0.62, bottom);
  g.addColorStop(1, bottom);
  x.fillStyle = g;
  x.fillRect(0, 0, 4, 256);
  return toTex(c);
}

/* Mặt tiền nhà ống: cửa sổ có chấn song, tầng trệt mở cửa cuốn. */
const facadeCache = new Map();
export function facadeTex(wall, floors, shutter) {
  const key = wall + floors + shutter;
  if (facadeCache.has(key)) return facadeCache.get(key);
  const W = 128;
  const H = 96 * floors;
  const [c, x] = makeCanvas(W, H);
  x.fillStyle = wall;
  x.fillRect(0, 0, W, H);
  for (let f = 0; f < floors; f++) {
    const y0 = f * 96;
    x.fillStyle = "rgba(0,0,0,0.12)";
    x.fillRect(0, y0 + 92, W, 4);
    if (f === floors - 1) {
      // tầng trệt: cửa hàng
      x.fillStyle = "#2b2520";
      x.fillRect(10, y0 + 30, W - 20, 66);
      x.fillStyle = "#cbd5e1";
      for (let i = 0; i < 6; i++) x.fillRect(10, y0 + 30 + i * 5, W - 20, 3);
      x.fillStyle = "#8a6a4a";
      x.fillRect(18, y0 + 70, 36, 26);
      x.fillStyle = "#d4b483";
      x.fillRect(78, y0 + 62, 30, 34);
    } else {
      [18, 72].forEach((wx) => {
        x.fillStyle = "#1e293b";
        x.fillRect(wx, y0 + 18, 38, 52);
        x.fillStyle = "#7dd3fc";
        x.globalAlpha = 0.55;
        x.fillRect(wx + 3, y0 + 21, 32, 46);
        x.globalAlpha = 1;
        x.fillStyle = shutter;
        x.fillRect(wx - 7, y0 + 16, 7, 56);
        x.fillRect(wx + 38, y0 + 16, 7, 56);
        x.strokeStyle = "#334155";
        x.lineWidth = 2;
        for (let b = 1; b < 5; b++) {
          x.beginPath();
          x.moveTo(wx + b * 7.6, y0 + 21);
          x.lineTo(wx + b * 7.6, y0 + 67);
          x.stroke();
        }
      });
    }
  }
  const t = toTex(c);
  facadeCache.set(key, t);
  return t;
}

/* ---------- Gộp mesh tĩnh: giảm draw call cho máy yếu ---------- */
export function bake(group) {
  group.updateMatrixWorld(true);
  const buckets = new Map();
  const keep = [];
  group.traverse((o) => {
    if (o === group) return;
    if (!o.isMesh) {
      if (o.isLine || o.isLineSegments || o.isPoints) keep.push(o);
      return;
    }
    if (Array.isArray(o.material) || o.userData.noBake) {
      keep.push(o);
      return;
    }
    const key = o.material.uuid + (o.castShadow ? "c" : "") + (o.receiveShadow ? "r" : "");
    let b = buckets.get(key);
    if (!b) {
      b = { mat: o.material, cast: o.castShadow, recv: o.receiveShadow, list: [] };
      buckets.set(key, b);
    }
    b.list.push(o);
  });
  const out = new THREE.Group();
  const v = new THREE.Vector3();
  const nm = new THREE.Matrix3();
  buckets.forEach((b) => {
    let count = 0;
    const geos = b.list.map((m) => {
      const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry;
      count += g.attributes.position.count;
      return g;
    });
    const pos = new Float32Array(count * 3);
    const nor = new Float32Array(count * 3);
    const uv = new Float32Array(count * 2);
    let off = 0;
    b.list.forEach((m, i) => {
      const g = geos[i];
      const p = g.attributes.position;
      const n = g.attributes.normal;
      const u = g.attributes.uv;
      nm.getNormalMatrix(m.matrixWorld);
      for (let k = 0; k < p.count; k++) {
        v.fromBufferAttribute(p, k).applyMatrix4(m.matrixWorld);
        pos[(off + k) * 3] = v.x;
        pos[(off + k) * 3 + 1] = v.y;
        pos[(off + k) * 3 + 2] = v.z;
        if (n) {
          v.fromBufferAttribute(n, k).applyMatrix3(nm).normalize();
          nor[(off + k) * 3] = v.x;
          nor[(off + k) * 3 + 1] = v.y;
          nor[(off + k) * 3 + 2] = v.z;
        }
        if (u) {
          uv[(off + k) * 2] = u.getX(k);
          uv[(off + k) * 2 + 1] = u.getY(k);
        }
      }
      off += p.count;
      if (g !== m.geometry) g.dispose();
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
    geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    geo.computeBoundingSphere();
    const mm = new THREE.Mesh(geo, b.mat);
    mm.castShadow = b.cast;
    mm.receiveShadow = b.recv;
    out.add(mm);
  });
  keep.forEach((o) => out.attach(o));
  return out;
}

/* ---------- Mũ ---------- */
export function makeHardHat(color) {
  const g = new THREE.Group();
  const m = mat(color, { shiny: 60 });
  addTo(g, G.dome(0.25, 0.5), m, { cast: true });
  addTo(g, G.cyl(0.3, 0.3, 0.03, 18), m, { p: [0, 0.01, 0.04], s: [1, 1, 1.08] });
  addTo(g, G.box(0.06, 0.06, 0.46), m, { p: [0, 0.22, 0] });
  return g;
}

export function makeBikeHelmet(color) {
  const g = new THREE.Group();
  const m = mat(color, { shiny: 70 });
  addTo(g, G.dome(0.25, 0.58), m, { cast: true, p: [0, -0.02, -0.01] });
  addTo(g, G.box(0.3, 0.04, 0.12), mat(0x1f2937), { p: [0, 0.06, 0.23], r: [0.3, 0, 0] });
  addTo(g, G.box(0.36, 0.02, 0.02), mat(0xffffff), { p: [0, 0.14, 0.2], r: [-0.5, 0, 0] });
  return g;
}

/* ---------- Người: có khớp vai, khuỷu, hông, gối; chớp mắt; miệng mở khi nói ---------- */
export const HIP = 0.84;
export function makePerson(o) {
  o = o || {};
  const root = new THREE.Group();
  const skin = mat(o.skin || 0xe6b48a);
  const shirt = mat(o.shirt || 0x2563eb);
  const pants = mat(o.pants || 0x334155);
  const shoe = mat(o.shoes || 0x2b2420);
  const hairM = mat(o.hair || 0x241a12);

  const hips = new THREE.Group();
  hips.position.y = HIP;
  root.add(hips);
  addTo(hips, G.cyl(0.2, 0.19, 0.2, 12), pants, { p: [0, 0.02, 0], s: [1, 1, 0.72], cast: true });

  const legs = [-1, 1].map((s) => {
    const thigh = new THREE.Group();
    thigh.position.set(0.105 * s, 0, 0);
    hips.add(thigh);
    addTo(thigh, G.cap(0.095, 0.26), pants, { p: [0, -0.2, 0], cast: true });
    const knee = new THREE.Group();
    knee.position.y = -0.42;
    thigh.add(knee);
    addTo(knee, G.cap(0.08, 0.26), o.shorts ? skin : pants, { p: [0, -0.19, 0], cast: true });
    addTo(knee, G.box(0.15, 0.1, 0.27), shoe, { p: [0, -0.37, 0.04], cast: true });
    return { thigh, knee };
  });

  const torso = new THREE.Group();
  hips.add(torso);
  addTo(torso, G.cyl(0.25, 0.21, 0.56, 14), shirt, { p: [0, 0.34, 0], s: [1, 1, 0.68], cast: true });
  addTo(torso, G.sph(0.25, 14, 8), shirt, { p: [0, 0.6, 0], s: [1, 0.36, 0.68] });
  if (o.vest) {
    const vm = mat(o.vest);
    addTo(torso, G.cyl(0.262, 0.222, 0.44, 14), vm, { p: [0, 0.36, 0], s: [1, 1, 0.72] });
    const sm = mat(0xf1f5f9, { emissive: 0x555555, ei: 0.4 });
    addTo(torso, G.cyl(0.266, 0.256, 0.045, 14), sm, { p: [0, 0.3, 0], s: [1, 1, 0.73] });
    addTo(torso, G.cyl(0.266, 0.256, 0.045, 14), sm, { p: [0, 0.44, 0], s: [1, 1, 0.73] });
  }
  if (o.backpack) {
    addTo(torso, G.box(0.36, 0.44, 0.18), mat(o.backpack), { p: [0, 0.38, -0.22], cast: true });
    addTo(torso, G.box(0.3, 0.16, 0.06), mat(o.backpack), { p: [0, 0.26, -0.33] });
  }
  if (o.collar) addTo(torso, G.cyl(0.11, 0.13, 0.06, 12), mat(o.collar), { p: [0, 0.64, 0.01] });

  const arms = [-1, 1].map((s) => {
    const sh = new THREE.Group();
    sh.position.set(0.3 * s, 0.56, 0);
    torso.add(sh);
    addTo(sh, G.cap(0.077, 0.2), shirt, { p: [0, -0.14, 0], cast: true });
    const el = new THREE.Group();
    el.position.y = -0.29;
    sh.add(el);
    addTo(el, G.cap(0.064, 0.18), o.longSleeve ? shirt : skin, { p: [0, -0.13, 0], cast: true });
    addTo(el, G.sph(0.07, 10, 8), skin, { p: [0, -0.29, 0] });
    const grip = new THREE.Group();
    grip.position.y = -0.31;
    el.add(grip);
    return { sh, el, grip, s };
  });

  addTo(torso, G.cyl(0.075, 0.085, 0.14, 10), skin, { p: [0, 0.68, 0] });
  const head = new THREE.Group();
  head.position.y = 0.9;
  torso.add(head);
  addTo(head, G.sph(0.2, 18, 14), skin, { s: [1, 1.1, 1.02], cast: true });
  addTo(head, G.sph(0.05, 8, 6), skin, { p: [-0.2, 0, 0], s: [0.5, 1, 0.8] });
  addTo(head, G.sph(0.05, 8, 6), skin, { p: [0.2, 0, 0], s: [0.5, 1, 0.8] });
  addTo(head, G.sph(0.032, 8, 6), skin, { p: [0, -0.03, 0.2] });
  const eyes = new THREE.Group();
  head.add(eyes);
  const white = mat(0xffffff);
  const black = mat(0x1a1612);
  [-1, 1].forEach((s) => {
    addTo(eyes, G.sph(0.038, 10, 8), white, { p: [0.075 * s, 0.035, 0.172], s: [1, 1.15, 0.5] });
    addTo(eyes, G.sph(0.022, 8, 6), black, { p: [0.075 * s, 0.032, 0.19] });
    addTo(head, G.box(0.08, 0.018, 0.02), o.glasses ? black : hairM, { p: [0.075 * s, 0.1, 0.188], r: [0, 0, -0.12 * s] });
  });
  if (o.glasses) {
    [-1, 1].forEach((s) => addTo(head, G.box(0.09, 0.06, 0.02), mat(0x111827, { shiny: 90 }), { p: [0.075 * s, 0.035, 0.205] }));
    addTo(head, G.box(0.06, 0.015, 0.02), black, { p: [0, 0.05, 0.205] });
  }
  const mouth = addTo(head, G.box(0.085, 0.022, 0.02), mat(0x7a2e2e), { p: [0, -0.1, 0.183] });
  if (o.beard) addTo(head, G.sph(0.17, 12, 8), hairM, { p: [0, -0.11, 0.06], s: [0.95, 0.45, 0.8] });

  const hatSlot = new THREE.Group();
  hatSlot.position.y = 0.1;
  head.add(hatSlot);
  const hair = new THREE.Group();
  head.add(hair);
  addTo(hair, G.dome(0.212, 0.5), hairM, { p: [0, 0.02, -0.01], r: [-0.35, 0, 0], s: [1, 1.05, 1] });
  if (o.longHair) addTo(hair, G.box(0.36, 0.34, 0.1), hairM, { p: [0, -0.08, -0.16] });
  let defaultHat = null;
  if (o.cap) {
    const cm = mat(o.cap);
    defaultHat = new THREE.Group();
    addTo(defaultHat, G.dome(0.225, 0.5), cm, { p: [0, -0.03, 0] });
    addTo(defaultHat, G.box(0.26, 0.025, 0.2), cm, { p: [0, -0.03, 0.22] });
    hatSlot.add(defaultHat);
  }
  let hat = null;
  if (o.hat === "hard") hat = makeHardHat(o.hatColor || 0xfacc15);
  if (o.hat === "bike") hat = makeBikeHelmet(o.hatColor || 0x16a34a);
  if (hat) {
    hatSlot.add(hat);
    hair.visible = false;
  }

  const rig = { root, hips, torso, head, arms, legs, mouth, eyes, hatSlot, hair, hat, defaultHat, offset: rnd() * 10, talkAmt: 0, holdLeft: false };
  root.userData.rig = rig;
  return rig;
}

export function setHat(rig, hatGroup) {
  rig.hatSlot.clear();
  const h = hatGroup || rig.defaultHat;
  if (h) rig.hatSlot.add(h);
  rig.hair.visible = !hatGroup;
  rig.hat = hatGroup;
}

function lr(obj, key, target, k) {
  obj[key] += (target - obj[key]) * k;
}

/* mode: idle | wave | talk | walk | sit | ride | hammer | cheer | point */
export function pose(rig, mode, t, dt, talking) {
  const k = Math.min(1, (dt || 0.016) * 10);
  const tt = t + rig.offset;
  const [L, R] = rig.arms;
  const [LL, RL] = rig.legs;
  let jump = 0;
  const target = {
    lsx: 0, lsz: -0.08, lex: 0,
    rsx: 0, rsz: 0.08, rex: 0, rez: 0,
    ltx: 0, lkx: 0, rtx: 0, rkx: 0,
    hx: Math.sin(tt * 1.1) * 0.04, hy: Math.sin(tt * 0.45) * 0.22, tx: 0
  };
  if (mode === "walk") {
    const ph = tt * 8;
    target.ltx = Math.sin(ph) * 0.6;
    target.rtx = -Math.sin(ph) * 0.6;
    target.lkx = Math.max(0, -Math.sin(ph)) * 0.9;
    target.rkx = Math.max(0, Math.sin(ph)) * 0.9;
    target.lsx = -Math.sin(ph) * 0.55;
    target.rsx = Math.sin(ph) * 0.55;
    target.lex = -0.3;
    target.rex = -0.3;
    target.hy = 0;
    jump = Math.abs(Math.cos(ph)) * 0.04;
  } else if (mode === "sit" || mode === "ride") {
    target.ltx = -1.45;
    target.rtx = -1.45;
    target.lkx = 1.35;
    target.rkx = 1.35;
    target.lsz = -0.18;
    target.rsz = 0.18;
    if (mode === "ride") {
      target.lsx = -1.0;
      target.rsx = -1.0;
      target.lex = -0.35;
      target.rex = -0.35;
      target.hy = Math.sin(tt * 0.5) * 0.12;
    } else {
      target.lsx = -0.5;
      target.rsx = -0.5;
      target.lex = -0.6;
      target.rex = -0.6;
    }
  } else if (mode === "wave") {
    target.rsz = 2.55 + Math.sin(tt * 8) * 0.3;
    target.rez = 0.25 + Math.sin(tt * 8) * 0.25;
    target.hx = Math.sin(tt * 4) * 0.08;
    target.hy = 0;
  } else if (mode === "hammer") {
    const ph = (tt * 2.2) % 1;
    const sw = ph < 0.7 ? ph / 0.7 : 1 - (ph - 0.7) / 0.3;
    target.rsx = -0.9 - sw * 1.6;
    target.rex = -0.6 + sw * 0.2;
    target.lsx = -0.7;
    target.lex = -0.5;
    target.tx = 0.25;
    target.hx = 0.25;
    target.hy = 0;
  } else if (mode === "cheer") {
    target.lsz = -2.7;
    target.rsz = 2.7;
    target.lex = 0;
    target.rex = 0;
    target.hx = -0.15;
    jump = Math.abs(Math.sin(tt * 7)) * 0.12;
  } else if (mode === "point") {
    target.rsx = -1.4;
    target.rsz = 0.25;
  } else if (mode === "carry") {
    target.lsx = -1.1;
    target.rsx = -1.1;
    target.lex = -0.5;
    target.rex = -0.5;
  }
  if (rig.holdLeft && mode !== "ride") {
    target.lsx = -1.05;
    target.lsz = 0.1;
    target.lex = -0.8;
  }
  if (talking) {
    target.hx += Math.sin(tt * 9) * 0.05;
    if (mode === "idle") {
      target.rsx = -0.5 + Math.sin(tt * 5) * 0.15;
      target.rex = -0.9;
      target.lsx = -0.15;
    }
  }
  lr(L.sh.rotation, "x", target.lsx, k);
  lr(L.sh.rotation, "z", target.lsz, k);
  lr(L.el.rotation, "x", target.lex, k);
  lr(R.sh.rotation, "x", target.rsx, k);
  lr(R.sh.rotation, "z", target.rsz, k);
  lr(R.el.rotation, "x", target.rex, k);
  lr(R.el.rotation, "z", target.rez, k);
  lr(LL.thigh.rotation, "x", target.ltx, k);
  lr(LL.knee.rotation, "x", target.lkx, k);
  lr(RL.thigh.rotation, "x", target.rtx, k);
  lr(RL.knee.rotation, "x", target.rkx, k);
  lr(rig.head.rotation, "x", target.hx, k * 0.6);
  lr(rig.head.rotation, "y", target.hy, k * 0.4);
  lr(rig.torso.rotation, "x", target.tx, k);
  const breathe = mode === "sit" || mode === "ride" ? 0 : Math.sin(tt * 2.2) * 0.008;
  rig.hips.position.y = HIP + jump + breathe;
  // Chớp mắt
  const bl = tt % 3.7;
  rig.eyes.scale.y = bl < 0.12 ? 0.15 : 1;
  rig.eyes.position.y = bl < 0.12 ? 0.03 : 0;
  // Miệng
  rig.talkAmt += ((talking ? 1 : 0) - rig.talkAmt) * k;
  rig.mouth.scale.y = 1 + rig.talkAmt * (0.8 + Math.abs(Math.sin(tt * 15)) * 2.6);
  rig.mouth.scale.x = 1 - rig.talkAmt * 0.25;
}

/* Đặt tư thế một lần cho người không cần động (ví dụ người đi xe máy chạy vòng). */
export function freezePose(rig, mode) {
  for (let i = 0; i < 40; i++) pose(rig, mode, 0, 0.1, false);
}

/* ---------- Xe máy kiểu xe số phổ thông, quay đầu về +Z ---------- */
export function makeBike(color, o) {
  o = o || {};
  const g = new THREE.Group();
  const body = mat(color, { shiny: 50 });
  const dark = mat(0x1f2328);
  const tire = mat(0x16181b);
  const chrome = mat(0xd9dde3, { shiny: 110 });
  const wheels = [];
  [0.66, -0.6].forEach((z) => {
    const w = new THREE.Group();
    w.position.set(0, 0.36, z);
    addTo(w, G.torus(0.27, 0.085, 8, 18), tire, { r: [0, Math.PI / 2, 0], cast: true });
    addTo(w, G.cyl(0.2, 0.2, 0.05, 12), chrome, { r: [0, 0, Math.PI / 2] });
    addTo(w, G.cyl(0.07, 0.07, 0.16, 8), dark, { r: [0, 0, Math.PI / 2] });
    g.add(w);
    wheels.push(w);
  });
  // phuộc trước
  [-0.09, 0.09].forEach((x) => addTo(g, G.cyl(0.025, 0.025, 0.72, 6), chrome, { p: [x, 0.7, 0.6], r: [-0.25, 0, 0] }));
  addTo(g, G.box(0.16, 0.05, 0.42), body, { p: [0, 0.69, 0.68], r: [0.15, 0, 0] });
  // yếm trước
  addTo(g, G.box(0.42, 0.58, 0.14), body, { p: [0, 0.74, 0.42], r: [-0.28, 0, 0], cast: true });
  addTo(g, G.box(0.3, 0.06, 0.48), dark, { p: [0, 0.42, 0.06] });
  // thân sau
  addTo(g, G.cap(0.2, 0.5, 12), body, { p: [0, 0.64, -0.32], r: [Math.PI / 2, 0, 0], s: [1, 1, 0.9], cast: true });
  addTo(g, G.cap(0.13, 0.6, 10), dark, { p: [0, 0.86, -0.28], r: [Math.PI / 2, 0, 0], s: [1.15, 1, 0.55] });
  addTo(g, G.box(0.24, 0.24, 0.3), mat(0x6b7280), { p: [0, 0.36, -0.14] });
  addTo(g, G.cyl(0.05, 0.06, 0.62, 8), chrome, { p: [0.19, 0.38, -0.46], r: [Math.PI / 2 - 0.1, 0, 0] });
  addTo(g, G.box(0.34, 0.03, 0.26), chrome, { p: [0, 0.9, -0.74] });
  addTo(g, G.box(0.16, 0.08, 0.06), mat(0xdc2626, { emissive: 0x991b1b, ei: 0.6 }), { p: [0, 0.8, -0.84] });
  // đầu xe
  addTo(g, G.box(0.3, 0.17, 0.16), body, { p: [0, 1.05, 0.55] });
  addTo(g, G.sph(0.07, 10, 8), mat(0xfef9c3, { emissive: 0xfde68a, ei: 0.8 }), { p: [0, 1.04, 0.64], s: [1.3, 1, 0.6] });
  addTo(g, G.cyl(0.022, 0.022, 0.66, 6), chrome, { p: [0, 1.13, 0.48], r: [0, 0, Math.PI / 2] });
  [-1, 1].forEach((s) => {
    addTo(g, G.cyl(0.032, 0.032, 0.12, 8), dark, { p: [0.33 * s, 1.13, 0.48], r: [0, 0, Math.PI / 2] });
    addTo(g, G.cyl(0.01, 0.01, 0.22, 4), chrome, { p: [0.2 * s, 1.24, 0.5] });
    addTo(g, G.cyl(0.055, 0.055, 0.02, 10), chrome, { p: [0.2 * s, 1.36, 0.5], r: [Math.PI / 2, 0, 0] });
  });
  return { group: g, wheels, seatY: 0.93, riderZ: -0.12, paxZ: -0.55 };
}

/* ---------- Cây, ghế nhựa, cọc tiêu ---------- */
export function makeTree(scale, white) {
  const g = new THREE.Group();
  const trunk = mat(0x6b4423);
  addTo(g, G.cyl(0.14, 0.2, 2.2, 7), trunk, { p: [0, 1.1, 0], cast: true });
  if (white) addTo(g, G.cyl(0.205, 0.215, 0.7, 7), mat(0xf5f5f4), { p: [0, 0.35, 0] });
  const leaf = [mat(0x2f7d32, { flat: true }), mat(0x3f9142, { flat: true }), mat(0x256b2a, { flat: true })];
  addTo(g, G.ico(1.0, 1), leaf[0], { p: [0, 2.7, 0], cast: true });
  addTo(g, G.ico(0.75, 1), leaf[1], { p: [0.6, 2.3, 0.2], cast: true });
  addTo(g, G.ico(0.7, 1), leaf[2], { p: [-0.5, 2.4, -0.3], cast: true });
  addTo(g, G.ico(0.62, 1), leaf[1], { p: [0.1, 3.3, -0.2], cast: true });
  g.scale.setScalar(scale || 1);
  return g;
}

export function makeStool(color) {
  const g = new THREE.Group();
  const m = mat(color, { shiny: 30 });
  addTo(g, G.cyl(0.17, 0.2, 0.36, 8), m, { p: [0, 0.18, 0] });
  addTo(g, G.cyl(0.2, 0.2, 0.04, 10), m, { p: [0, 0.37, 0] });
  return g;
}

export function makeCone() {
  const g = new THREE.Group();
  addTo(g, G.cone(0.2, 0.6, 12), mat(0xf97316), { p: [0, 0.32, 0], cast: true });
  addTo(g, G.cyl(0.095, 0.13, 0.12, 12), mat(0xf8fafc, { emissive: 0x666666, ei: 0.4 }), { p: [0, 0.38, 0] });
  addTo(g, G.box(0.44, 0.05, 0.44), mat(0x1f2937), { p: [0, 0.025, 0] });
  return g;
}

export function makeCloud(x, y, z, s) {
  const g = new THREE.Group();
  const m = mat(0xffffff, { flat: true });
  [[0, 0, 0, 1.3], [1.15, -0.2, 0.1, 0.95], [-1.1, -0.25, -0.1, 0.9], [0.4, 0.5, 0, 0.8]].forEach(([px, py, pz, r]) => {
    addTo(g, G.ico(r, 1), m, { p: [px, py, pz] });
  });
  g.position.set(x, y, z);
  g.scale.set(s, s * 0.7, s);
  return g;
}

/* Hộp chạm vô hình: to hơn vật để ngón tay dễ trúng. */
export function addHitbox(parent, id, size, offset) {
  const hit = new THREE.Mesh(G.box(size[0], size[1], size[2]), new THREE.MeshBasicMaterial({ visible: false }));
  if (offset) hit.position.set(offset[0], offset[1], offset[2]);
  hit.userData.objectId = id;
  parent.add(hit);
  return hit;
}

/* Dây điện võng giữa các điểm: một LineSegments cho cả cảnh. */
export function makeWires(spans, color) {
  const pts = [];
  spans.forEach(([a, b, sag]) => {
    const n = 10;
    for (let i = 0; i < n; i++) {
      const t0 = i / n;
      const t1 = (i + 1) / n;
      [t0, t1].forEach((t) => {
        pts.push(
          a[0] + (b[0] - a[0]) * t,
          a[1] + (b[1] - a[1]) * t - Math.sin(Math.PI * t) * sag,
          a[2] + (b[2] - a[2]) * t
        );
      });
    }
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  return new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: color || 0x1f1f1f }));
}
