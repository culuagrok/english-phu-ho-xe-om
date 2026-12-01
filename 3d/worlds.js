/* Dựng 2 thế giới 3D low-poly bằng Three.js thuần: Công trường (Phụ hồ) và Đường phố (Xe ôm). */

function makeLabelTexture(text, bg, fg, w, h, fontSize) {
  const c = document.createElement("canvas");
  c.width = w || 256;
  c.height = h || 96;
  const ctx = c.getContext("2d");
  ctx.fillStyle = bg || "#fffdf8";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = "#1a1612";
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, c.width - 8, c.height - 8);
  ctx.fillStyle = fg || "#1a1612";
  ctx.font = "800 " + (fontSize || 42) + "px system-ui, Segoe UI, Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, c.width / 2, c.height / 2 + 2);
  return c;
}

function makeQrTexture() {
  const c = document.createElement("canvas");
  c.width = 192;
  c.height = 192;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 192, 192);
  ctx.fillStyle = "#111111";
  const drawFinder = (x, y) => {
    ctx.fillRect(x, y, 42, 42);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x + 6, y + 6, 30, 30);
    ctx.fillStyle = "#111111";
    ctx.fillRect(x + 12, y + 12, 18, 18);
  };
  drawFinder(14, 14);
  drawFinder(136, 14);
  drawFinder(14, 136);
  const pattern = [
    [66, 20], [84, 20], [102, 20], [72, 38], [96, 38], [114, 38],
    [20, 70], [44, 70], [68, 70], [92, 70], [116, 70], [140, 70], [160, 70],
    [32, 92], [56, 92], [86, 92], [110, 92], [146, 92],
    [20, 114], [48, 114], [74, 114], [98, 114], [126, 114], [156, 114],
    [72, 140], [96, 140], [124, 140], [150, 140],
    [84, 160], [110, 160], [138, 160], [160, 160]
  ];
  pattern.forEach(([px, py]) => ctx.fillRect(px, py, 14, 14));
  return c;
}

function makeCharacter(THREE, opts) {
  const g = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: opts.skin || 0xf1c29b, roughness: 0.75 });
  const shirt = new THREE.MeshStandardMaterial({ color: opts.shirt || 0x2563eb, roughness: 0.7 });
  const pants = new THREE.MeshStandardMaterial({ color: opts.pants || 0x1e293b, roughness: 0.8 });
  const shoe = new THREE.MeshStandardMaterial({ color: 0x1f1916, roughness: 0.85 });

  // Legs
  const legGeo = new THREE.BoxGeometry(0.24, 0.72, 0.24);
  const leftLeg = new THREE.Mesh(legGeo, pants);
  leftLeg.position.set(-0.15, 0.38, 0);
  leftLeg.castShadow = true;
  const rightLeg = new THREE.Mesh(legGeo, pants);
  rightLeg.position.set(0.15, 0.38, 0);
  rightLeg.castShadow = true;
  g.add(leftLeg, rightLeg);

  // Shoes
  const shoeGeo = new THREE.BoxGeometry(0.26, 0.14, 0.34);
  const lShoe = new THREE.Mesh(shoeGeo, shoe);
  lShoe.position.set(-0.15, 0.07, 0.04);
  const rShoe = new THREE.Mesh(shoeGeo, shoe);
  rShoe.position.set(0.15, 0.07, 0.04);
  g.add(lShoe, rShoe);

  // Torso
  const body = new THREE.Group();
  body.position.set(0, 0.74, 0);
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.74, 0.34), shirt);
  torso.position.y = 0.37;
  torso.castShadow = true;
  body.add(torso);

  if (opts.vest) {
    const vestMat = new THREE.MeshStandardMaterial({ color: opts.vest, roughness: 0.6 });
    const vest = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.62, 0.36), vestMat);
    vest.position.y = 0.39;
    body.add(vest);
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0x423805, roughness: 0.4 });
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.67, 0.08, 0.38), stripeMat);
    stripe.position.y = 0.28;
    body.add(stripe);
  }

  if (opts.backpack) {
    const pack = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.56, 0.24),
      new THREE.MeshStandardMaterial({ color: opts.backpack, roughness: 0.7 })
    );
    pack.position.set(0, 0.4, -0.26);
    pack.castShadow = true;
    body.add(pack);
  }

  // Arms
  const armGeo = new THREE.BoxGeometry(0.2, 0.64, 0.2);
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.42, 0.66, 0);
  const leftArm = new THREE.Mesh(armGeo, shirt);
  leftArm.position.y = -0.26;
  leftArm.castShadow = true;
  leftArmPivot.add(leftArm);
  body.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.42, 0.66, 0);
  const rightArm = new THREE.Mesh(armGeo, shirt);
  rightArm.position.y = -0.26;
  rightArm.castShadow = true;
  rightArmPivot.add(rightArm);
  body.add(rightArmPivot);

  // Head
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.96, 0);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.44, 0.44), skin);
  head.castShadow = true;
  headGroup.add(head);

  // Eyes
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1a1612 });
  const eyeGeo = new THREE.BoxGeometry(0.06, 0.06, 0.03);
  const lEye = new THREE.Mesh(eyeGeo, eyeMat);
  lEye.position.set(-0.1, 0.04, 0.22);
  const rEye = new THREE.Mesh(eyeGeo, eyeMat);
  rEye.position.set(0.1, 0.04, 0.22);
  headGroup.add(lEye, rEye);

  // Hair or helmet
  if (opts.helmetColor) {
    const helm = makeHelmetMesh(THREE, opts.helmetColor);
    helm.position.set(0, 0.16, 0);
    helm.scale.setScalar(0.95);
    headGroup.add(helm);
  } else {
    const hair = new THREE.Mesh(
      new THREE.BoxGeometry(0.47, 0.16, 0.47),
      new THREE.MeshStandardMaterial({ color: opts.hair || 0x4b2e19, roughness: 0.9 })
    );
    hair.position.y = 0.2;
    headGroup.add(hair);
  }

  body.add(headGroup);
  g.add(body);
  g.userData.rig = { body, headGroup, leftArmPivot, rightArmPivot };
  return g;
}

