/* Hai cảnh 3D low-poly, dựng bằng Three.js thuần: Công trường (Phụ hồ) và Phố (Xe ôm).
   Vật tĩnh được gộp (bake) để máy yếu ít draw call. Vật chạm được nằm riêng, có hộp chạm to. */
import * as THREE from "./vendor/three.module.min.js";
import {
  rnd, reseed, pick, mat, texMat, G, addTo, toTex, noiseTex, brickTex, tileTex, stripeTex,
  corrugatedTex, latticeTex, labelCanvas, labelTex, qrTex, facadeTex, bake, makeHardHat,
  makeBikeHelmet, makePerson, setHat, pose, freezePose, makeBike, makeTree, makeStool, makeCone,
  makeCloud, addHitbox, makeWires, HIP
} from "./kit.js?v=6";

const PI = Math.PI;
const V3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);

/* Gộp mesh tĩnh của một vật chạm được thành ít mesh (ít draw call), giữ vị trí/xoay/scale.
   keep: con trực tiếp cần động (ẩn/hiện, xoay) thì để riêng. */
function bakeLocal(g, keep) {
  const parent = g.parent;
  const pos = g.position.clone();
  const rot = g.rotation.clone();
  const sc = g.scale.clone();
  if (parent) parent.remove(g);
  (keep || []).forEach((k) => g.remove(k));
  g.position.set(0, 0, 0);
  g.rotation.set(0, 0, 0);
  g.scale.set(1, 1, 1);
  const b = bake(g);
  (keep || []).forEach((k) => b.add(k));
  b.position.copy(pos);
  b.rotation.copy(rot);
  b.scale.copy(sc);
  if (parent) parent.add(b);
  return b;
}

function makeRegistry() {
  const interactive = {};
  const hitboxes = [];
  function register(id, group, o) {
    if (o.bake) group = bakeLocal(group, o.keep);
    const e = {
      group,
      focus: V3(o.focus || [0, 1, 0]),
      view: V3(o.view || [0, 1.6, 4]),
      viewLocal: !!o.viewLocal,
      stand: o.stand || null,
      viewR: o.viewR || 3.6
    };
    interactive[id] = e;
    if (o.hit) hitboxes.push(addHitbox(group, id, o.hit, o.hitAt));
    return e;
  }
  return { interactive, hitboxes, register };
}

function turnTo(obj, yaw, k) {
  let d = yaw - obj.rotation.y;
  while (d > PI) d -= PI * 2;
  while (d < -PI) d += PI * 2;
  obj.rotation.y += d * Math.min(1, k);
}

function signMat(text, bg, fg) {
  return texMat(labelTex(text, bg, fg, 512, 112, 64, fg));
}

/* =====================================================================
   CÔNG TRƯỜNG — PHỤ HỒ
   ===================================================================== */
export function buildConstructionWorld() {
  reseed(11);
  const root = new THREE.Group();
  const stat = new THREE.Group();
  const { interactive, hitboxes, register } = makeRegistry();

  const wood = mat(0x9a6332);
  const woodDark = mat(0x6f4523);
  const steel = mat(0x9ca3af, { shiny: 60 });
  const dark = mat(0x1f2328);

  // Đất và nền bê tông
  const dirt = noiseTex("#c8a679", ["#b08a5c", "#d9c096", "#a47c50", "#e3cfa6", "#8f6a43"], 24, 24, 1700, 3);
  addTo(stat, G.plane(110, 110), texMat(dirt), { r: [-PI / 2, 0, 0], recv: true });
  const concTex = noiseTex("#bfbab0", ["#a8a398", "#d2cdc3", "#9a958a"], 4, 4, 900, 2);
  const conc = texMat(concTex);
  addTo(stat, G.box(13, 0.16, 11), conc, { p: [0, 0.08, -1], recv: true });
  // vạch sơn vàng mép sàn
  const yellow = mat(0xfacc15);
  addTo(stat, G.box(13, 0.02, 0.12), yellow, { p: [0, 0.17, 4.44] });

  /* ---------- Khung nhà đang xây phía sau ---------- */
  const colM = mat(0xb9b4aa);
  const slabTex = noiseTex("#c4bfb4", ["#aaa59a", "#d6d1c7"], 6, 3, 700, 2);
  const slabM = texMat(slabTex);
  [-6, -2, 2, 6].forEach((x) =>
    [-9.8, -12.8, -15.8].forEach((z) => {
      addTo(stat, G.box(0.45, 9.8, 0.45), colM, { p: [x, 4.9, z], cast: true, recv: true });
      [-0.12, 0.12].forEach((dx) => addTo(stat, G.cyl(0.025, 0.025, 1.1, 5), mat(0x8b4513), { p: [x + dx, 10.3, z + dx] }));
    })
  );
  [3.3, 6.6].forEach((y) => addTo(stat, G.box(12.9, 0.3, 6.6), slabM, { p: [0, y, -12.8], cast: true, recv: true }));
  const bigBrick = texMat(brickTex(10, 2.6));
  addTo(stat, G.box(12, 3.0, 0.26), bigBrick, { p: [0, 1.65, -15.8], cast: true });
  addTo(stat, G.box(4, 3.0, 0.26), texMat(brickTex(3.4, 2.6)), { p: [-4, 4.95, -15.8], cast: true });
  addTo(stat, G.box(0.26, 3.0, 6), texMat(brickTex(5, 2.6)), { p: [-6, 1.65, -12.8], cast: true });

  // Giàn giáo + lưới xanh + băng rôn
  const tube = mat(0xa3aab3, { shiny: 50 });
  for (let i = 0; i <= 8; i++) {
    const x = -6.5 + i * 1.625;
    [-8.9, -8.0].forEach((z) => addTo(stat, G.cyl(0.04, 0.04, 9.4, 6), tube, { p: [x, 4.7, z], cast: true }));
  }
  [1.6, 3.3, 5.0, 6.6, 8.3].forEach((y) => {
    [-8.9, -8.0].forEach((z) => addTo(stat, G.cyl(0.035, 0.035, 13, 6), tube, { p: [0, y, z], r: [0, 0, PI / 2] }));
  });
  [3.3, 6.6].forEach((y) => addTo(stat, G.box(13, 0.06, 0.95), wood, { p: [0, y + 0.06, -8.45], cast: true }));
  for (let i = 0; i < 4; i++) {
    addTo(stat, G.cyl(0.03, 0.03, 3.6, 5), tube, { p: [-5.7 + i * 3.25, 2.45, -7.98], r: [0, 0, 0.95] });
  }
  addTo(stat, G.plane(13.2, 5.6), mat(0x15803d, { opacity: 0.5, side: THREE.DoubleSide }), { p: [0, 6.0, -7.9] });
  const banner = texMat(labelTex("AN TOÀN LÀ BẠN — TAI NẠN LÀ THÙ", "#b91c1c", "#fde047", 1024, 112, 60, false));
  addTo(stat, G.plane(8.4, 0.95), banner, { p: [0, 4.75, -7.82] });

  /* ---------- Cẩu tháp ---------- */
  const latC = latticeTex();
  const mastM = texMat(toTex(latC, 1, 22), { alphaTest: 0.5 });
  addTo(stat, G.box(1.1, 22, 1.1), mastM, { p: [-13, 11, -19] });
  addTo(stat, G.box(3, 0.6, 3), colM, { p: [-13, 0.3, -19] });
  const jib = new THREE.Group();
  jib.position.set(-13, 22.2, -19);
  root.add(jib);
  addTo(jib, G.box(24, 1, 1), texMat(toTex(latC, 24, 1), { alphaTest: 0.5 }), { p: [7, 0, 0] });
  addTo(jib, G.box(8, 0.9, 0.9), texMat(toTex(latC, 8, 1), { alphaTest: 0.5 }), { p: [-5, 0, 0] });
  addTo(jib, G.box(2.2, 1.6, 1.3), colM, { p: [-7.6, -0.7, 0] });
  addTo(jib, G.box(1.5, 1.3, 1.4), mat(0xfacc15), { p: [0.4, -1.3, 1.1] });
  addTo(jib, G.box(1.3, 0.7, 0.05), mat(0x7dd3fc, { shiny: 80 }), { p: [0.4, -1.2, 1.82] });
  addTo(jib, G.box(0.8, 3.2, 0.8), texMat(toTex(latC, 1, 3), { alphaTest: 0.5 }), { p: [0, 2.1, 0] });
  const ties = makeWires([[[0, 3.6, 0], [18, 0.4, 0], 0.05], [[0, 3.6, 0], [-8.5, 0.4, 0], 0.05]], 0x374151);
  jib.add(ties);
  const trolley = new THREE.Group();
  trolley.position.x = 13;
  jib.add(trolley);
  addTo(trolley, G.box(0.9, 0.4, 1.1), dark, { p: [0, -0.6, 0] });
  const hookCable = addTo(trolley, G.cyl(0.03, 0.03, 1, 4), dark, {});
  const hook = new THREE.Group();
  hook.position.set(0, -14.1, 0);
  trolley.add(hook);
  addTo(hook, G.box(0.5, 0.5, 0.35), mat(0xfacc15), {});
  [-0.5, 0.5].forEach((x) => addTo(hook, G.cyl(0.015, 0.015, 1.5, 3), dark, { p: [x * 0.8, -0.8, 0], r: [0, 0, x * 0.6] }));
  addTo(hook, G.box(1.4, 0.12, 1.1), wood, { p: [0, -1.55, 0] });
  addTo(hook, G.box(1.25, 0.7, 1.0), texMat(brickTex(2, 1.4)), { p: [0, -1.15, 0], cast: true });

  /* ---------- Hàng rào tôn, nhà chỉ huy, thành phố xa ---------- */
  const fenceTex = corrugatedTex("#2563eb", 26);
  const fenceM = texMat(fenceTex);
  addTo(stat, G.box(52, 2.4, 0.06), fenceM, { p: [0, 1.2, -24] });
  const fenceSide = texMat(corrugatedTex("#2563eb", 19));
  addTo(stat, G.box(0.06, 2.4, 38), fenceSide, { p: [-24, 1.2, -5] });
  addTo(stat, G.box(0.06, 2.4, 38), fenceSide, { p: [24, 1.2, -5] });
  for (let x = -24; x <= 24; x += 4) addTo(stat, G.box(0.12, 2.6, 0.12), dark, { p: [x, 1.3, -23.95] });

  const office = new THREE.Group();
  office.position.set(10.5, 0.16, -9.5);
  office.rotation.y = -0.5;
  stat.add(office);
  addTo(office, G.box(6, 2.6, 2.4), texMat(corrugatedTex("#0ea5e9", 12)), { p: [0, 1.3, 0], cast: true, recv: true });
  addTo(office, G.box(0.9, 2.0, 0.05), mat(0xf8fafc), { p: [-1.8, 1.0, 1.23] });
  addTo(office, G.box(1.3, 0.8, 0.05), mat(0x1e3a5f, { shiny: 80 }), { p: [0.2, 1.5, 1.23] });
  addTo(office, G.box(1.3, 0.8, 0.05), mat(0x1e3a5f, { shiny: 80 }), { p: [1.9, 1.5, 1.23] });
  addTo(office, G.box(3.4, 0.45, 0.05), texMat(labelTex("BAN CHỈ HUY", "#fffdf8", "#1d4ed8", 512, 72, 50, false)), { p: [1.0, 2.25, 1.24] });
  addTo(office, G.box(0.7, 0.5, 0.35), mat(0xe5e7eb), { p: [2.6, 0.6, 1.4] });
  addTo(office, G.box(1.2, 0.2, 0.7), colM, { p: [-1.8, 0.1, 1.6] });

  for (let i = 0; i < 22; i++) {
    const w = 4 + rnd() * 6;
    const h = 7 + rnd() * 22;
    const x = -70 + i * 6.5 + rnd() * 3;
    const z = -48 - rnd() * 20;
    addTo(stat, G.box(w, h, w), mat(pick([0xcbd5e1, 0xb8c4d6, 0xd6d3d1, 0xc7d2fe, 0xe2e8f0])), { p: [x, h / 2, z] });
  }
  [[-30, -30], [-34, -10], [30, -28], [34, -6], [-30, 10], [30, 12], [-18, -30], [16, -30]].forEach(([x, z]) => {
    const tr = makeTree(1.4 + rnd() * 0.5);
    tr.position.set(x, 0, z);
    stat.add(tr);
  });

  /* ---------- Đồ lặt vặt: sắt, ván, thùng, cọc tiêu, xe rùa ---------- */
  const rust = mat(0x7c3f1d);
  for (let i = 0; i < 18; i++) {
    const layer = Math.floor(i / 6);
    addTo(stat, G.cyl(0.035, 0.035, 4.2, 5), rust, { p: [7.4 + (rnd() - 0.5) * 0.2, 0.3 + layer * 0.075, -5.9 + (i % 6) * 0.1 + layer * 0.03], r: [0, rnd() * 0.04, PI / 2] });
  }
  [-1.3, 0, 1.3].forEach((dx) => addTo(stat, G.box(0.15, 0.12, 0.9), woodDark, { p: [7.4 + dx, 0.22, -5.6] }));
  for (let i = 0; i < 7; i++) {
    addTo(stat, G.box(3.2, 0.08, 0.3), i % 2 ? wood : woodDark, { p: [7.2, 0.2 + Math.floor(i / 3) * 0.085, -2.2 + (i % 3) * 0.32], r: [0, (rnd() - 0.5) * 0.05, 0], cast: true });
  }
  [[-8, -7], [-8.7, -7.4], [-8.3, -6.3]].forEach(([x, z]) => {
    addTo(stat, G.cyl(0.32, 0.32, 0.95, 12), mat(0x1d4ed8, { shiny: 30 }), { p: [x, 0.64, z], cast: true });
    addTo(stat, G.torus(0.32, 0.025, 4, 16), mat(0x1e3a8a), { p: [x, 0.9, z], r: [PI / 2, 0, 0] });
  });
  [[-4.9, 3.4], [4.9, 3.6], [5.4, -3.2], [-6.3, -1.6], [6.3, 4.4]].forEach(([x, z]) => {
    const c = makeCone();
    c.position.set(x, 0.16, z);
    stat.add(c);
  });
  // xe rùa
  const barrow = new THREE.Group();
  barrow.position.set(-5.9, 0.16, 2.9);
  barrow.rotation.y = 0.7;
  stat.add(barrow);
  addTo(barrow, G.cyl(0.55, 0.35, 0.32, 4), mat(0x15803d, { flat: true }), { p: [0, 0.55, 0], r: [0, PI / 4, 0], s: [1, 1, 1.3], cast: true });
  addTo(barrow, G.box(0.66, 0.06, 0.8), mat(0xe7c675), { p: [0, 0.69, 0] });
  addTo(barrow, G.torus(0.17, 0.06, 6, 12), dark, { p: [0, 0.22, 0.6], r: [0, PI / 2, 0] });
  [-0.22, 0.22].forEach((x) => {
    addTo(barrow, G.cyl(0.025, 0.025, 1.5, 5), steel, { p: [x, 0.5, -0.3], r: [PI / 2 - 0.25, 0, 0] });
    addTo(barrow, G.cyl(0.02, 0.02, 0.4, 4), steel, { p: [x, 0.2, -0.25] });
  });
  // thùng vữa
  addTo(stat, G.box(0.9, 0.32, 0.6), mat(0x374151), { p: [-0.9, 0.32, -4.25], cast: true });
  addTo(stat, G.box(0.8, 0.02, 0.5), mat(0x9ca3af), { p: [-0.9, 0.47, -4.25] });

  // Bàn gỗ (búa + khoan đặt lên)
  const bench = new THREE.Group();
  bench.position.set(2.4, 0.16, -1.2);
  stat.add(bench);
  addTo(bench, G.box(1.9, 0.1, 0.95), wood, { p: [0, 0.84, 0], cast: true, recv: true });
  addTo(bench, G.box(1.7, 0.06, 0.8), woodDark, { p: [0, 0.3, 0] });
  [[-0.82, -0.36], [0.82, -0.36], [-0.82, 0.36], [0.82, 0.36]].forEach(([x, z]) => addTo(bench, G.box(0.1, 0.8, 0.1), woodDark, { p: [x, 0.4, z], cast: true }));
  addTo(bench, G.box(0.5, 0.18, 0.3), mat(0x2563eb), { p: [-0.2, 0.42, 0] });

  // Mây
  const clouds = [makeCloud(-14, 15, -30, 2), makeCloud(8, 17, -34, 2.4), makeCloud(22, 14, -24, 1.7), makeCloud(-28, 18, -12, 2)];
  clouds.forEach((c) => root.add(c));

  /* ---------- VẬT CHẠM ĐƯỢC ---------- */
  // Tường gạch nứt
  const wall = new THREE.Group();
  wall.position.set(0.5, 0.16, -5.2);
  root.add(wall);
  addTo(wall, G.box(5.6, 2.6, 0.42), texMat(brickTex(4.5, 2.6)), { p: [0, 1.3, 0], cast: true, recv: true });
  const topBrick = texMat(brickTex(1.6, 0.6));
  addTo(wall, G.box(2.0, 0.6, 0.42), topBrick, { p: [-1.8, 2.9, 0], cast: true });
  addTo(wall, G.box(1.2, 0.3, 0.42), topBrick, { p: [-0.2, 2.75, 0], cast: true });
  const crackM = mat(0x16120f);
  [[0.5, 2.3, 0.09, 0.55, 0.35], [0.36, 1.85, 0.1, 0.52, -0.4], [0.54, 1.4, 0.09, 0.55, 0.32], [0.42, 0.95, 0.08, 0.46, -0.25], [0.62, 2.05, 0.05, 0.3, 1.1]].forEach(([x, y, w, h, r]) => {
    addTo(wall, G.box(w, h, 0.05), crackM, { p: [x, y, 0.2], r: [0, 0, r] });
  });
  register("wall", wall, { bake: true, focus: [0.45, 1.5, 0.2], hit: [3, 2.8, 1], hitAt: [0.4, 1.4, 0.2], stand: [1.0, -3.6], viewR: 4.6 });

  // Thang
  const ladder = new THREE.Group();
  ladder.position.set(-2.0, 0.16, -4.75);
  ladder.rotation.x = -0.24;
  root.add(ladder);
  const alu = mat(0xc0c7cf, { shiny: 70 });
  [-0.28, 0.28].forEach((x) => addTo(ladder, G.box(0.07, 3.1, 0.07), alu, { p: [x, 1.55, 0], cast: true }));
  for (let i = 0; i < 7; i++) addTo(ladder, G.box(0.56, 0.05, 0.05), alu, { p: [0, 0.35 + i * 0.4, 0] });
  register("ladder", ladder, { bake: true, focus: [0, 1.6, 0], hit: [1.1, 3, 0.9], hitAt: [0, 1.5, 0], stand: [-2.1, -3.2] });

  // Gạch trên pallet
  const bricks = new THREE.Group();
  bricks.position.set(-5.6, 0.16, -3.4);
  root.add(bricks);
  addTo(bricks, G.box(1.3, 0.14, 1.1), wood, { p: [0, 0.07, 0], cast: true });
  addTo(bricks, G.box(1.2, 0.8, 1.0), texMat(brickTex(2, 1.6)), { p: [0, 0.54, 0], cast: true });
  addTo(bricks, G.box(0.6, 0.4, 0.5), texMat(brickTex(1, 0.8)), { p: [1.1, 0.2, 0.4], r: [0, 0.4, 0], cast: true });
  register("bricks", bricks, { bake: true, focus: [0, 0.8, 0], hit: [1.8, 1.4, 1.5], hitAt: [0.2, 0.6, 0], stand: [-4.3, -2.3] });

  // Búa trên bàn
  const hammer = new THREE.Group();
  hammer.position.set(1.95, 1.07, -1.05);
  hammer.rotation.y = 0.3;
  hammer.scale.setScalar(1.5);
  root.add(hammer);
  addTo(hammer, G.cyl(0.028, 0.034, 0.5, 8), mat(0xd97706), { p: [0, 0.035, 0], r: [0, 0, PI / 2], cast: true });
  addTo(hammer, G.box(0.07, 0.07, 0.24), mat(0x64748b, { shiny: 90 }), { p: [0.25, 0.035, 0.02], cast: true });
  addTo(hammer, G.cone(0.035, 0.1, 4), mat(0x64748b, { shiny: 90 }), { p: [0.25, 0.035, -0.15], r: [-PI / 2, 0, 0] });
  register("hammer", hammer, { bake: true, focus: [0.1, 0.05, 0], hit: [0.8, 0.5, 0.7], hitAt: [0.1, 0.1, 0], stand: [1.9, 0.1], viewR: 2.8 });

  // Máy khoan
  const drill = new THREE.Group();
  drill.position.set(2.85, 1.05, -1.35);
  drill.rotation.y = -0.6;
  drill.scale.setScalar(1.4);
  root.add(drill);
  const drillY = mat(0xfacc15, { shiny: 40 });
  addTo(drill, G.box(0.14, 0.07, 0.12), dark, { p: [0, 0.035, 0], cast: true });
  addTo(drill, G.box(0.07, 0.2, 0.08), dark, { p: [0, 0.17, 0] });
  addTo(drill, G.box(0.28, 0.1, 0.1), drillY, { p: [0.06, 0.31, 0], cast: true });
  addTo(drill, G.cyl(0.03, 0.04, 0.06, 8), dark, { p: [0.23, 0.31, 0], r: [0, 0, PI / 2] });
  addTo(drill, G.cyl(0.008, 0.008, 0.16, 5), mat(0xd1d5db, { shiny: 100 }), { p: [0.33, 0.31, 0], r: [0, 0, PI / 2] });
  register("drill", drill, { bake: true, focus: [0.05, 0.2, 0], hit: [0.7, 0.7, 0.6], hitAt: [0.05, 0.2, 0], stand: [3.0, 0.1], viewR: 2.8 });

  // Bao xi măng
  const cement = new THREE.Group();
  cement.position.set(-3.4, 0.16, -0.8);
  root.add(cement);
  const bagLabel = texMat(labelTex("CEMENT\n50 kg", "#a3a9b2", "#1f2937", 256, 160, 46, false));
  const bagPlain = mat(0xa3a9b2);
  const bagMats = [bagPlain, bagPlain, bagLabel, bagPlain, bagLabel, bagPlain];
  [[0, 0.15, 0, 0.04], [0.05, 0.44, -0.04, -0.08], [-0.04, 0.73, 0.02, 0.12]].forEach(([x, y, z, r]) => {
    const bag = new THREE.Mesh(G.box(1.0, 0.28, 0.66), bagMats);
    bag.position.set(x, y, z);
    bag.rotation.y = r;
    bag.castShadow = true;
    bag.receiveShadow = true;
    cement.add(bag);
  });
  const lean = new THREE.Mesh(G.box(1.0, 0.28, 0.66), bagMats);
  lean.position.set(0.75, 0.38, 0.45);
  lean.rotation.set(0, 1.2, 1.1);
  lean.castShadow = true;
  cement.add(lean);
  register("cement", cement, { bake: true, focus: [0, 0.6, 0], hit: [1.8, 1.3, 1.5], hitAt: [0.2, 0.55, 0.1], stand: [-2.0, 0.2] });

  // Cát + xẻng
  const sand = new THREE.Group();
  sand.position.set(-3.9, 0.16, 1.9);
  root.add(sand);
  addTo(sand, G.cone(1.2, 0.9, 9), mat(0xe2c27a, { flat: true }), { p: [0, 0.45, 0], s: [1, 1, 0.85], cast: true, recv: true });
  addTo(sand, G.cone(0.6, 0.5, 7), mat(0xd9b66c, { flat: true }), { p: [0.9, 0.25, 0.4] });
  addTo(sand, G.cyl(0.03, 0.03, 1.4, 6), mat(0x92400e), { p: [0.25, 1.05, 0.1], r: [0, 0, -0.35], cast: true });
  addTo(sand, G.box(0.3, 0.34, 0.04), mat(0x64748b, { shiny: 70 }), { p: [0.0, 0.42, 0.1], r: [0, 0, -0.35] });
  addTo(sand, G.box(0.22, 0.05, 0.06), mat(0x1f2937), { p: [0.49, 1.68, 0.1], r: [0, 0, -0.35] });
  register("shovel", sand, { bake: true, focus: [0, 0.7, 0], hit: [2.4, 1.8, 2], hitAt: [0, 0.7, 0], stand: [-2.5, 2.6] });

  // Mũ bảo hộ trên thùng gỗ
  const helmetBox = new THREE.Group();
  helmetBox.position.set(3.6, 0.16, 1.4);
  root.add(helmetBox);
  addTo(helmetBox, G.box(0.82, 0.7, 0.82), wood, { p: [0, 0.35, 0], cast: true, recv: true });
  [-0.3, 0, 0.3].forEach((y) => addTo(helmetBox, G.box(0.84, 0.06, 0.84), woodDark, { p: [0, 0.35 + y, 0] }));
  const crateHelmet = makeHardHat(0xfacc15);
  crateHelmet.position.set(0, 0.72, 0);
  crateHelmet.scale.setScalar(1.25);
  helmetBox.add(crateHelmet);
  addTo(helmetBox, G.box(0.22, 0.05, 0.16), mat(0xf97316), { p: [-0.22, 0.72, 0.22], r: [0, 0.5, 0] });
  register("helmet", helmetBox, { bake: true, keep: [crateHelmet], focus: [0, 0.9, 0], hit: [1.2, 1.5, 1.2], hitAt: [0, 0.7, 0], stand: [3.3, 2.8], viewR: 3.2 });

  // Vũng nước + biển báo chữ A
  const wet = new THREE.Group();
  wet.position.set(0.3, 0.17, 1.3);
  root.add(wet);
  const waterM = mat(0x5bb8f0, { shiny: 120, opacity: 0.78 });
  addTo(wet, G.cyl(1, 1, 0.02, 24), waterM, { s: [1.25, 1, 0.8] });
  addTo(wet, G.cyl(0.5, 0.5, 0.02, 16), waterM, { p: [-1.2, 0, 0.5] });
  const aSign = new THREE.Group();
  aSign.position.set(1.0, 0, -0.4);
  aSign.rotation.y = -0.4;
  wet.add(aSign);
  const wetM = texMat(labelTex("WET\nFLOOR", "#facc15", "#1a1612", 192, 256, 54));
  [-1, 1].forEach((s) => addTo(aSign, G.box(0.5, 0.74, 0.03), wetM, { p: [0, 0.36, 0.13 * s], r: [0.2 * s, s > 0 ? 0 : PI, 0], cast: true }));
  register("wet", wet, { bake: true, focus: [0.2, 0.3, 0], hit: [2.8, 0.9, 2], hitAt: [0, 0.4, 0], stand: [0.3, 2.9], viewR: 4 });

  // Tủ điện + dây cáp chạy về phía vũng nước
  const power = new THREE.Group();
  power.position.set(4.6, 0.16, -3.6);
  root.add(power);
  addTo(power, G.box(0.14, 1.8, 0.14), steel, { p: [0, 0.9, -0.12], cast: true });
  addTo(power, G.box(0.66, 0.82, 0.32), mat(0x6b7280), { p: [0, 1.4, 0.06], cast: true });
  const pc = labelCanvas("220V", "#facc15", "#9f1239", 192, 192, 54, "#1a1612");
  const px = pc.getContext("2d");
  px.fillStyle = "#1a1612";
  px.beginPath();
  px.moveTo(104, 18);
  px.lineTo(70, 92);
  px.lineTo(98, 92);
  px.lineTo(84, 150);
  px.lineTo(128, 70);
  px.lineTo(100, 70);
  px.closePath();
  px.globalAlpha = 0.25;
  px.fill();
  addTo(power, G.plane(0.56, 0.7), texMat(toTex(pc)), { p: [0, 1.4, 0.225] });
  const cable = new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3([V3([4.6, 1.0, -3.4]), V3([4.6, 0.2, -3.1]), V3([3.8, 0.19, -1.6]), V3([2.6, 0.19, -0.2]), V3([1.6, 0.19, 0.7])]),
    30, 0.03, 5
  );
  stat.add(new THREE.Mesh(cable, dark));
  register("power", power, { bake: true, focus: [0, 1.4, 0], hit: [1.1, 2.0, 1.0], hitAt: [0, 1.1, 0], stand: [4.0, -2.2], viewR: 3.2 });

  // Xô nước
  const bucket = new THREE.Group();
  bucket.position.set(-1.5, 0.16, 0.6);
  root.add(bucket);
  addTo(bucket, G.cyl(0.3, 0.24, 0.5, 14), mat(0x2563eb, { shiny: 40 }), { p: [0, 0.25, 0], cast: true });
  addTo(bucket, G.cyl(0.27, 0.27, 0.02, 14), mat(0x7dd3fc, { shiny: 100 }), { p: [0, 0.45, 0] });
  addTo(bucket, G.torus(0.3, 0.012, 4, 16, PI), steel, { p: [0, 0.5, 0], r: [0, 0, 0] });
  register("water", bucket, { bake: true, focus: [0, 0.4, 0], hit: [0.9, 0.9, 0.9], hitAt: [0, 0.4, 0], stand: [-1.4, 1.8], viewR: 2.8 });

  // Máy trộn bê tông (quay)
  const mixer = new THREE.Group();
  mixer.position.set(6.4, 0.16, 2.0);
  mixer.rotation.y = -0.6;
  root.add(mixer);
  const orange = mat(0xf97316, { shiny: 30 });
  addTo(mixer, G.box(1.4, 0.14, 0.7), dark, { p: [0, 0.5, 0] });
  [-0.55, 0.55].forEach((x) => addTo(mixer, G.torus(0.22, 0.07, 6, 12), dark, { p: [x, 0.25, 0.38], r: [0, 0, 0] }));
  addTo(mixer, G.box(0.1, 1.0, 0.1), dark, { p: [-0.4, 1.0, 0] });
  const drumPivot = new THREE.Group();
  drumPivot.position.set(0.1, 1.25, 0);
  drumPivot.rotation.z = -0.9;
  mixer.add(drumPivot);
  const drum = new THREE.Group();
  drumPivot.add(drum);
  addTo(drum, G.cyl(0.5, 0.5, 0.6, 12), orange, { cast: true });
  addTo(drum, G.cyl(0.28, 0.5, 0.4, 12), orange, { p: [0, 0.5, 0], cast: true });
  addTo(drum, G.cyl(0.5, 0.3, 0.3, 12), orange, { p: [0, -0.45, 0] });
  addTo(drum, G.box(0.08, 0.6, 1.02), mat(0xc2410c), {});


  /* ---------- Vật cho các cảnh thêm ---------- */
  stat.updateMatrixWorld(true);
  const officeAt = (lx, ly, lz) => office.localToWorld(new THREE.Vector3(lx, ly, lz));
  const officeStand = (lx, lz) => {
    const v = officeAt(lx, 0, lz);
    return [v.x, v.z];
  };

  // Đồng hồ trên cửa Ban chỉ huy (6 giờ 50 sáng)
  const clockC = document.createElement("canvas");
  clockC.width = clockC.height = 128;
  const ck2 = clockC.getContext("2d");
  ck2.fillStyle = "#1f2937";
  ck2.fillRect(0, 0, 128, 128);
  ck2.fillStyle = "#fffdf8";
  ck2.beginPath();
  ck2.arc(64, 64, 58, 0, PI * 2);
  ck2.fill();
  ck2.strokeStyle = "#1a1612";
  ck2.lineCap = "round";
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6;
    ck2.lineWidth = i % 3 ? 3 : 7;
    ck2.beginPath();
    ck2.moveTo(64 + Math.sin(a) * 42, 64 - Math.cos(a) * 42);
    ck2.lineTo(64 + Math.sin(a) * 52, 64 - Math.cos(a) * 52);
    ck2.stroke();
  }
  const clockHand = (a, len, w) => {
    ck2.lineWidth = w;
    ck2.beginPath();
    ck2.moveTo(64, 64);
    ck2.lineTo(64 + Math.sin(a) * len, 64 - Math.cos(a) * len);
    ck2.stroke();
  };
  clockHand(((6 + 50 / 60) * PI) / 6, 28, 8);
  clockHand((50 / 60) * PI * 2, 42, 4);
  ck2.fillStyle = "#dc2626";
  ck2.beginPath();
  ck2.arc(64, 64, 6, 0, PI * 2);
  ck2.fill();
  const clock = new THREE.Group();
  clock.position.copy(officeAt(-1.8, 2.3, 1.22));
  clock.rotation.y = office.rotation.y;
  root.add(clock);
  addTo(clock, G.cyl(0.25, 0.25, 0.07, 20), mat(0x1f2937), { r: [PI / 2, 0, 0] });
  addTo(clock, G.plane(0.35, 0.35), texMat(toTex(clockC)), { p: [0, 0, 0.04] });
  register("clock", clock, { bake: true, focus: [0, 0, 0.1], hit: [0.9, 0.9, 0.5], hitAt: [0, 0, 0.1], stand: officeStand(-1.5, 3.1), viewR: 3.2 });

  // Hộp cứu thương trên vách Ban chỉ huy
  const aid = new THREE.Group();
  aid.position.copy(officeAt(-0.85, 1.45, 1.22));
  aid.rotation.y = office.rotation.y;
  root.add(aid);
  const aidRed = mat(0xdc2626);
  addTo(aid, G.box(0.5, 0.4, 0.15), mat(0xf8fafc), { p: [0, 0, 0.08], cast: true });
  addTo(aid, G.box(0.26, 0.08, 0.02), aidRed, { p: [0, 0, 0.165] });
  addTo(aid, G.box(0.08, 0.26, 0.02), aidRed, { p: [0, 0, 0.165] });
  addTo(aid, G.box(0.16, 0.04, 0.05), mat(0x94a3b8), { p: [0, 0.22, 0.08] });
  register("firstaid", aid, { bake: true, focus: [0, 0, 0.1], hit: [0.8, 0.7, 0.5], hitAt: [0, 0, 0.1], stand: officeStand(-0.6, 2.3), viewR: 3 });

  // Găng tay trên thùng nhựa xanh
  const gloveM = mat(0xf97316);
  const cuffM = mat(0x1f2937);
  function makeGlove(parent, p, ry) {
    const g = new THREE.Group();
    g.position.set(p[0], p[1], p[2]);
    g.rotation.y = ry;
    parent.add(g);
    addTo(g, G.box(0.13, 0.035, 0.15), gloveM, { cast: true });
    for (let i = 0; i < 4; i++) addTo(g, G.box(0.026, 0.03, 0.09), gloveM, { p: [-0.045 + i * 0.03, 0, 0.115] });
    addTo(g, G.box(0.03, 0.03, 0.08), gloveM, { p: [0.08, 0, 0.03], r: [0, -0.6, 0] });
    addTo(g, G.box(0.14, 0.045, 0.07), cuffM, { p: [0, 0, -0.1] });
  }
  const gloveBox = new THREE.Group();
  gloveBox.position.set(4.7, 0.16, 0.5);
  gloveBox.rotation.y = 0.3;
  root.add(gloveBox);
  addTo(gloveBox, G.box(0.62, 0.42, 0.46), mat(0x1d4ed8), { p: [0, 0.21, 0], cast: true, recv: true });
  addTo(gloveBox, G.box(0.66, 0.04, 0.5), mat(0x1e40af), { p: [0, 0.42, 0] });
  let crateGloves = new THREE.Group();
  crateGloves.position.y = 0.46;
  crateGloves.scale.setScalar(1.4);
  gloveBox.add(crateGloves);
  makeGlove(crateGloves, [-0.09, 0, 0], 0.3);
  makeGlove(crateGloves, [0.1, 0.012, 0.02], -0.4);
  crateGloves = bakeLocal(crateGloves);
  register("gloves", gloveBox, { bake: true, keep: [crateGloves], focus: [0, 0.5, 0], hit: [0.9, 0.8, 0.8], hitAt: [0, 0.4, 0], stand: [4.3, 1.75], viewR: 2.8 });

  // Hộp đinh trên bàn gỗ
  const nails = new THREE.Group();
  nails.position.set(3.05, 1.05, -0.88);
  nails.rotation.y = 0.2;
  nails.scale.setScalar(1.4);
  root.add(nails);
  addTo(nails, G.box(0.2, 0.08, 0.14), mat(0xb45309), { p: [0, 0.04, 0], cast: true });
  addTo(nails, G.box(0.18, 0.005, 0.12), mat(0x78350f), { p: [0, 0.082, 0] });
  const nailM = mat(0xcbd5e1, { shiny: 90 });
  for (let i = 0; i < 9; i++) {
    addTo(nails, G.cyl(0.005, 0.004, 0.09, 4), nailM, { p: [-0.06 + (i % 3) * 0.06, 0.1, -0.04 + Math.floor(i / 3) * 0.04], r: [(rnd() - 0.5) * 0.7, 0, (rnd() - 0.5) * 0.7] });
  }
  [[0.17, 0.005, 0.05, 1.2], [0.2, 0.005, -0.04, 0.4]].forEach(([x, y, z, r]) => addTo(nails, G.cyl(0.005, 0.004, 0.09, 4), nailM, { p: [x, y, z], r: [0, r, PI / 2] }));
  register("nails", nails, { bake: true, focus: [0, 0.08, 0], hit: [0.42, 0.35, 0.35], hitAt: [0.03, 0.08, 0], stand: [2.75, 0.2], viewR: 2.6 });

  // Bồn nước inox + ống nước chạy ngang (khớp nối bị rò)
  const pvc = mat(0xd1d5db, { shiny: 40 });
  const tank = new THREE.Group();
  tank.position.set(-2.6, 0.16, 3.75);
  stat.add(tank);
  const inox = mat(0xe5e7eb, { shiny: 110 });
  addTo(tank, G.cyl(0.42, 0.42, 1.1, 16), inox, { p: [0, 0.9, 0], cast: true });
  addTo(tank, G.sph(0.42, 16, 8), inox, { p: [0, 1.45, 0], s: [1, 0.3, 1] });
  [0.55, 1.2].forEach((y) => addTo(tank, G.torus(0.425, 0.02, 4, 20), steel, { p: [0, y, 0], r: [PI / 2, 0, 0] }));
  [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]].forEach(([x, z]) => addTo(tank, G.box(0.05, 0.35, 0.05), dark, { p: [x, 0.17, z] }));
  addTo(tank, G.box(0.24, 0.12, 0.02), texMat(labelTex("INOX", "#1d4ed8", "#ffffff", 128, 64, 40, false)), { p: [0, 0.95, 0.425] });
  addTo(stat, G.cyl(0.05, 0.05, 5.6, 8), pvc, { p: [0.2, 0.26, 2.45], r: [0, 0, PI / 2], cast: true });
  addTo(stat, G.cyl(0.05, 0.05, 1.3, 8), pvc, { p: [-2.6, 0.26, 3.1], r: [PI / 2, 0, 0] });
  addTo(stat, G.sph(0.065, 8, 6), pvc, { p: [-2.6, 0.26, 2.45] });
  [-1.8, -0.5, 1.7, 2.6].forEach((x) => addTo(stat, G.box(0.18, 0.18, 0.12), texMat(brickTex(0.3, 0.3)), { p: [x, 0.17, 2.45] }));
  const pipeG = new THREE.Group();
  pipeG.position.set(0.6, 0.16, 2.45);
  root.add(pipeG);
  addTo(pipeG, G.cyl(0.075, 0.075, 0.24, 10), mat(0x6b7280, { shiny: 60 }), { p: [0, 0.1, 0], r: [0, 0, PI / 2], cast: true });
  addTo(pipeG, G.cyl(0.035, 0.035, 0.12, 8), mat(0x6b7280, { shiny: 60 }), { p: [0, 0.2, 0] });
  const spray = new THREE.Group();
  spray.position.set(0, 0.14, -0.06);
  pipeG.add(spray);
  const dropM = mat(0x7dd3fc, { shiny: 100, opacity: 0.85 });
  const drops = [];
  addTo(spray, G.cone(0.09, 0.5, 8), mat(0xbae6fd, { opacity: 0.45 }), { p: [0, 0.12, -0.18], r: [-1.0, 0, 0] });
  for (let i = 0; i < 26; i++) {
    const m = addTo(spray, G.sph(0.022, 6, 4), dropM, {});
    drops.push({ m, ph: i / 26, sx: (rnd() - 0.5) * 0.5, sz: -0.4 - rnd() * 0.55, h: 0.45 + rnd() * 0.25 });
  }
  register("pipe", pipeG, { bake: true, keep: [spray], focus: [0, 0.25, -0.2], hit: [1.0, 0.8, 0.9], hitAt: [0, 0.25, -0.2], stand: [1.35, 3.3], viewR: 2.8 });

  // Xà sắt chữ I trên hai khúc gỗ
  const beam = new THREE.Group();
  beam.position.set(6.4, 0.16, -0.35);
  root.add(beam);
  [-1.1, 1.1].forEach((x) => addTo(beam, G.box(0.22, 0.14, 0.7), woodDark, { p: [x, 0.07, -0.1], cast: true }));
  const ibeam = mat(0x9a3412, { shiny: 30 });
  [0, -0.28].forEach((z) => {
    addTo(beam, G.box(3.0, 0.03, 0.2), ibeam, { p: [0, 0.155, z], cast: true });
    addTo(beam, G.box(3.0, 0.24, 0.025), ibeam, { p: [0, 0.29, z], cast: true });
    addTo(beam, G.box(3.0, 0.03, 0.2), ibeam, { p: [0, 0.425, z], cast: true });
  });
  register("beam", beam, { bake: true, focus: [0, 0.35, -0.1], hit: [3.3, 0.8, 1.0], hitAt: [0, 0.3, -0.1], stand: [5.6, 0.8], viewR: 3.2 });

  // Chỗ ăn trưa: nền xi măng, bạt che, bàn nhựa, cơm hộp, bình trà đá
  addTo(stat, G.box(3.6, 0.16, 3.2), conc, { p: [-8.7, 0.08, 1.0], recv: true });
  [[-1.55, -1.35], [1.55, -1.35], [-1.55, 1.35], [1.55, 1.35]].forEach(([x, z]) => addTo(stat, G.cyl(0.035, 0.035, 2.4, 6), steel, { p: [-8.7 + x, 1.36, 1.0 + z], cast: true }));
  addTo(stat, G.box(3.3, 0.03, 2.9), mat(0x2563eb, { side: THREE.DoubleSide }), { p: [-8.7, 2.52, 1.0], r: [0.08, 0, 0], cast: true });
  const lunch = new THREE.Group();
  lunch.position.set(-8.7, 0.16, 0.9);
  root.add(lunch);
  const tableM = mat(0x1d4ed8);
  addTo(lunch, G.box(1.1, 0.05, 0.75), tableM, { p: [0, 0.56, 0], cast: true });
  [[-0.5, -0.33], [0.5, -0.33], [-0.5, 0.33], [0.5, 0.33]].forEach(([x, z]) => addTo(lunch, G.box(0.05, 0.54, 0.05), tableM, { p: [x, 0.27, z] }));
  [[-0.85, 0, 0xdc2626], [0.85, 0.05, 0xdc2626], [0.1, 0.72, 0x1d4ed8]].forEach(([x, z, c]) => {
    const s = makeStool(c);
    s.position.set(x, 0, z);
    lunch.add(s);
  });
  const foam = mat(0xf8fafc);
  [[-0.3, -0.12, 0.2], [-0.05, 0.14, -0.3]].forEach(([x, z, r]) => {
    addTo(lunch, G.box(0.24, 0.08, 0.18), foam, { p: [x, 0.63, z], r: [0, r, 0], cast: true });
  });
  addTo(lunch, G.box(0.24, 0.05, 0.18), foam, { p: [0.18, 0.61, -0.1], r: [0, -0.1, 0] });
  addTo(lunch, G.box(0.21, 0.02, 0.15), mat(0xfefce8), { p: [0.18, 0.64, -0.1], r: [0, -0.1, 0] });
  addTo(lunch, G.box(0.08, 0.02, 0.06), mat(0x16a34a), { p: [0.13, 0.655, -0.12] });
  addTo(lunch, G.box(0.07, 0.02, 0.05), mat(0xb45309), { p: [0.24, 0.655, -0.08] });
  addTo(lunch, G.cyl(0.11, 0.11, 0.32, 12), mat(0xf97316), { p: [0.38, 0.75, 0.18], cast: true });
  addTo(lunch, G.cyl(0.075, 0.075, 0.05, 10), mat(0xf8fafc), { p: [0.38, 0.93, 0.18] });
  [[0.18, 0.25], [0.28, 0.02]].forEach(([x, z]) => addTo(lunch, G.cyl(0.035, 0.03, 0.09, 8), mat(0xd97706, { opacity: 0.8 }), { p: [x, 0.63, z] }));
  register("lunch", lunch, { bake: true, focus: [0, 0.7, 0], hit: [1.6, 1.2, 1.4], hitAt: [0, 0.55, 0], stand: [-7.3, 1.7], viewR: 3.2 });

  // Máy trộn: khói khi hỏng
  const smoke = new THREE.Group();
  smoke.position.set(-0.4, 1.55, 0);
  mixer.add(smoke);
  const smokeM = mat(0x4b5563, { opacity: 0.55 });
  const puffs = [0, 1, 2, 3].map(() => addTo(smoke, G.sph(0.14, 8, 6), smokeM, {}));
  register("mixer", mixer, { focus: [0.1, 1.1, 0], hit: [1.8, 2, 1.2], hitAt: [0, 0.9, 0], stand: [5.0, 3.1], viewR: 3.4 });

  // Kiện gạch trên móc cẩu: khi tới cảnh này, cẩu quay tới và hạ xuống gần bạn
  const HOOK_AT = [-3.6, -4.2];
  const hookDx = HOOK_AT[0] - jib.position.x;
  const hookDz = HOOK_AT[1] - jib.position.z;
  const HOOK_ROT = Math.atan2(-hookDz, hookDx);
  const HOOK_X = Math.hypot(hookDx, hookDz);
  const HOOK_Y = 4.6 - jib.position.y;
  let craneK = 0;
  const hookSpot = new THREE.Group();
  hookSpot.position.set(HOOK_AT[0], 0.16, HOOK_AT[1]);
  root.add(hookSpot);
  register("hook", hookSpot, { focus: [0, 3.3, 0], stand: [-3.3, -2.5], viewR: 3.4 });
  hitboxes.push(addHitbox(hook, "hook", [1.8, 1.6, 1.5], [0, -1.1, 0]));

  /* ---------- NGƯỜI ---------- */
  const boss = makePerson({ skin: 0xf0c4a0, shirt: 0xf8fafc, longSleeve: true, vest: 0xf97316, pants: 0x334155, hat: "hard", hatColor: 0xf8fafc, collar: 0xe2e8f0 });
  boss.root.position.set(-0.4, 0.16, -2.6);
  root.add(boss.root);
  const clip = new THREE.Group();
  clip.position.set(0, -0.02, 0.06);
  clip.rotation.x = -1.1;
  boss.arms[0].grip.add(clip);
  addTo(clip, G.box(0.24, 0.32, 0.02), mat(0x92400e), {});
  addTo(clip, G.box(0.2, 0.26, 0.01), mat(0xffffff), { p: [0, -0.01, 0.015] });
  register("boss", boss.root, { focus: [0, 1.45, 0], hit: [1.0, 2.0, 0.9], hitAt: [0, 1.0, 0], stand: [-0.3, -1.25], viewR: 3.4 });

  const coworker = makePerson({ skin: 0xd9a066, shirt: 0x0ea5e9, pants: 0x52525b, hat: "hard", hatColor: 0xf97316 });
  coworker.root.position.set(2.9, 0.16, -4.35);
  coworker.root.rotation.y = PI;
  root.add(coworker.root);
  const cwHammer = new THREE.Group();
  cwHammer.rotation.x = PI / 2;
  coworker.arms[1].grip.add(cwHammer);
  addTo(cwHammer, G.cyl(0.022, 0.026, 0.38, 6), mat(0xd97706), { p: [0, 0.1, 0] });
  addTo(cwHammer, G.box(0.16, 0.06, 0.06), mat(0x64748b), { p: [0, 0.3, 0] });
  register("coworker", coworker.root, { focus: [0, 1.4, 0], hit: [1.0, 2.0, 0.9], hitAt: [0, 1.0, 0], stand: [2.4, -3.0], viewR: 3.4 });

  const player = makePerson({ skin: 0xe6b48a, shirt: 0x1d4ed8, pants: 0x3f3f46, hair: 0x1a120c });
  player.root.position.set(0.8, 0.16, 3.6);
  player.root.rotation.y = PI;
  root.add(player.root);
  const playerHat = makeHardHat(0xfacc15);
  const playerGloves = player.arms.map((a) => addTo(a.el, G.sph(0.082, 10, 8), gloveM, { p: [0, -0.29, 0] }));

  // Góc nhìn mặc định theo chỗ đứng: camera sau lưng người chơi, lệch sang bên.
  root.updateMatrixWorld(true);
  const tmp = new THREE.Vector3();
  Object.keys(interactive).forEach((id) => {
    const e = interactive[id];
    if (!e.stand) return;
    e.group.getWorldPosition(tmp);
    let dx = e.stand[0] - tmp.x;
    let dz = e.stand[1] - tmp.z;
    const len = Math.hypot(dx, dz) || 1;
    dx /= len;
    dz /= len;
    const a = 0.42;
    const R = e.viewR * 1.6;
    const rx = dx * Math.cos(a) + dz * Math.sin(a);
    const rz = -dx * Math.sin(a) + dz * Math.cos(a);
    e.view.set(rx * R, 1.4 + R * 0.3, rz * R);
    e.standPos = new THREE.Vector3(e.stand[0], 0.16, e.stand[1]);
    e.lookAt = tmp.clone();
  });
  // Vật treo trên tường / trên cao: nhìn ngang hơn
  // Đối thoại ngang tầm mắt, chừa chỗ cho người chơi đi tới.
  interactive.boss.view.set(2.5, 0.85, 3.9);
  interactive.coworker.view.y = 1.1;
  interactive.clock.view.y = 0.5;
  interactive.firstaid.view.y = 0.7;
  interactive.hook.view.set(3.4, 0.4, 6.0);
  interactive.beam.view.set(-3.0, 2.8, 2.6);

  const baked = bake(stat);
  root.add(baked);

  const goal = player.root.position.clone();
  let faceAt = null;
  const helmetLook = interactive.helmet.lookAt;

  let leak = false;
  let mixerOff = false;
  function setStage(st) {
    st = st || {};
    const on = !!st.helmetOn;
    setHat(player, on ? playerHat : null);
    crateHelmet.visible = !on;
    const gl = !!st.gloves;
    playerGloves.forEach((m) => (m.visible = gl));
    crateGloves.visible = !gl;
    leak = !!st.leak;
    spray.visible = leak;
    mixerOff = !!st.mixerOff;
    smoke.visible = mixerOff;
  }

  const startPos = player.root.position.clone();
  function walkTo(id, instant) {
    const e = interactive[id];
    if (e && e.standPos) {
      goal.copy(e.standPos);
      faceAt = e.lookAt;
    } else {
      goal.copy(startPos);
      faceAt = null;
      if (instant) player.root.rotation.y = PI;
    }
    if (instant) player.root.position.copy(goal);
  }

  return {
    id: "phu-ho",
    root,
    interactive,
    hitboxes,
    speakers: { player, boss, coworker },
    defaultView: { focus: [0.3, 1.0, -1.4], pos: [1.2, 6.4, 9.6] },
    sky: { day: ["#4d9de0", "#dcefff"], sunset: ["#3f3d8f", "#ffb070"] },
    fog: [28, 90],
    setStage,
    walkTo,
    setSunset() {},
    follow() {
      return null;
    },
    update(t, dt, ctx) {
      // Cẩu: quay tới và hạ kiện gạch khi cảnh "Coi chừng đầu" đang mở
      craneK += ((ctx.activeId === "hook" ? 1 : 0) - craneK) * Math.min(1, dt * 0.9);
      const ck = craneK * craneK * (3 - 2 * craneK);
      const osc = Math.sin(t * 0.11) * 0.7 + 0.25;
      jib.rotation.y = osc + (HOOK_ROT - osc) * ck;
      trolley.position.x = 13 + (HOOK_X - 13) * ck;
      hook.position.y = -14.1 + (HOOK_Y + 14.1) * ck;
      hookCable.scale.y = -0.7 - hook.position.y;
      hookCable.position.y = (-0.7 + hook.position.y) / 2;
      hook.rotation.z = Math.sin(t * 0.9) * 0.05;
      hook.rotation.x = Math.cos(t * 0.7) * 0.04;
      if (!mixerOff) drum.rotation.y += dt * 2.2;
      else {
        puffs.forEach((m, i) => {
          const u = (t * 0.45 + i / puffs.length) % 1;
          m.position.set(u * 0.35, u * 1.3, Math.sin(u * 6 + i) * 0.08);
          m.scale.setScalar(0.5 + u * 1.6);
        });
      }
      if (leak) {
        drops.forEach((d) => {
          const u = (t * 1.5 + d.ph) % 1;
          d.m.position.set(d.sx * u, d.h * 4 * u * (1 - u) - 0.16 * u, d.sz * u);
        });
      }
      clouds.forEach((c, i) => {
        c.position.x += dt * (0.25 + i * 0.05);
        if (c.position.x > 40) c.position.x = -40;
      });
      // Người chơi đi tới chỗ đứng
      const p = player.root.position;
      const dx = goal.x - p.x;
      const dz = goal.z - p.z;
      const d = Math.hypot(dx, dz);
      let pm = "idle";
      if (d > 0.05) {
        const step = Math.min(d, dt * 2.6);
        p.x += (dx / d) * step;
        p.z += (dz / d) * step;
        turnTo(player.root, Math.atan2(dx, dz), dt * 10);
        pm = "walk";
      } else if (faceAt) {
        turnTo(player.root, Math.atan2(faceAt.x - p.x, faceAt.z - p.z), dt * 6);
      }
      if (pm !== "walk" && ctx.cheer) pm = "cheer";
      pose(player, pm, t, dt, ctx.talker === "player");

      // Ông chủ: nhìn về phía người chơi, vẫy / chỉ / nói
      let bm = ctx.npc === "wave" || ctx.npc === "cheer" || ctx.npc === "point" ? ctx.npc : "idle";
      if (ctx.npc === "point") {
        const h = helmetLook;
        turnTo(boss.root, Math.atan2(h.x - boss.root.position.x, h.z - boss.root.position.z), dt * 4);
      } else {
        turnTo(boss.root, Math.atan2(p.x - boss.root.position.x, p.z - boss.root.position.z), dt * 3);
      }
      pose(boss, bm, t, dt, ctx.talker === "boss");

      if (ctx.talker === "coworker" || ctx.activeId === "coworker" || ctx.activeId === "beam") {
        turnTo(coworker.root, Math.atan2(p.x - coworker.root.position.x, p.z - coworker.root.position.z), dt * 4);
        pose(coworker, "idle", t, dt, ctx.talker === "coworker");
      } else {
        turnTo(coworker.root, PI, dt * 4);
        pose(coworker, "hammer", t, dt, false);
      }

      crateHelmet.rotation.y = ctx.activeId === "helmet" ? t * 1.4 : crateHelmet.rotation.y;
      interactive.hammer.group.position.y = 1.07 + (ctx.activeId === "hammer" ? 0.05 + Math.sin(t * 4) * 0.03 : 0);
      interactive.drill.group.position.y = 1.05 + (ctx.activeId === "drill" ? 0.05 + Math.sin(t * 4) * 0.03 : 0);
    }
  };
}