function makeHelmetMesh(THREE, color) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: color || 0xfacc15, roughness: 0.35, metalness: 0.1 });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), mat);
  dome.castShadow = true;
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.33, 0.04, 18), mat);
  brim.position.set(0, 0.02, 0.04);
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.42), mat);
  ridge.position.set(0, 0.24, 0);
  g.add(dome, brim, ridge);
  return g;
}

function addHitbox(THREE, parent, id, size, offset) {
  const hit = new THREE.Mesh(
    new THREE.BoxGeometry(size[0], size[1], size[2]),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  if (offset) hit.position.set(offset[0], offset[1], offset[2]);
  hit.userData.objectId = id;
  parent.add(hit);
  return hit;
}

function makeCloud(THREE, x, y, z, scale) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 });
  const parts = [
    [0, 0, 0, 1.3],
    [1.1, -0.15, 0.1, 0.95],
    [-1.1, -0.2, -0.1, 0.9]
  ];
  parts.forEach(([px, py, pz, r]) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), mat);
    m.position.set(px, py, pz);
    g.add(m);
  });
  g.position.set(x, y, z);
  g.scale.setScalar(scale || 1);
  return g;
}

export function buildConstructionWorld(THREE) {
  const root = new THREE.Group();
  const interactive = {};
  const hitboxes = [];
  const animated = {};

  function register(id, group, focusPos, camPos, hitSize, hitOffset) {
    interactive[id] = { group, focusPos, camPos };
    const hb = addHitbox(THREE, group, id, hitSize, hitOffset);
    hitboxes.push(hb);
  }

  // Ground: sunlit compacted construction dirt + concrete pad
  const dirt = new THREE.Mesh(
    new THREE.PlaneGeometry(56, 56),
    new THREE.MeshStandardMaterial({ color: 0xd9b98b, roughness: 0.96 })
  );
  dirt.rotation.x = -Math.PI / 2;
  dirt.receiveShadow = true;
  root.add(dirt);

  const slab = new THREE.Mesh(
    new THREE.BoxGeometry(11.5, 0.16, 9.5),
    new THREE.MeshStandardMaterial({ color: 0xbcb8ae, roughness: 0.9 })
  );
  slab.position.set(0, 0.08, -0.8);
  slab.receiveShadow = true;
  root.add(slab);

  // Background silhouette crane
  const crane = new THREE.Group();
  crane.position.set(-9, 0, -14);
  const craneMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.6 });
  const mast = new THREE.Mesh(new THREE.BoxGeometry(0.7, 13, 0.7), craneMat);
  mast.position.y = 6.5;
  crane.add(mast);
  const jibGroup = new THREE.Group();
  jibGroup.position.y = 12.6;
  const jib = new THREE.Mesh(new THREE.BoxGeometry(11, 0.45, 0.45), craneMat);
  jib.position.x = 3.2;
  jibGroup.add(jib);
  crane.add(jibGroup);
  root.add(crane);
  animated.craneJib = jibGroup;

  // Clouds
  const clouds = [
    makeCloud(THREE, -7, 10, -16, 1.2),
    makeCloud(THREE, 6, 11.5, -18, 1.4),
    makeCloud(THREE, 12, 9.5, -12, 0.95)
  ];
  clouds.forEach((c) => root.add(c));
  animated.clouds = clouds;

  // Safety cones
  const coneMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.5 });
  const coneStripe = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 });
  [[-4.8, 3.2], [4.8, 3.2], [5.1, -3.5]].forEach(([cx, cz]) => {
    const cg = new THREE.Group();
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.65, 12), coneMat);
    cone.position.y = 0.34;
    cone.castShadow = true;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.14, 12), coneStripe);
    band.position.y = 0.42;
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.5), coneMat);
    base.position.y = 0.03;
    cg.add(cone, band, base);
    cg.position.set(cx, 0.16, cz);
    root.add(cg);
  });

  // 1. BOSS (Ông chủ thầu)
  const boss = makeCharacter(THREE, {
    skin: 0xf6cfb2,
    shirt: 0xe2e8f0,
    vest: 0xf97316,
    pants: 0x334155,
    helmetColor: 0xf8fafc
  });
  boss.position.set(-0.3, 0.16, -2.5);
  // Clipboard in boss's left hand
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.42, 0.04),
    new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.7 })
  );
  board.position.set(0, -0.52, 0.14);
  board.rotation.x = -0.6;
  boss.userData.rig.leftArmPivot.add(board);
  root.add(boss);
  animated.boss = boss;
  register("boss", boss, [-0.3, 1.35, -2.5], [0.5, 2.35, 2.6], [1.2, 2.2, 1.1], [0, 1.1, 0]);

  // Player Helper avatar (visible in corner / over-shoulder reference)
  const helper = makeCharacter(THREE, {
    skin: 0xe6b48a,
    shirt: 0x1d4ed8,
    pants: 0x3f3f46,
    helmetColor: 0xfacc15
  });
  helper.position.set(-2.3, 0.16, 2.4);
  helper.rotation.y = 2.6;
  root.add(helper);
  animated.player = helper;

  // 2. WORKBENCH + HAMMER (Cái búa nổi bật!)
  const bench = new THREE.Group();
  bench.position.set(2.3, 0.16, -1.2);
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x9a6332, roughness: 0.85 });
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.12, 0.95), woodMat);
  top.position.y = 0.84;
  top.castShadow = true;
  top.receiveShadow = true;
  bench.add(top);
  [[-0.82, -0.36], [0.82, -0.36], [-0.82, 0.36], [0.82, 0.36]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.82, 0.11), woodMat);
    leg.position.set(lx, 0.41, lz);
    leg.castShadow = true;
    bench.add(leg);
  });
  root.add(bench);

  const hammerGroup = new THREE.Group();
  hammerGroup.position.set(1.85, 1.12, -1.05);
  hammerGroup.scale.setScalar(1.35);
  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.065, 0.78, 10),
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.6 })
  );
  handle.rotation.z = Math.PI / 2 - 0.18;
  handle.castShadow = true;
  const headMetal = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.46, 0.18),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.75, roughness: 0.22 })
  );
  headMetal.position.set(0.34, 0.08, 0);
  headMetal.rotation.z = -0.18;
  headMetal.castShadow = true;
  const claw = new THREE.Mesh(
    new THREE.ConeGeometry(0.09, 0.2, 4),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.75, roughness: 0.25 })
  );
  claw.position.set(0.37, -0.18, 0);
  claw.rotation.z = Math.PI - 0.3;
  hammerGroup.add(handle, headMetal, claw);
  root.add(hammerGroup);
  animated.hammer = hammerGroup;
  register("hammer", hammerGroup, [1.95, 1.1, -1.1], [0.4, 2.35, 2.3], [1.2, 0.9, 1.0], [0.1, 0.05, 0]);

  // 3. DRILL (Máy khoan vàng trên bàn)
  const drillGroup = new THREE.Group();
  drillGroup.position.set(2.85, 1.1, -1.25);
  const drillBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.22, 0.16),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4, metalness: 0.15 })
  );
  drillBody.castShadow = true;
  const drillGrip = new THREE.Mesh(
    new THREE.BoxGeometry(0.13, 0.26, 0.13),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 })
  );
  drillGrip.position.set(-0.08, -0.18, 0);
  drillGrip.rotation.z = 0.18;
  const drillBit = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.025, 0.34, 8),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.85, roughness: 0.2 })
  );
  drillBit.rotation.z = Math.PI / 2;
  drillBit.position.set(0.38, 0.02, 0);
  drillGroup.add(drillBody, drillGrip, drillBit);
  root.add(drillGroup);
  register("drill", drillGroup, [2.85, 1.15, -1.25], [1.6, 2.0, 1.5], [1.0, 0.8, 0.8], [0.1, 0, 0]);

  // 4. BRICK WALL WITH CRACK (Bức tường gạch bị nứt)
  const wallGroup = new THREE.Group();
  wallGroup.position.set(0.4, 0.16, -4.6);
  const brickMat = new THREE.MeshStandardMaterial({ color: 0xb4532a, roughness: 0.9 });
  const wallBase = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.6, 0.42), brickMat);
  wallBase.position.y = 1.3;
  wallBase.castShadow = true;
  wallBase.receiveShadow = true;
  wallGroup.add(wallBase);

  // Mortar lines for brick look
  const mortarMat = new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.95 });
  for (let row = 0; row < 5; row++) {
    const line = new THREE.Mesh(new THREE.BoxGeometry(5.64, 0.04, 0.44), mortarMat);
    line.position.y = 0.42 + row * 0.48;
    wallGroup.add(line);
  }
  // Jagged dark crack on the wall
  const crackMat = new THREE.MeshBasicMaterial({ color: 0x1a1612 });
  const crackGroup = new THREE.Group();
  const segs = [
    [0.5, 2.3, 0.22, 0.08, 0.55, 0.35],
    [0.36, 1.85, 0.22, 0.09, 0.52, -0.4],
    [0.54, 1.4, 0.22, 0.08, 0.55, 0.32],
    [0.42, 0.95, 0.22, 0.07, 0.46, -0.25]
  ];
  segs.forEach(([sx, sy, sz, sw, sh, rot]) => {
    const seg = new THREE.Mesh(new THREE.BoxGeometry(sw, sh, 0.06), crackMat);
    seg.position.set(sx, sy, sz);
    seg.rotation.z = rot;
    crackGroup.add(seg);
  });
  wallGroup.add(crackGroup);
  root.add(wallGroup);
  register("wall", wallGroup, [0.85, 1.65, -4.4], [0.9, 2.0, -0.6], [2.4, 2.4, 1.0], [0.45, 1.4, 0.1]);

  // 5. LADDER leaning on brick wall (Cái thang)
  const ladderGroup = new THREE.Group();
  ladderGroup.position.set(-2.3, 0.16, -3.75);
  ladderGroup.rotation.x = -0.24;
  const railMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.6, roughness: 0.35 });
  [-0.28, 0.28].forEach((rx) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.07, 3.1, 0.07), railMat);
    rail.position.set(rx, 1.55, 0);
    rail.castShadow = true;
    ladderGroup.add(rail);
  });
  for (let i = 0; i < 7; i++) {
    const rung = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.05, 0.05), railMat);
    rung.position.set(0, 0.35 + i * 0.4, 0);
    ladderGroup.add(rung);
  }
  root.add(ladderGroup);
  register("ladder", ladderGroup, [-2.3, 1.5, -3.8], [-1.8, 2.1, -0.4], [1.1, 2.9, 0.9], [0, 1.5, 0]);

  // 6. CEMENT SACKS (Bao xi măng)
  const cementGroup = new THREE.Group();
  cementGroup.position.set(-3.3, 0.16, -0.8);
  const bagTex = new THREE.CanvasTexture(makeLabelTexture("CEMENT", "#9ca3af", "#111827", 256, 96, 44));
  const bagMat = new THREE.MeshStandardMaterial({ map: bagTex, roughness: 0.92 });
  const bagPlain = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.92 });
  const bagMats = [bagPlain, bagPlain, bagMat, bagPlain, bagMat, bagPlain];
  [
    [0, 0.16, 0, 0.04],
    [0.05, 0.46, -0.04, -0.08],
    [-0.04, 0.76, 0.02, 0.12]
  ].forEach(([bx, by, bz, rot]) => {
    const bag = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.28, 0.68), bagMats);
    bag.position.set(bx, by, bz);
    bag.rotation.y = rot;
    bag.castShadow = true;
    bag.receiveShadow = true;
    cementGroup.add(bag);
  });
  root.add(cementGroup);
  register("cement", cementGroup, [-3.3, 0.65, -0.8], [-1.2, 1.85, 2.0], [1.5, 1.2, 1.2], [0, 0.55, 0]);

  // 7. SAND MOUND + SHOVEL (Cát và Xẻng)
  const sandGroup = new THREE.Group();
  sandGroup.position.set(-3.6, 0.16, 1.6);
  const mound = new THREE.Mesh(
    new THREE.ConeGeometry(1.15, 0.85, 10),
    new THREE.MeshStandardMaterial({ color: 0xe7c675, roughness: 0.96 })
  );
  mound.position.y = 0.42;
  mound.castShadow = true;
  sandGroup.add(mound);
  const shovelPole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.035, 1.45, 8),
    new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.8 })
  );
  shovelPole.position.set(0.2, 1.0, 0.1);
  shovelPole.rotation.z = -0.35;
  const shovelBlade = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.36, 0.04),
    new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.6, roughness: 0.35 })
  );
  shovelBlade.position.set(-0.04, 0.36, 0.1);
  shovelBlade.rotation.z = -0.35;
  sandGroup.add(shovelPole, shovelBlade);
  root.add(sandGroup);
  register("shovel", sandGroup, [-3.5, 0.8, 1.6], [-1.2, 2.0, 4.1], [2.0, 1.8, 2.0], [0, 0.8, 0]);

  // 8. HELMET ON CRATE (Mũ bảo hộ vàng)
  const helmetGroup = new THREE.Group();
  helmetGroup.position.set(3.4, 0.16, 1.2);
  const crate = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.72, 0.86), woodMat);
  crate.position.y = 0.36;
  crate.castShadow = true;
  crate.receiveShadow = true;
  helmetGroup.add(crate);
  const helmet = makeHelmetMesh(THREE, 0xfacc15);
  helmet.position.set(0, 0.74, 0);
  helmet.scale.setScalar(1.18);
  helmetGroup.add(helmet);
  root.add(helmetGroup);
  animated.helmet = helmet;
  register("helmet", helmetGroup, [3.4, 1.0, 1.2], [1.4, 1.9, 3.6], [1.2, 1.4, 1.2], [0, 0.7, 0]);

  // 9. WET FLOOR PUDDLE + CAUTION SIGN (Sàn ướt!)
  const wetGroup = new THREE.Group();
  wetGroup.position.set(0.3, 0.17, 1.2);
  const puddle = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 1.2, 0.03, 20),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.12, metalness: 0.3, transparent: true, opacity: 0.82 })
  );
  puddle.scale.set(1.2, 1, 0.85);
  wetGroup.add(puddle);
  // Yellow A-frame caution sign
  const signTex = new THREE.CanvasTexture(makeLabelTexture("WET!", "#facc15", "#1a1612", 192, 192, 54));
  const signMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.5 });
  const sign = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.78, 0.08), signMat);
  sign.position.set(0.9, 0.39, -0.35);
  sign.rotation.y = -0.35;
  sign.castShadow = true;
  wetGroup.add(sign);
  root.add(wetGroup);
  register("wet", wetGroup, [0.45, 0.4, 1.1], [0.4, 2.0, 4.0], [2.4, 1.0, 1.8], [0.2, 0.4, 0]);

  // 10. POWER BOX (Tủ điện)
  const powerGroup = new THREE.Group();
  powerGroup.position.set(4.1, 0.16, -3.5);
  const pole = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.7, 0.16), railMat);
  pole.position.y = 0.85;
  const pTex = new THREE.CanvasTexture(makeLabelTexture("⚡ 220V", "#facc15", "#9f1239", 192, 192, 46));
  const pBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.66, 0.82, 0.36),
    new THREE.MeshStandardMaterial({ map: pTex, roughness: 0.5 })
  );
  pBox.position.y = 1.4;
  pBox.castShadow = true;
  powerGroup.add(pole, pBox);
  root.add(powerGroup);
  register("power", powerGroup, [4.1, 1.45, -3.5], [2.2, 2.0, -0.8], [1.1, 2.0, 1.0], [0, 1.1, 0]);

  // 11. WATER BUCKET (Xô nước)
  const waterGroup = new THREE.Group();
  waterGroup.position.set(-1.3, 0.16, 0.7);
  const bucket = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.25, 0.52, 14),
    new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.45 })
  );
  bucket.position.y = 0.26;
  bucket.castShadow = true;
  const waterTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.04, 14),
    new THREE.MeshStandardMaterial({ color: 0x7dd3fc, roughness: 0.15, metalness: 0.2 })
  );
  waterTop.position.y = 0.47;
  waterGroup.add(bucket, waterTop);
  root.add(waterGroup);
  register("water", waterGroup, [-1.3, 0.45, 0.7], [-0.4, 1.65, 3.2], [0.9, 0.9, 0.9], [0, 0.4, 0]);

  return {
    root,
    interactive,
    hitboxes,
    animated,
    defaultCamera: { focus: [0.2, 1.1, -1.2], pos: [0.5, 3.4, 6.2] },
    skyDay: 0xbae6fd,
    skySunset: 0xfdba74,
    update(t, state) {
      if (animated.craneJib) animated.craneJib.rotation.y = Math.sin(t * 0.22) * 0.45;
      if (animated.clouds) {
        animated.clouds.forEach((c, i) => {
          c.position.x += Math.sin(t * 0.12 + i) * 0.002;
        });
      }
      if (animated.boss) {
        const rig = animated.boss.userData.rig;
        rig.body.position.y = 0.74 + Math.sin(t * 2.4) * 0.02;
        if (state.npcAction === "wave" || state.npcAction === "celebrate") {
          rig.rightArmPivot.rotation.z = 2.4 + Math.sin(t * 8) * 0.35;
          rig.headGroup.rotation.x = Math.sin(t * 6) * 0.14;
        } else {
          rig.rightArmPivot.rotation.z = 0.12 + Math.sin(t * 1.8) * 0.08;
          rig.headGroup.rotation.x = Math.sin(t * 1.3) * 0.05;
        }
      }
      if (animated.hammer && state.activeObjectId === "hammer") {
        animated.hammer.position.y = 1.1 + Math.sin(t * 4) * 0.06;
      } else if (animated.hammer) {
        animated.hammer.position.y = 1.07;
      }
      if (animated.helmet && state.activeObjectId === "helmet") {
        animated.helmet.rotation.y = t * 1.2;
      }
    }
  };
}

export function buildStreetWorld(THREE) {
  const root = new THREE.Group();
  const interactive = {};
  const hitboxes = [];
  const animated = {};

  function register(id, group, focusPos, camPos, hitSize, hitOffset) {
    interactive[id] = { group, focusPos, camPos };
    const hb = addHitbox(THREE, group, id, hitSize, hitOffset);
    hitboxes.push(hb);
  }

  // Ground / Sidewalk + Asphalt road
  const grass = new THREE.Mesh(
    new THREE.PlaneGeometry(70, 70),
    new THREE.MeshStandardMaterial({ color: 0x86efac, roughness: 0.95 })
  );
  grass.rotation.x = -Math.PI / 2;
  grass.receiveShadow = true;
  root.add(grass);

  const road = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 0.08, 48),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.88 })
  );
  road.position.set(0, 0.04, -6);
  road.receiveShadow = true;
  root.add(road);

  // Sidewalks on both sides
  const walkMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.9 });
  [-5.2, 5.2].forEach((sx) => {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.16, 48), walkMat);
    sw.position.set(sx, 0.08, -6);
    sw.receiveShadow = true;
    root.add(sw);
  });

  // Scrolling road dashes + roadside trees (animate when driving!)
  const scrollers = [];
  const dashMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
  for (let z = -26; z <= 12; z += 4) {
    const dash = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.02, 1.8), dashMat);
    dash.position.set(0, 0.09, z);
    root.add(dash);
    scrollers.push(dash);
  }

  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.85 });
  [-6.2, 6.2].forEach((tx) => {
    for (let z = -22; z <= 8; z += 10) {
      if (tx > 0 && Math.abs(z + 2) < 4) continue; // leave space in front of Hotel
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 1.8, 8), trunkMat);
      trunk.position.y = 0.9;
      trunk.castShadow = true;
      const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.05, 0), leafMat);
      crown.position.y = 2.35;
      crown.castShadow = true;
      tree.add(trunk, crown);
      tree.position.set(tx, 0.16, z);
      root.add(tree);
    }
  });
  animated.scrollers = scrollers;

  // Clouds
  [makeCloud(THREE, -8, 11, -18, 1.2), makeCloud(THREE, 8, 12, -20, 1.3)].forEach((c) => root.add(c));

  // 1. HOTEL BUILDING (Khách sạn)
  const hotelGroup = new THREE.Group();
  hotelGroup.position.set(6.4, 0.16, -2.5);
  const hBody = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 6.2, 5.2),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.8 })
  );
  hBody.position.y = 3.1;
  hBody.castShadow = true;
  hBody.receiveShadow = true;
  hotelGroup.add(hBody);
  const canopy = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 0.2, 2.4),
    new THREE.MeshStandardMaterial({ color: 0x9f1239, roughness: 0.6 })
  );
  canopy.position.set(-2.5, 2.2, 0);
  hotelGroup.add(canopy);
  const hotelTex = new THREE.CanvasTexture(makeLabelTexture("HOTEL", "#14532d", "#fef08a", 256, 96, 52));
  const hotelSign = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.82, 2.4),
    new THREE.MeshStandardMaterial({ map: hotelTex, roughness: 0.4 })
  );
  hotelSign.position.set(-2.16, 4.7, 0);
  hotelGroup.add(hotelSign);
  root.add(hotelGroup);
  register("hotel", hotelGroup, [4.6, 2.2, -2.5], [0.2, 2.6, 2.2], [4.5, 5.5, 5.0], [0, 2.8, 0]);

  // 2. MOTORBIKE + DRIVER (Xe máy + Tài xế áo xanh)
  const bikeGroup = new THREE.Group();
  bikeGroup.position.set(1.3, 0.08, 0.8);
  bikeGroup.rotation.y = Math.PI; // facing -Z down the street

  const greenMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.4, metalness: 0.15 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.8, roughness: 0.25 });

  // Wheels
  const wheelGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.18, 16);
  const frontWheel = new THREE.Mesh(wheelGeo, darkMat);
  frontWheel.rotation.z = Math.PI / 2;
  frontWheel.position.set(0, 0.36, 0.78);
  frontWheel.castShadow = true;
  const backWheel = new THREE.Mesh(wheelGeo, darkMat);
  backWheel.rotation.z = Math.PI / 2;
  backWheel.position.set(0, 0.36, -0.78);
  backWheel.castShadow = true;
  bikeGroup.add(frontWheel, backWheel);

  // Frame & seat
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.36, 1.45), greenMat);
  chassis.position.set(0, 0.62, -0.05);
  chassis.castShadow = true;
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.92), darkMat);
  seat.position.set(0, 0.86, -0.22);
  const frontShield = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.72, 0.22), greenMat);
  frontShield.position.set(0, 0.84, 0.62);
  frontShield.rotation.x = -0.22;
  const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.78, 8), chromeMat);
  handlebar.rotation.z = Math.PI / 2;
  handlebar.position.set(0, 1.18, 0.56);
  const headlight = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 0.7 })
  );
  headlight.position.set(0, 1.06, 0.74);
  bikeGroup.add(chassis, seat, frontShield, handlebar, headlight);

  // Driver sitting on motorbike
  const driver = makeCharacter(THREE, {
    skin: 0xe6b48a,
    shirt: 0x16a34a,
    pants: 0x1e293b,
    helmetColor: 0x15803d
  });
  driver.position.set(0, 0.35, -0.15);
  driver.scale.setScalar(0.88);
  bikeGroup.add(driver);

  root.add(bikeGroup);
  animated.bikeGroup = bikeGroup;
  animated.wheels = [frontWheel, backWheel];
  register("bike", bikeGroup, [1.3, 1.1, 0.8], [-2.2, 2.5, 4.4], [1.2, 1.9, 2.2], [0, 0.95, 0]);

  // 3. SPARE HELMET FOR PASSENGER (Mũ bảo hiểm khách)
  const spareHelmetGroup = new THREE.Group();
  spareHelmetGroup.position.set(2.3, 0.16, 0.2);
  const helmetStand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.32, 0.58, 12),
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.7 })
  );
  helmetStand.position.y = 0.29;
  spareHelmetGroup.add(helmetStand);
  const spareHelmet = makeHelmetMesh(THREE, 0x16a34a);
  spareHelmet.position.set(0, 0.62, 0);
  spareHelmet.scale.setScalar(1.1);
  spareHelmetGroup.add(spareHelmet);
  root.add(spareHelmetGroup);
  animated.spareHelmet = spareHelmet;
  register("helmet", spareHelmetGroup, [2.3, 0.85, 0.2], [0.1, 1.9, 3.2], [1.1, 1.2, 1.1], [0, 0.65, 0]);

  // 4. FOREIGN TOURIST (Khách nước ngoài vẫy xe)
  const tourist = makeCharacter(THREE, {
    skin: 0xfad4bc,
    shirt: 0xef4444,
    pants: 0x3b82f6,
    backpack: 0xf59e0b,
    hair: 0xb45309
  });
  tourist.position.set(3.8, 0.16, -1.3);
  tourist.rotation.y = -1.2;
  // Tourist's hidden helmet (appears when driver reminds them!)
  const wornHelmet = makeHelmetMesh(THREE, 0x16a34a);
  wornHelmet.position.set(0, 0.16, 0);
  wornHelmet.scale.setScalar(0.96);
  wornHelmet.visible = false;
  tourist.userData.rig.headGroup.add(wornHelmet);
  animated.wornHelmet = wornHelmet;
  root.add(tourist);
  animated.tourist = tourist;
  register("tourist", tourist, [3.8, 1.35, -1.3], [0.2, 2.25, -0.4], [1.3, 2.2, 1.2], [0, 1.1, 0]);

  // 5. MAP PHONE (Bản đồ trên điện thoại)
  const mapGroup = new THREE.Group();
  mapGroup.position.set(3.2, 1.32, -1.9);
  const mapTex = new THREE.CanvasTexture(makeLabelTexture("MAP 🗺", "#dbeafe", "#1d4ed8", 220, 280, 44));
  const mapPhone = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.66, 0.06),
    new THREE.MeshStandardMaterial({ map: mapTex, emissive: 0x1e3a8a, emissiveIntensity: 0.2 })
  );
  mapPhone.rotation.y = -0.7;
  mapPhone.castShadow = true;
  mapGroup.add(mapPhone);
  root.add(mapGroup);
  animated.mapPhone = mapGroup;
  register("map", mapGroup, [3.2, 1.32, -1.9], [0.9, 1.9, 0.8], [1.0, 1.0, 0.9], [0, 0, 0]);

  // 6. TRAFFIC LIGHT (Đèn giao thông + Rẽ trái)
  const lightGroup = new THREE.Group();
  lightGroup.position.set(-3.9, 0.16, -6.5);
  const tlPole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 4.2, 10), darkMat);
  tlPole.position.y = 2.1;
  const tlArm = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.14, 0.14), darkMat);
  tlArm.position.set(0.75, 4.0, 0);
  const tlBox = new THREE.Mesh(new THREE.BoxGeometry(0.54, 1.38, 0.42), darkMat);
  tlBox.position.set(1.4, 3.6, 0);
  const redLamp = new THREE.Mesh(
    new THREE.SphereGeometry(0.15, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.0 })
  );
  redLamp.position.set(1.4, 3.98, 0.2);
  const greenLamp = new THREE.Mesh(
    new THREE.SphereGeometry(0.15, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 0.15 })
  );
  greenLamp.position.set(1.4, 3.22, 0.2);
  lightGroup.add(tlPole, tlArm, tlBox, redLamp, greenLamp);
  root.add(lightGroup);
  animated.redLamp = redLamp;
  animated.greenLamp = greenLamp;
  register("traffic", lightGroup, [-2.5, 3.2, -6.5], [-0.4, 2.5, -1.0], [2.4, 4.2, 1.4], [0.7, 2.2, 0]);

  // 7. DIRECTION ARROW ON ROAD (Đi thẳng / Rẽ trái)
  const arrowGroup = new THREE.Group();
  arrowGroup.position.set(-0.2, 0.14, -4.6);
  const arrowMat = new THREE.MeshStandardMaterial({
    color: 0x22c55e,
    emissive: 0x16a34a,
    emissiveIntensity: 0.45,
    roughness: 0.3
  });
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.1, 1.5), arrowMat);
  shaft.position.z = 0.35;
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.0, 4), arrowMat);
  tip.rotation.x = -Math.PI / 2;
  tip.rotation.y = Math.PI / 4;
  tip.position.z = -0.85;
  arrowGroup.add(shaft, tip);
  root.add(arrowGroup);
  animated.roadArrow = arrowGroup;
  register("straight", arrowGroup, [-0.2, 0.3, -4.6], [0.2, 2.6, 0.4], [1.8, 0.9, 2.8], [0, 0.3, -0.2]);

  // 8. STOP POINT ON SIDEWALK (Điểm dừng đón/trả khách)
  const stopGroup = new THREE.Group();
  stopGroup.position.set(-4.3, 0.16, -1.6);
  const stopPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 8), chromeMat);
  stopPole.position.y = 1.1;
  const stopTex = new THREE.CanvasTexture(makeLabelTexture("STOP", "#dc2626", "#ffffff", 192, 192, 54));
  const stopSign = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.46, 0.08, 8),
    new THREE.MeshStandardMaterial({ map: stopTex, roughness: 0.4 })
  );
  stopSign.rotation.x = Math.PI / 2;
  stopSign.position.y = 2.1;
  stopGroup.add(stopPole, stopSign);
  root.add(stopGroup);
  register("stop", stopGroup, [-4.3, 1.7, -1.6], [-0.8, 2.1, 1.4], [1.2, 2.5, 1.1], [0, 1.2, 0]);

  // 9. FARE / PRICE BOARD (Báo giá 50.000đ)
  const priceGroup = new THREE.Group();
  priceGroup.position.set(-3.4, 1.25, 1.4);
  const priceTex = new THREE.CanvasTexture(makeLabelTexture("50,000đ", "#fef08a", "#1a1612", 256, 128, 48));
  const priceBoard = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.52, 0.08),
    new THREE.MeshStandardMaterial({ map: priceTex, roughness: 0.4 })
  );
  priceBoard.rotation.y = 0.55;
  priceBoard.castShadow = true;
  priceGroup.add(priceBoard);
  root.add(priceGroup);
  animated.priceBoard = priceGroup;
  register("price", priceGroup, [-3.4, 1.25, 1.4], [-0.8, 1.9, 3.8], [1.2, 0.9, 0.8], [0, 0, 0]);

  // 10. QR PAYMENT STAND (Thanh toán QR)
  const qrGroup = new THREE.Group();
  qrGroup.position.set(2.45, 0.16, 2.1);
  const qrBase = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.56, 0.5), darkMat);
  qrBase.position.y = 0.28;
  const qrTex = new THREE.CanvasTexture(makeQrTexture());
  const qrCard = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.86, 0.08),
    new THREE.MeshStandardMaterial({ map: qrTex, roughness: 0.35 })
  );
  qrCard.position.y = 1.0;
  qrCard.rotation.y = -0.35;
  qrCard.castShadow = true;
  qrGroup.add(qrBase, qrCard);
  root.add(qrGroup);
  animated.qrCard = qrCard;
  register("qr", qrGroup, [2.45, 1.0, 2.1], [0.5, 1.8, 4.8], [1.2, 1.6, 1.1], [0, 0.8, 0]);

  return {
    root,
    interactive,
    hitboxes,
    animated,
    defaultCamera: { focus: [1.3, 1.2, -1.2], pos: [-2.2, 3.3, 6.2] },
    skyDay: 0x93c5fd,
    skySunset: 0xfb923c,
    update(t, state) {
      // Tourist idle / wave animation
      if (animated.tourist) {
        const rig = animated.tourist.userData.rig;
        rig.body.position.y = 0.74 + Math.sin(t * 2.6) * 0.02;
        if (state.npcAction === "wave" || state.npcAction === "celebrate") {
          rig.rightArmPivot.rotation.z = 2.45 + Math.sin(t * 8.5) * 0.38;
          rig.headGroup.rotation.x = Math.sin(t * 6) * 0.14;
        } else {
          rig.rightArmPivot.rotation.z = 0.15 + Math.sin(t * 2) * 0.08;
        }
      }
      // Show helmet on tourist after helmet scene
      if (animated.wornHelmet && animated.spareHelmet) {
        const worn = !!state.flags.helmetWorn;
        animated.wornHelmet.visible = worn;
        animated.spareHelmet.visible = !worn;
      }
      // Road driving motion for straight/traffic scenes
      if (state.driving) {
        animated.scrollers.forEach((d) => {
          d.position.z += 0.18;
          if (d.position.z > 14) d.position.z = -26;
        });
        animated.wheels.forEach((w) => {
          w.rotation.x -= 0.25;
        });
        animated.bikeGroup.rotation.z = state.turnLeft ? 0.12 : Math.sin(t * 4) * 0.025;
      } else if (animated.bikeGroup) {
        animated.bikeGroup.rotation.z *= 0.9;
      }
      // Traffic light toggle
      if (animated.redLamp && animated.greenLamp) {
        const greenOn = !!state.driving;
        animated.redLamp.material.emissiveIntensity = greenOn ? 0.15 : 1.0;
        animated.greenLamp.material.emissiveIntensity = greenOn ? 1.0 : 0.15;
      }
      if (animated.roadArrow) {
        animated.roadArrow.rotation.y = state.turnLeft ? 0.85 : 0;
        animated.roadArrow.position.y = 0.15 + Math.sin(t * 4) * 0.04;
      }
      if (animated.priceBoard) {
        animated.priceBoard.position.y = 1.25 + Math.sin(t * 2.5) * 0.05;
      }
    }
  };
}