/* =====================================================================
   PHỐ — XE ÔM
   ===================================================================== */
const WALLS = ["#f4d35e", "#f7a9a8", "#9ad1d4", "#c7e9b0", "#f1e3c8", "#bcd4f6", "#f6bd60", "#e7e5e4", "#d8b4fe"];
const SHUTTERS = ["#2f6f4e", "#2c5aa0", "#8b3a3a", "#5b6470"];
const AWNINGS = [["#dc2626", "#fef3c7"], ["#1d4ed8", "#e0f2fe"], ["#15803d", "#dcfce7"], ["#ea580c", "#ffedd5"]];
const BIKE_COLORS = [0xb91c1c, 0x111827, 0x1d4ed8, 0xf8fafc, 0x6b7280, 0x7c3aed, 0xea580c, 0x0f766e];

export function buildStreetWorld() {
  reseed(23);
  const root = new THREE.Group();
  const stat = new THREE.Group();
  const { interactive, hitboxes, register } = makeRegistry();
  const dark = mat(0x1f2328);
  const white = mat(0xf1f5f9);
  const concrete = mat(0xb8b5ae);

  // Mặt đường + vỉa hè 4 góc
  const asphalt = noiseTex("#4a5058", ["#3e434a", "#565c65", "#62686f", "#383c42"], 56, 56, 2600, 2);
  addTo(stat, G.plane(170, 170), texMat(asphalt), { r: [-PI / 2, 0, 0], recv: true });
  const tileBase = tileTex("#d8d2c8", "#b3ab9e");
  [
    [3.6, 34, -10.4, 24],
    [-34, -3.6, -10.4, 24],
    [-52, -3.6, -48, -17.6],
    [3.6, 34, -48, -17.6]
  ].forEach(([x0, x1, z0, z1]) => {
    const t = tileBase.clone();
    t.needsUpdate = true;
    t.repeat.set((x1 - x0) / 1.4, (z1 - z0) / 1.4);
    addTo(stat, G.box(x1 - x0, 0.16, z1 - z0), texMat(t), { p: [(x0 + x1) / 2, 0.08, (z0 + z1) / 2], recv: true });
  });
  // bó vỉa
  const curb = mat(0x9ca3af);
  [[3.68, 7, -10.4, 24], [-3.68, 7, -10.4, 24], [-3.68, 7, -48, -17.6], [3.68, 7, -48, -17.6]].forEach(([x, , z0, z1]) => {
    addTo(stat, G.box(0.16, 0.18, z1 - z0), curb, { p: [x, 0.09, (z0 + z1) / 2] });
  });
  [[-10.48, 3.6, 34], [-10.48, -34, -3.6], [-17.52, -52, -3.6], [-17.52, 3.6, 34]].forEach(([z, x0, x1]) => {
    addTo(stat, G.box(x1 - x0, 0.18, 0.16), curb, { p: [(x0 + x1) / 2, 0.09, z] });
  });

  // Vạch sơn
  for (let z = 22; z > -48; z -= 3.6) {
    if (z < -6.5 && z > -21.5) continue;
    addTo(stat, G.box(0.15, 0.02, 1.8), white, { p: [0, 0.012, z] });
  }
  for (let x = -50; x < 34; x += 3.6) {
    if (Math.abs(x) < 7.5) continue;
    addTo(stat, G.box(1.8, 0.02, 0.15), white, { p: [x, 0.012, -14] });
  }
  for (let x = -3.1; x <= 3.2; x += 0.78) {
    addTo(stat, G.box(0.45, 0.02, 1.8), white, { p: [x, 0.014, -9.3] });
    addTo(stat, G.box(0.45, 0.02, 1.8), white, { p: [x, 0.014, -18.7] });
  }
  for (let z = -17.1; z <= -10.8; z += 0.78) {
    addTo(stat, G.box(1.8, 0.02, 0.45), white, { p: [-4.7, 0.014, z] });
    addTo(stat, G.box(1.8, 0.02, 0.45), white, { p: [4.7, 0.014, z] });
  }
  addTo(stat, G.box(3.3, 0.02, 0.3), white, { p: [1.8, 0.014, -7.95] });

  /* ---------- Nhà ống ---------- */
  const facadeMats = new Map();
  const awningMats = new Map();
  function shophouse(x, z, rotY, w, floors, sign, opts) {
    opts = opts || {};
    const g = new THREE.Group();
    g.position.set(x, 0.16, z);
    g.rotation.y = rotY;
    stat.add(g);
    const wall = opts.wall || pick(WALLS);
    const shutter = pick(SHUTTERS);
    const h = floors * 3;
    const d = 8;
    addTo(g, G.box(w, h, d), mat(new THREE.Color(wall).getHex()), { p: [0, h / 2, -d / 2], cast: true, recv: true });
    const fk = wall + floors + shutter;
    if (!facadeMats.has(fk)) facadeMats.set(fk, texMat(facadeTex(wall, floors, shutter)));
    addTo(g, G.plane(w, h), facadeMats.get(fk), { p: [0, h / 2, 0.012] });
    addTo(g, G.box(w, 0.5, 0.25), mat(0xd6d3d1), { p: [0, h + 0.25, -0.12] });
    if (rnd() < 0.6) {
      addTo(g, G.cyl(0.36, 0.36, 1.1, 10), mat(0xe5e7eb, { shiny: 120 }), { p: [(rnd() - 0.5) * (w - 1.2), h + 0.6, -2.2], r: [0, 0, PI / 2] });
      addTo(g, G.box(1.0, 0.25, 0.6), dark, { p: [0, h + 0.12, -2.2] });
    }
    const railM = mat(0x334155);
    for (let f = 1; f < floors; f++) {
      const y = f * 3;
      addTo(g, G.box(w - 0.5, 0.12, 0.7), mat(0xe7e5e4), { p: [0, y, 0.35], cast: true });
      addTo(g, G.box(w - 0.5, 0.05, 0.05), railM, { p: [0, y + 0.62, 0.68] });
      const n = Math.floor((w - 0.5) / 0.28);
      for (let i = 0; i <= n; i++) addTo(g, G.box(0.03, 0.56, 0.03), railM, { p: [-(w - 0.5) / 2 + i * 0.28, y + 0.34, 0.68] });
      if (rnd() < 0.55) {
        const px = (rnd() - 0.5) * (w - 1.4);
        addTo(g, G.box(0.36, 0.26, 0.26), mat(0xb45309), { p: [px, y + 0.19, 0.45] });
        addTo(g, G.ico(0.26, 0), mat(0x2f9e44, { flat: true }), { p: [px, y + 0.5, 0.45] });
      }
    }
    if (opts.awning !== false) {
      const aw = opts.awning || pick(AWNINGS);
      const ak = aw.join();
      if (!awningMats.has(ak)) awningMats.set(ak, texMat(stripeTex(aw[0], aw[1], 8, true)));
      addTo(g, G.box(w - 0.3, 0.05, 1.3), awningMats.get(ak), { p: [0, 2.15, 0.62], r: [0.28, 0, 0], cast: true });
    }
    if (sign) addTo(g, G.box(w - 0.7, 0.55, 0.08), signMat(sign[0], sign[1], sign[2]), { p: [0, 2.62, 0.06] });
    return g;
  }

  // Q1 (phải đường chính, mặt về -X): khách sạn + dãy nhà
  [[7, ["TẠP HÓA", "#fef08a", "#b91c1c"]], [11, ["SỬA XE", "#1d4ed8", "#ffffff"]], [15, ["NHÀ THUỐC", "#16a34a", "#ffffff"]], [19, null]].forEach(([z, s]) =>
    shophouse(7.6, z, -PI / 2, 4, 3 + Math.floor(rnd() * 2), s)
  );
  // Q2 (trái đường chính, mặt về +X)
  [[-4.4, ["BÁNH MÌ", "#f59e0b", "#1a1612"]], [-0.4, null], [3.6, ["PHỞ BÒ", "#b91c1c", "#fde047"]], [7.6, null], [11.6, ["CƠM TẤM", "#0f766e", "#ffffff"]], [15.6, null], [19.6, null]].forEach(([z, s]) =>
    shophouse(-7.6, z, PI / 2, 4, 2 + Math.floor(rnd() * 3), s)
  );
  // Q2 mặt về -Z (bên kia đường ngang)
  [-17.6, -21.6, -25.6, -29.6].forEach((x) => shophouse(x, -6.4, PI, 4, 2 + Math.floor(rnd() * 3), null));
  [17.6, 21.6, 25.6].forEach((x) => shophouse(x, -6.4, PI, 4, 2 + Math.floor(rnd() * 3), null));
  // Q3 (điểm trả khách), mặt về +Z
  [
    [-9.6, ["TIỆM TÓC", "#db2777", "#ffffff"]],
    [-13.6, ["CÀ PHÊ", "#78350f", "#fef3c7"]],
    [-17.6, ["TẠP HÓA", "#fef08a", "#b91c1c"]],
    [-21.6, null],
    [-25.6, ["BÁNH CUỐN", "#ea580c", "#ffffff"]],
    [-29.6, null],
    [-33.6, null]
  ].forEach(([x, s]) => shophouse(x, -21.6, 0, 4, 2 + Math.floor(rnd() * 3), s, x === -13.6 ? { wall: "#f1e3c8", awning: ["#78350f", "#fef3c7"] } : null));
  [9.6, 13.6, 17.6, 21.6, 25.6].forEach((x) => shophouse(x, -21.6, 0, 4, 2 + Math.floor(rnd() * 3), null));
  [-33.6, -37.6, -41.6].forEach((z) => {
    shophouse(-7.6, z, PI / 2, 4, 2 + Math.floor(rnd() * 3), null);
    shophouse(7.6, z, -PI / 2, 4, 2 + Math.floor(rnd() * 3), null);
  });

  // Khách sạn (mặt tiền vẽ riêng)
  const hc = document.createElement("canvas");
  hc.width = 256;
  hc.height = 320;
  const hx = hc.getContext("2d");
  hx.fillStyle = "#f5efe0";
  hx.fillRect(0, 0, 256, 320);
  for (let f = 0; f < 4; f++) {
    for (let i = 0; i < 5; i++) {
      hx.fillStyle = "#1e3a5f";
      hx.fillRect(14 + i * 48, 16 + f * 58, 34, 40);
      hx.fillStyle = "rgba(125,211,252,0.55)";
      hx.fillRect(17 + i * 48, 19 + f * 58, 28, 34);
      hx.fillStyle = "#d6c7a1";
      hx.fillRect(10 + i * 48, 56 + f * 58, 42, 5);
    }
  }
  hx.fillStyle = "#1e293b";
  hx.fillRect(80, 252, 96, 68);
  hx.fillStyle = "rgba(186,230,253,0.7)";
  hx.fillRect(86, 258, 40, 62);
  hx.fillRect(130, 258, 40, 62);
  hx.fillStyle = "#1e3a5f";
  hx.fillRect(14, 262, 50, 40);
  hx.fillRect(192, 262, 50, 40);
  const hotelFront = texMat(toTex(hc));
  addTo(stat, G.box(7, 13.2, 11), mat(0xf5efe0), { p: [11.1, 6.76, -0.5], cast: true, recv: true });
  addTo(stat, G.plane(11, 13.2), hotelFront, { p: [7.59, 6.76, -0.5], r: [0, -PI / 2, 0] });
  addTo(stat, G.box(7.4, 0.5, 11.4), mat(0xd6c7a1), { p: [11.1, 13.6, -0.5] });
  addTo(stat, G.box(2.4, 0.25, 3.8), mat(0x9f1239), { p: [6.4, 3.3, -0.5], cast: true });
  addTo(stat, G.plane(3.6, 0.55), texMat(labelTex("HOTEL", "#9f1239", "#fde68a", 512, 80, 64, false)), { p: [5.19, 3.3, -0.5], r: [0, -PI / 2, 0] });
  [[5.4, -2.2], [5.4, 1.2]].forEach(([x, z]) => addTo(stat, G.cyl(0.08, 0.08, 3.2, 8), mat(0xd4a017, { shiny: 80 }), { p: [x, 1.76, z] }));
  addTo(stat, G.plane(1.8, 2.6), mat(0xb91c1c), { p: [6.6, 0.175, -0.5], r: [-PI / 2, 0, 0] });
  [[6.9, -2.9], [6.9, 1.9]].forEach(([x, z]) => {
    addTo(stat, G.cyl(0.28, 0.22, 0.5, 10), mat(0x78716c), { p: [x, 0.41, z] });
    addTo(stat, G.ico(0.42, 1), mat(0x2f9e44, { flat: true }), { p: [x, 0.95, z] });
  });
  const vSign = labelCanvas("H\nO\nT\nE\nL", "#14532d", "#fef08a", 128, 512, 84, false);
  const vSignM = texMat(toTex(vSign), { emissive: 0xffffff, ei: 0.25 });
  addTo(stat, G.box(0.9, 3.6, 0.2), vSignM, { p: [7.1, 8.5, 4.6] });
  const hotelHit = new THREE.Group();
  hotelHit.position.set(7.6, 0.16, -0.5);
  root.add(hotelHit);
  register("hotel", hotelHit, { focus: [-2.5, 1.85, 0.9], view: [-10.2, 1.5, 1.8], hit: [2.4, 8, 11], hitAt: [1.2, 4, 0] });

  // Cột điện + dây điện chằng chịt
  const poleM = mat(0xb5b0a6);
  const lampMat = mat(0xfff7d6, { emissive: 0xffd27a, ei: 0.05, unique: true });
  const poles = { q1: [], q2: [], q3: [], q4: [] };
  function pole(x, z, list, lampDir) {
    addTo(stat, G.cyl(0.11, 0.17, 8, 4), poleM, { p: [x, 4, z], r: [0, PI / 4, 0], cast: true });
    addTo(stat, G.box(1.4, 0.1, 0.1), poleM, { p: [x, 7.2, z], r: [0, list === poles.q3 || list === poles.q4 ? 0 : PI / 2, 0] });
    if (rnd() < 0.35) addTo(stat, G.cyl(0.25, 0.25, 0.7, 8), mat(0x6b7280), { p: [x + 0.3, 6.1, z] });
    if (lampDir) {
      addTo(stat, G.box(Math.abs(lampDir[0]) * 1.2 + 0.06, 0.06, Math.abs(lampDir[1]) * 1.2 + 0.06), dark, { p: [x + lampDir[0] * 0.6, 6.4, z + lampDir[1] * 0.6] });
      addTo(stat, G.box(0.45, 0.12, 0.28), dark, { p: [x + lampDir[0] * 1.2, 6.35, z + lampDir[1] * 1.2] });
      addTo(stat, G.box(0.36, 0.04, 0.2), lampMat, { p: [x + lampDir[0] * 1.2, 6.28, z + lampDir[1] * 1.2] });
    }
    list.push([x, z]);
  }
  [13, 5, -4].forEach((z, i) => pole(4.05, z, poles.q1, i % 2 ? null : [-1, 0]));
  [16, 8, 0, -6].forEach((z, i) => pole(-4.05, z, poles.q2, i % 2 ? [1, 0] : null));
  [-10, -18, -26, -34].forEach((x, i) => pole(x, -18.05, poles.q3, i % 2 ? null : [0, 1]));
  [10, 18, 26].forEach((x) => pole(x, -18.05, poles.q4, null));
  const spans = [];
  Object.keys(poles).forEach((k) => {
    const list = poles[k];
    for (let i = 0; i < list.length - 1; i++) {
      const a = list[i];
      const b = list[i + 1];
      [7.15, 6.9, 6.6, 6.25, 6.0].forEach((h, j) => {
        const o = (j - 2) * 0.08;
        spans.push([[a[0] + o, h, a[1] + o], [b[0] + o, h + (rnd() - 0.5) * 0.2, b[1] + o], 0.3 + rnd() * 0.5]);
      });
    }
    list.forEach(([x, z]) => {
      const toFacade = k === "q1" ? [7.6, z + (rnd() - 0.5) * 2] : k === "q2" ? [-7.6, z + (rnd() - 0.5) * 2] : [x + (rnd() - 0.5) * 2, -21.6];
      spans.push([[x, 6.3, z], [toFacade[0], 4.6, toFacade[1]], 0.25]);
      spans.push([[x, 6.0, z], [toFacade[0] + 0.3, 5.0, toFacade[1] + 0.4], 0.35]);
    });
  });
  spans.push([[4.05, 6.9, -4], [-4.05, 6.8, -6], 0.6]);
  spans.push([[4.05, 6.6, -4], [-4.05, 6.5, -6], 0.8]);
  spans.push([[-4.05, 6.9, -6], [-10, 6.9, -18.05], 0.5]);
  stat.add(makeWires(spans, 0x1f1f1f));

  // Cây xanh gốc quét vôi trắng
  [[4.7, 9], [4.7, 17], [-4.7, -2.2], [-4.7, 6], [-4.7, 14], [-20, -18.5], [-27.5, -18.5], [-33, -18.5], [12, -18.5], [20, -18.5], [11, -9.5], [16, -9.5], [-12, -9.5], [-22, -9.5], [-30, -9.5], [4.8, -36], [-4.8, -32]].forEach(([x, z]) => {
    const t = makeTree(0.9 + rnd() * 0.35, true);
    t.position.set(x, 0.16, z);
    t.rotation.y = rnd() * PI;
    stat.add(t);
  });

  // Xe máy đậu trên vỉa hè
  const parked = [[-6.3, -3.4, -PI / 2], [-6.3, -2.6, -PI / 2], [-6.3, 1.0, -PI / 2], [-6.3, 1.8, -PI / 2], [-6.3, 8.4, -PI / 2], [-6.3, 9.2, -PI / 2], [-6.3, 12.8, -PI / 2], [6.3, 6.2, PI / 2], [6.3, 7.0, PI / 2], [6.3, 10.4, PI / 2], [6.3, 14.6, PI / 2], [-17.0, -20.3, PI], [-17.8, -20.3, PI], [-21.6, -20.3, PI], [-26.2, -20.3, PI], [13, -20.3, PI], [13.8, -20.3, PI]];
  parked.forEach(([x, z, r]) => {
    const b = makeBike(pick(BIKE_COLORS));
    b.group.position.set(x, 0.16, z);
    b.group.rotation.y = r + (rnd() - 0.5) * 0.25;
    stat.add(b.group);
  });

  // Quán phở vỉa hè: bàn thấp, ghế nhựa, xe đẩy, khách ngồi ăn
  function stall(cx, cz, rot, seated) {
    const g = new THREE.Group();
    g.position.set(cx, 0.16, cz);
    g.rotation.y = rot;
    stat.add(g);
    addTo(g, G.box(0.9, 0.05, 0.6), mat(0xe5e7eb, { shiny: 80 }), { p: [0, 0.5, 0] });
    [[-0.4, -0.25], [0.4, -0.25], [-0.4, 0.25], [0.4, 0.25]].forEach(([x, z]) => addTo(g, G.box(0.04, 0.48, 0.04), dark, { p: [x, 0.25, z] }));
    addTo(g, G.cyl(0.09, 0.07, 0.08, 10), white, { p: [-0.18, 0.56, 0] });
    addTo(g, G.cyl(0.09, 0.07, 0.08, 10), white, { p: [0.2, 0.56, 0.05] });
    [[-0.75, 0, PI / 2], [0.75, 0, -PI / 2], [0, -0.62, 0], [0, 0.62, PI]].forEach(([x, z, r], i) => {
      const s = makeStool(i % 2 ? 0x2563eb : 0xdc2626);
      s.position.set(x, 0, z);
      g.add(s);
      if (i < seated) {
        const pp = makePerson({ skin: pick([0xe6b48a, 0xd9a066, 0xc98f5e]), shirt: pick([0xf8fafc, 0x64748b, 0xfbbf24, 0x0ea5e9, 0xa21caf]), pants: pick([0x1f2937, 0x334155, 0x78716c]) });
        freezePose(pp, "sit");
        pp.root.position.set(x, 0.39 - HIP + 0.12, z);
        pp.root.rotation.y = r;
        pp.root.scale.setScalar(0.92);
        g.add(pp.root);
      }
    });
    return g;
  }
  stall(-5.4, 3.6, 0, 2);
  const cart = new THREE.Group();
  cart.position.set(-6.7, 0.16, 5.3);
  stat.add(cart);
  addTo(cart, G.box(1.2, 0.85, 0.6), mat(0x60a5fa, { opacity: 0.85 }), { p: [0, 0.75, 0] });
  addTo(cart, G.box(1.24, 0.08, 0.64), dark, { p: [0, 0.32, 0] });
  addTo(cart, G.cyl(0.3, 0.3, 0.45, 12), mat(0xd1d5db, { shiny: 100 }), { p: [0.3, 1.4, 0] });
  addTo(cart, G.box(1.2, 0.3, 0.02), texMat(labelTex("PHỞ", "#fef08a", "#b91c1c", 256, 64, 48, false)), { p: [0, 0.95, 0.31] });
  stall(-16.2, -20.0, PI / 2, 1);

  // Mây, thành phố xa
  const clouds = [makeCloud(-16, 17, -40, 2.2), makeCloud(10, 19, -46, 2.6), makeCloud(26, 16, -28, 1.8), makeCloud(-30, 18, 0, 2)];
  clouds.forEach((c) => root.add(c));
  for (let i = 0; i < 18; i++) {
    const w = 5 + rnd() * 6;
    const h = 10 + rnd() * 26;
    addTo(stat, G.box(w, h, w), mat(pick([0xcbd5e1, 0xb8c4d6, 0xd6d3d1, 0xc7d2fe])), { p: [-60 + i * 7 + rnd() * 3, h / 2, -62 - rnd() * 12] });
  }
  for (let i = 0; i < 8; i++) {
    const h = 10 + rnd() * 18;
    addTo(stat, G.box(6, h, 6), mat(pick([0xcbd5e1, 0xd6d3d1])), { p: [pick([-1, 1]) * (40 + rnd() * 12), h / 2, -40 + i * 9] });
  }

  /* ---------- VẬT CHẠM ĐƯỢC ---------- */
  // Đèn giao thông góc ngã tư
  const tl = new THREE.Group();
  tl.position.set(4.2, 0.16, -9.9);
  root.add(tl);
  addTo(tl, G.cyl(0.1, 0.13, 5.2, 10), dark, { p: [0, 2.6, 0], cast: true });
  addTo(tl, G.box(2.6, 0.12, 0.12), dark, { p: [-1.3, 5.0, 0] });
  addTo(tl, G.box(0.42, 1.2, 0.34), mat(0x111827), { p: [-2.4, 4.45, 0], cast: true });
  addTo(tl, G.box(0.3, 0.8, 0.26), mat(0x111827), { p: [0, 2.6, 0.18] });
  const lampR = new THREE.MeshBasicMaterial({ color: 0xff3b30 });
  const lampY = new THREE.MeshBasicMaterial({ color: 0x4a3a10 });
  const lampG = new THREE.MeshBasicMaterial({ color: 0x0f3a1f });
  [[lampR, 4.82], [lampY, 4.45], [lampG, 4.08]].forEach(([m, y]) => {
    addTo(tl, G.sph(0.13, 12, 8), m, { p: [-2.4, y, 0.15], s: [1, 1, 0.5] });
    addTo(tl, G.box(0.34, 0.05, 0.16), mat(0x111827), { p: [-2.4, y + 0.15, 0.22] });
  });
  [[lampR, 2.82], [lampY, 2.6], [lampG, 2.38]].forEach(([m, y]) => addTo(tl, G.sph(0.08, 10, 6), m, { p: [0, y, 0.32], s: [1, 1, 0.5] }));
  register("traffic", tl, { bake: true, focus: [-2.2, 2.4, 1.6], view: [-1.4, 1.6, 9.0], hit: [3.4, 5.6, 1.2], hitAt: [-1.3, 2.8, 0] });

  // Mũi tên sơn trên đường + mũi tên xanh nổi
  const arrowG = new THREE.Group();
  arrowG.position.set(1.8, 0.02, -3.0);
  root.add(arrowG);
  addTo(arrowG, G.box(0.35, 0.02, 1.4), white, { p: [0, 0, 0.4] });
  addTo(arrowG, G.cone(0.5, 0.9, 3), white, { p: [0, 0, -0.7], r: [-PI / 2, 0, 0], s: [1, 1, 0.04] });
  const floatArrow = new THREE.Group();
  floatArrow.position.y = 1.0;
  arrowG.add(floatArrow);
  const greenGlow = mat(0x22c55e, { emissive: 0x16a34a, ei: 0.7 });
  addTo(floatArrow, G.box(0.4, 0.12, 1.1), greenGlow, { p: [0, 0, 0.35], cast: true });
  addTo(floatArrow, G.cone(0.55, 0.8, 4), greenGlow, { p: [0, 0, -0.55], r: [-PI / 2, 0, PI / 4], s: [1, 1, 0.25] });
  register("straight", arrowG, { bake: true, keep: [floatArrow], focus: [0, 0.6, 0], view: [-1.8, 3.4, 7.2], hit: [1.6, 1.6, 2.6], hitAt: [0, 0.6, 0] });

  // Biển STOP ở điểm trả khách
  const stopG = new THREE.Group();
  stopG.position.set(-13.2, 0.16, -18.0);
  root.add(stopG);
  addTo(stopG, G.cyl(0.05, 0.05, 2.3, 8), mat(0xd1d5db, { shiny: 80 }), { p: [0, 1.15, 0], cast: true });
  const oc = document.createElement("canvas");
  oc.width = 192;
  oc.height = 192;
  const ox = oc.getContext("2d");
  ox.fillStyle = "#ffffff";
  ox.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = PI / 8 + (i * PI) / 4;
    ox.lineTo(96 + Math.cos(a) * 94, 96 + Math.sin(a) * 94);
  }
  ox.fill();
  ox.fillStyle = "#dc2626";
  ox.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = PI / 8 + (i * PI) / 4;
    ox.lineTo(96 + Math.cos(a) * 84, 96 + Math.sin(a) * 84);
  }
  ox.fill();
  ox.fillStyle = "#ffffff";
  ox.font = "900 56px system-ui, Arial, sans-serif";
  ox.textAlign = "center";
  ox.textBaseline = "middle";
  ox.fillText("STOP", 96, 100);
  const stopM = texMat(toTex(oc), { alphaTest: 0.5 });
  addTo(stopG, G.plane(0.85, 0.85), stopM, { p: [0.06, 2.15, 0], r: [0, PI / 2, 0] });
  addTo(stopG, G.plane(0.85, 0.85), stopM, { p: [0.05, 2.15, 0], r: [0, -PI / 2, 0] });
  register("stop", stopG, { bake: true, focus: [0, 1.5, 0], view: [6.4, 1.6, 4.2], hit: [1.4, 2.8, 1.4], hitAt: [0, 1.4, 0] });

  // Bảng QR trước quán cà phê
  const qrG = new THREE.Group();
  qrG.position.set(-14.9, 0.16, -18.5);
  qrG.rotation.y = 0.35;
  root.add(qrG);
  addTo(qrG, G.box(0.06, 1.0, 0.06), dark, { p: [-0.25, 0.5, -0.05], r: [0.15, 0, 0] });
  addTo(qrG, G.box(0.06, 1.0, 0.06), dark, { p: [0.25, 0.5, -0.05], r: [0.15, 0, 0] });
  addTo(qrG, G.box(0.66, 0.86, 0.04), mat(0x1d4ed8), { p: [0, 1.05, 0], r: [-0.15, 0, 0], cast: true });
  addTo(qrG, G.plane(0.5, 0.5), texMat(qrTex()), { p: [0, 1.0, 0.03], r: [-0.15, 0, 0] });
  addTo(qrG, G.plane(0.56, 0.12), texMat(labelTex("QUÉT MÃ", "#1d4ed8", "#ffffff", 256, 56, 40, false)), { p: [0, 1.38, 0.08], r: [-0.15, 0, 0] });
  register("qr", qrG, { bake: true, focus: [0, 1.0, 0], view: [2.6, 1.5, 4.6], hit: [1.1, 1.8, 1], hitAt: [0, 0.9, 0] });

  // Ghế nhựa + mũ bảo hiểm cho khách
  const stoolG = new THREE.Group();
  stoolG.position.set(4.3, 0.16, 2.8);
  root.add(stoolG);
  stoolG.add(makeStool(0xdc2626));
  const stoolHelmet = makeBikeHelmet(0x2563eb);
  stoolHelmet.position.set(0, 0.55, 0);
  stoolHelmet.scale.setScalar(1.2);
  stoolG.add(stoolHelmet);
  register("helmet", stoolG, { bake: true, keep: [stoolHelmet], focus: [0, 0.7, 0], view: [-3.8, 2.2, 2.4], hit: [1.0, 1.2, 1.0], hitAt: [0, 0.5, 0] });

  /* ---------- Xe của bạn + tài xế + khách ---------- */
  const bike = makeBike(0x15803d);
  const bikeG = bike.group;
  root.add(bikeG);
  const driver = makePerson({ skin: 0xc98f5e, shirt: 0x16a34a, pants: 0x1f2937, hat: "bike", hatColor: 0x15803d });
  driver.root.position.set(0, bike.seatY - HIP + 0.02, -0.06);
  bikeG.add(driver.root);
  // Bảng giá treo bên hông trái
  const priceG = new THREE.Group();
  priceG.position.set(0.235, 0.7, -0.3);
  bikeG.add(priceG);
  addTo(priceG, G.plane(0.7, 0.4), texMat(labelTex("XE ÔM\n50,000đ", "#fde047", "#1a1612", 256, 148, 50)), { r: [0, PI / 2, 0] });
  register("price", priceG, { focus: [0.05, 0.1, 0], view: [3.6, 1.4, 1.2], viewLocal: true, hit: [0.5, 0.7, 1.0], hitAt: [0.15, 0, 0] });
  register("bike", bikeG, { focus: [0, 1.0, 0], view: [3.4, 2.0, 3.8], viewLocal: true, hit: [1.0, 1.6, 2.2], hitAt: [0, 0.8, 0] });

  const tourist = makePerson({ skin: 0xf5d0b5, shirt: 0xef4444, pants: 0xd6c7a1, shorts: true, backpack: 0xf59e0b, hair: 0xc2873e, cap: 0x0ea5e9, glasses: true, beard: true });
  root.add(tourist.root);
  const touristHelmet = makeBikeHelmet(0x2563eb);
  // Điện thoại bản đồ trên tay trái khách
  const phone = new THREE.Group();
  phone.position.set(0, -0.02, 0.06);
  phone.rotation.x = -0.9;
  phone.scale.setScalar(1.6);
  tourist.arms[0].grip.add(phone);
  addTo(phone, G.box(0.1, 0.18, 0.012), mat(0x111827), {});
  const mc = document.createElement("canvas");
  mc.width = 96;
  mc.height = 160;
  const mx = mc.getContext("2d");
  mx.fillStyle = "#e0f2fe";
  mx.fillRect(0, 0, 96, 160);
  mx.strokeStyle = "#ffffff";
  mx.lineWidth = 10;
  mx.beginPath();
  mx.moveTo(48, 0);
  mx.lineTo(48, 160);
  mx.moveTo(0, 70);
  mx.lineTo(96, 70);
  mx.stroke();
  mx.strokeStyle = "#2563eb";
  mx.lineWidth = 6;
  mx.beginPath();
  mx.moveTo(48, 150);
  mx.lineTo(48, 70);
  mx.lineTo(12, 70);
  mx.stroke();
  mx.fillStyle = "#dc2626";
  mx.beginPath();
  mx.arc(14, 60, 9, 0, PI * 2);
  mx.fill();
  addTo(phone, G.plane(0.088, 0.16), texMat(toTex(mc), { emissive: 0xffffff, ei: 0.35 }), { p: [0, 0, 0.007] });
  register("map", phone, { focus: [0, 0, 0], view: [-2.6, 0.9, 1.8], hit: [0.4, 0.45, 0.35] });
  register("tourist", tourist.root, { focus: [0, 1.3, 0], view: [1.6, 1.6, 5.0], viewLocal: true, hit: [0.9, 1.9, 0.8], hitAt: [0, 0.95, 0] });

  // Đường xe chạy: khách sạn -> đèn đỏ -> rẽ trái -> quán cà phê
  const pathPts = [[2.8, 1.8], [2.5, -0.6], [1.8, -3.5], [1.8, -6.9], [1.65, -10.4], [0.7, -13.4], [-1.6, -15.3], [-4.5, -15.8], [-8.0, -15.8], [-10.6, -16.0], [-12.0, -16.45]];
  const curve = new THREE.CatmullRomCurve3(pathPts.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, "centripetal");
  const curveLen = curve.getLength();
  function nearestU(pt) {
    let best = 0;
    let bd = 1e9;
    const v = new THREE.Vector3();
    for (let i = 0; i <= 600; i++) {
      curve.getPointAt(i / 600, v);
      const d = Math.hypot(v.x - pt[0], v.z - pt[1]);
      if (d < bd) {
        bd = d;
        best = i / 600;
      }
    }
    return best;
  }
  const U = { hotel: 0, light: nearestU(pathPts[3]), turn: nearestU(pathPts[6]), road: nearestU(pathPts[8]), dest: 1 };
  let curU = 0;
  let tgtU = 0;
  let speed = 0;
  let prevYaw = PI;
  let lean = 0;
  const pv = new THREE.Vector3();
  const tv = new THREE.Vector3();
  function placeBike(dt) {
    curve.getPointAt(curU, pv);
    curve.getTangentAt(Math.min(0.999, Math.max(0.001, curU)), tv);
    bikeG.position.set(pv.x, 0, pv.z);
    const yaw = Math.atan2(tv.x, tv.z);
    let dy = yaw - prevYaw;
    while (dy > PI) dy -= PI * 2;
    while (dy < -PI) dy += PI * 2;
    prevYaw = yaw;
    const targetLean = dt ? Math.max(-0.3, Math.min(0.3, (-dy / dt) * 0.18 * Math.min(1, speed / 3))) : 0;
    lean += (targetLean - lean) * Math.min(1, (dt || 1) * 5);
    bikeG.rotation.set(0, yaw, lean);
  }
  placeBike(0);

  // Xe chạy qua lại (đã gộp, không chạm vào nhau)
  const traffic = [];
  function ambient(kind, color, lane) {
    const g = new THREE.Group();
    if (kind === "car") {
      const body = mat(color, { shiny: 60 });
      addTo(g, G.box(1.7, 0.6, 3.8), body, { p: [0, 0.6, 0], cast: true });
      addTo(g, G.box(1.5, 0.55, 2.0), mat(0x1e3a5f, { shiny: 90 }), { p: [0, 1.15, -0.2], cast: true });
      addTo(g, G.box(1.52, 0.08, 2.02), body, { p: [0, 1.45, -0.2] });
      [[-0.8, 1.2], [0.8, 1.2], [-0.8, -1.2], [0.8, -1.2]].forEach(([x, z]) => addTo(g, G.cyl(0.32, 0.32, 0.22, 12), dark, { p: [x, 0.32, z], r: [0, 0, PI / 2] }));
      addTo(g, G.box(1.4, 0.12, 0.05), mat(0xfef9c3, { emissive: 0xfde68a, ei: 0.6 }), { p: [0, 0.7, 1.91] });
    } else {
      const b = makeBike(color);
      g.add(b.group);
      const r = makePerson({ skin: pick([0xe6b48a, 0xd9a066, 0xc98f5e]), shirt: pick([0xf8fafc, 0x64748b, 0xfbbf24, 0x0ea5e9, 0xa21caf, 0x16a34a]), pants: 0x1f2937, hat: "bike", hatColor: pick([0xdc2626, 0xf8fafc, 0x1d4ed8, 0xfacc15]) });
      freezePose(r, "ride");
      r.root.position.set(0, b.seatY - HIP + 0.02, -0.06);
      g.add(r.root);
    }
    const baked = bake(g);
    hitboxes.push(addHitbox(baked, "street", kind === "car" ? [2, 2, 4.2] : [1, 2, 2.2], [0, 1, 0]));
    root.add(baked);
    traffic.push(Object.assign({ obj: baked }, lane));
  }
  ambient("bike", 0xb91c1c, { axis: "z", fixed: -1.8, from: -50, to: 24, pos: -30, v: 5.2, rot: 0 });
  ambient("car", 0xf8fafc, { axis: "z", fixed: -1.9, from: -50, to: 24, pos: -5, v: 5.2, rot: 0 });
  ambient("bike", 0x1d4ed8, { axis: "z", fixed: -1.6, from: -50, to: 24, pos: 18, v: 5.2, rot: 0 });
  ambient("bike", 0x111827, { axis: "x", fixed: -12.2, from: -54, to: 36, pos: -40, v: 5.8, rot: PI / 2 });
  ambient("bike", 0x7c3aed, { axis: "x", fixed: -12.3, from: -54, to: 36, pos: 4, v: 5.8, rot: PI / 2 });

  // Ổ gà sau khúc rẽ, có cọc tiêu và biển "CHẠY CHẬM"
  const holeG = new THREE.Group();
  holeG.position.set(-6.8, 0, -14.85);
  root.add(holeG);
  addTo(holeG, G.cyl(0.5, 0.44, 0.03, 12), mat(0x2b2724), { p: [0, 0.012, 0], s: [1, 1, 0.7] });
  addTo(holeG, G.cyl(0.36, 0.36, 0.02, 12), mat(0x5b7c8f, { shiny: 120, opacity: 0.85 }), { p: [0.05, 0.026, 0], s: [1, 1, 0.65] });
  [[0.6, 0.6], [-0.7, 0.45], [0.75, -0.5], [-0.55, -0.6]].forEach(([x, z]) => {
    const c = makeCone();
    c.position.set(x, 0, z);
    holeG.add(c);
  });
  const slowSign = new THREE.Group();
  slowSign.position.set(0.1, 0, 0.75);
  holeG.add(slowSign);
  const slowM = texMat(labelTex("CHẠY\nCHẬM", "#facc15", "#1a1612", 192, 256, 50));
  [-1, 1].forEach((s) => addTo(slowSign, G.box(0.5, 0.7, 0.03), slowM, { p: [0, 0.34, 0.12 * s], r: [0.2 * s, s > 0 ? 0 : PI, 0], cast: true }));
  register("hole", holeG, { bake: true, focus: [0, 0.3, 0], view: [2.4, 2.4, 4.4], hit: [2.0, 1.2, 2.0], hitAt: [0, 0.4, 0] });
  const streetHit = new THREE.Group();
  streetHit.position.set(-1.8, 0, 8);
  root.add(streetHit);
  register("street", streetHit, { focus: [0, 1.0, -4], view: [-5.5, 2.6, 6.5] });

  const baked = bake(stat);
  root.add(baked);

  const HOTEL_SPOT = { p: [5.0, 0.16, 0.6], r: -PI / 2 };
  const DEST_SPOT = { p: [-11.4, 0.16, -18.5], r: 0.1 };
  let pax = false;
  let touristAt = "hotel";

  function setStage(st, animate) {
    st = st || { bike: "hotel", pax: false, helmet: false };
    tgtU = U[st.bike] != null ? U[st.bike] : 0;
    if (!animate) {
      curU = tgtU;
      speed = 0;
      placeBike(0);
    }
    // Dòng xe: lúc chờ đèn đỏ thì nhìn ngã tư, còn lại nhìn đoạn trước khách sạn
    if (st.bike === "light") {
      streetHit.position.set(1.8, 0, -9);
      interactive.street.focus.set(0, 1.4, 0);
      interactive.street.view.set(-6.0, 5.1, 9.5);
    } else {
      streetHit.position.set(-1.8, 0, 8);
      interactive.street.focus.set(0, 1.0, -4);
      interactive.street.view.set(-5.5, 2.6, 6.5);
    }
    // wait: khách còn trong khách sạn, chưa ra
    tourist.root.visible = !st.wait;
    setHat(tourist, st.helmet ? touristHelmet : null);
    stoolHelmet.visible = !st.helmet;
    pax = !!st.pax;
    if (pax) {
      if (tourist.root.parent !== bikeG) bikeG.add(tourist.root);
      tourist.root.position.set(0, bike.seatY - HIP + 0.05, bike.paxZ);
      tourist.root.rotation.set(0, 0, 0);
      tourist.holdLeft = false;
      phone.visible = false;
      // Khách ngồi sau: nhìn chéo từ hông sau để tài xế không che khách
      interactive.tourist.view.set(4.4, 1.5, 1.2);
    } else {
      if (tourist.root.parent !== root) root.add(tourist.root);
      const spot = st.bike === "hotel" ? HOTEL_SPOT : DEST_SPOT;
      touristAt = st.bike === "hotel" ? "hotel" : "dest";
      tourist.root.position.set(spot.p[0], spot.p[1], spot.p[2]);
      tourist.root.rotation.set(0, spot.r, 0);
      tourist.holdLeft = touristAt === "hotel";
      phone.visible = touristAt === "hotel";
      // Ở khách sạn nhìn từ phía bắc để xe không che khách; ở quán thì ngược lại.
      interactive.tourist.view.set(touristAt === "hotel" ? -1.8 : 1.6, 1.6, 5.0);
    }
  }
  setStage(null, false);

  function moving() {
    return Math.abs(tgtU - curU) > 0.0005;
  }

  return {
    id: "xe-om",
    root,
    interactive,
    hitboxes,
    speakers: { player: driver, tourist },
    get defaultView() {
      if (tgtU > U.road - 0.001) return { focus: [-11.5, 1.0, -16.5], pos: [-5.0, 6.0, -6.8] };
      if (tgtU > U.light + 0.001) return { focus: [-4.0, 1.0, -15.2], pos: [1.8, 6.0, -6.4] };
      if (tgtU > U.hotel + 0.001) return { focus: [1.8, 1.4, -9.0], pos: [-4.2, 6.5, 0.5] };
      return { focus: [2.4, 1.2, -0.6], pos: [-4.4, 5.2, 9.2] };
    },
    sky: { day: ["#3f8fd8", "#d9efff"], sunset: ["#40368a", "#ff9d5c"] },
    fog: [30, 95],
    setStage,
    walkTo() {},
    setSunset(on) {
      lampMat.emissiveIntensity = on ? 1.8 : 0.05;
      vSignM.emissiveIntensity = on ? 0.9 : 0.25;
    },
    follow(out) {
      if (!moving()) return null;
      out.set(bikeG.position.x, 1.1, bikeG.position.z);
      return bikeG.rotation.y;
    },
    update(t, dt, ctx) {
      // Xe của bạn chạy theo đường
      const distLeft = (tgtU - curU) * curveLen;
      if (Math.abs(distLeft) > 0.02) {
        const want = Math.min(4.2, Math.abs(distLeft) * 1.4 + 0.4);
        speed += (want - speed) * Math.min(1, dt * 1.6);
        const step = Math.min(Math.abs(distLeft), speed * dt) * Math.sign(distLeft);
        curU += step / curveLen;
        bike.wheels.forEach((w) => (w.rotation.x += step / 0.36));
        placeBike(dt);
      } else {
        if (curU !== tgtU) {
          curU = tgtU;
          placeBike(dt);
        }
        speed = 0;
        lean *= 0.9;
        bikeG.rotation.z = lean;
      }
      // Đèn: đỏ khi chờ ở ngã tư, xanh khi được đi
      const green = tgtU > U.light + 0.001;
      lampR.color.setHex(green ? 0x4a1210 : 0xff3b30);
      lampG.color.setHex(green ? 0x22e06b : 0x0f3a1f);
      // Xe cộ chạy vòng
      traffic.forEach((c) => {
        c.pos += c.v * dt;
        if (c.pos > c.to) c.pos = c.from;
        if (c.axis === "z") c.obj.position.set(c.fixed, 0, c.pos);
        else c.obj.position.set(c.pos, 0, c.fixed);
        c.obj.rotation.y = c.rot;
      });
      clouds.forEach((c, i) => {
        c.position.x += dt * (0.25 + i * 0.05);
        if (c.position.x > 45) c.position.x = -45;
      });
      floatArrow.visible = ctx.activeId === "straight" && !moving() && curU < U.light;
      floatArrow.position.y = 1.0 + Math.sin(t * 4) * 0.12;
      pose(driver, "ride", t, dt, ctx.talker === "player");
      let tm = "idle";
      if (pax) tm = "sit";
      else if (ctx.npc === "wave") tm = "wave";
      else if (ctx.cheer) tm = "cheer";
      pose(tourist, tm, t, dt, ctx.talker === "tourist");
      if (pax) {
        tourist.arms.forEach((a) => {
          a.sh.rotation.x = -0.75;
          a.el.rotation.x = -0.5;
        });
      }
      stoolHelmet.rotation.y = ctx.activeId === "helmet" ? t * 1.4 : stoolHelmet.rotation.y;
    }
  };
}
