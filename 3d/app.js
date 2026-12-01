import * as THREE from "./vendor/three.module.min.js";
import { buildConstructionWorld, buildStreetWorld } from "./worlds.js?v=1";
import { WORLD_QUESTS, EXPLORE_ITEMS, resolvePhrase, buildChoices } from "./quests.js?v=1";

const stage = document.getElementById("stage");
const panel = document.getElementById("panel");
const toast = document.getElementById("toast");

let toastTimer = 0;
function showToast(msg) {
  toast.textContent = msg;
  toast.hidden = false;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.hidden = true;
  }, 3200);
}

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function showWebGLFallback() {
  const div = document.createElement("div");
  div.className = "fallback";
  div.innerHTML =
    "<h1>Máy chưa hỗ trợ 3D WebGL</h1>" +
    "<p>Trình duyệt hoặc điện thoại này không mở được WebGL cho bản thử nghiệm 3D. Bạn quay về bản 2D nhẹ để học đầy đủ bài nhé.</p>" +
    '<p><a class="primary-btn" href="../">Quay về bản 2D nhẹ</a></p>';
  document.body.appendChild(div);
}

// Initialize WebGL Renderer safely
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
} catch (err) {
  showWebGLFallback();
  throw err;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
stage.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(54, window.innerWidth / window.innerHeight, 0.1, 120);

function updateCameraProjection() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.fov = w < h ? 58 : 48;
  camera.aspect = w / h;
  if (w < h) {
    // Shift 3D focal center UP into the open viewport above the bottom panel
    camera.setViewOffset(w, h, 0, Math.round(h * 0.15), w, h);
  } else {
    camera.clearViewOffset();
  }
  camera.updateProjectionMatrix();
}
updateCameraProjection();

// Lights
const hemiLight = new THREE.HemisphereLight(0xffffff, 0x8d6e63, 0.9);
scene.add(hemiLight);
const sunLight = new THREE.DirectionalLight(0xfffbeb, 1.15);
sunLight.position.set(7, 13, 8);
sunLight.castShadow = true;
sunLight.shadow.mapSize.width = 1024;
sunLight.shadow.mapSize.height = 1024;
sunLight.shadow.camera.near = 1;
sunLight.shadow.camera.far = 38;
sunLight.shadow.camera.left = -10;
sunLight.shadow.camera.right = 10;
sunLight.shadow.camera.top = 10;
sunLight.shadow.camera.bottom = -10;
scene.add(sunLight);

// 3D Target Beacon (ring + bobbing golden arrow)
const beacon = new THREE.Group();
const beaconRing = new THREE.Mesh(
  new THREE.RingGeometry(0.45, 0.62, 24),
  new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide })
);
beaconRing.rotation.x = -Math.PI / 2;
beaconRing.position.y = 0.04;
const beaconArrow = new THREE.Mesh(
  new THREE.ConeGeometry(0.24, 0.52, 6),
  new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xd97706, emissiveIntensity: 0.65 })
);
beaconArrow.rotation.x = Math.PI;
beaconArrow.position.y = 1.65;
beacon.add(beaconRing, beaconArrow);
scene.add(beacon);

// 3D Celebration Particles
const particles = [];
const particleGeo = new THREE.BoxGeometry(0.11, 0.11, 0.11);
const particleColors = [0xfacc15, 0x22c55e, 0x38bdf8, 0xf97316, 0xef4444];
function spawnCelebration(pos) {
  for (let i = 0; i < 24; i++) {
    const m = new THREE.Mesh(
      particleGeo,
      new THREE.MeshBasicMaterial({ color: particleColors[i % particleColors.length] })
    );
    m.position.set(pos[0], pos[1] + 0.4, pos[2]);
    const angle = Math.random() * Math.PI * 2;
    const speed = 0.04 + Math.random() * 0.07;
    m.userData.vel = new THREE.Vector3(Math.cos(angle) * speed, 0.09 + Math.random() * 0.08, Math.sin(angle) * speed);
    m.userData.life = 1.0;
    scene.add(m);
    particles.push(m);
  }
}

// Camera smooth orbit state
const camLookCur = new THREE.Vector3(0, 1.2, -1);
const camLookGoal = new THREE.Vector3(0, 1.2, -1);
const camSphCur = { theta: 0.1, phi: 1.22, radius: 7.2 };
const camSphGoal = { theta: 0.1, phi: 1.22, radius: 7.2 };

function setCameraGoal(focusArr, posArr) {
  camLookGoal.set(focusArr[0], focusArr[1], focusArr[2]);
  const dx = posArr[0] - focusArr[0];
  const dy = posArr[1] - focusArr[1];
  const dz = posArr[2] - focusArr[2];
  const r = Math.max(2.4, Math.sqrt(dx * dx + dy * dy + dz * dz));
  camSphGoal.radius = r;
  camSphGoal.theta = Math.atan2(dx, dz);
  camSphGoal.phi = Math.max(0.45, Math.min(1.42, Math.acos(Math.max(-1, Math.min(1, dy / r)))));
}

// App State
const state = {
  jobId: "phu-ho",
  mode: "quest", // "quest" | "explore"
  questIndex: 0,
  phase: "find", // "find" | "choose" | "speak" | "done"
  choices: [],
  wrongIdx: -1,
  exploreSelected: null,
  activeObjectId: null,
  npcAction: "wave",
  driving: false,
  turnLeft: false,
  flags: {}
};

let world = null;

function focusObject(objectId) {
  if (!world || !world.interactive[objectId]) return;
  const entry = world.interactive[objectId];
  setCameraGoal(entry.focusPos, entry.camPos);
  beacon.visible = true;
  beacon.position.set(entry.focusPos[0], 0.18, entry.focusPos[2]);
  beaconArrow.position.y = Math.max(1.3, entry.focusPos[1] + 0.9);
}

function applyMood(sunset) {
  if (!world) return;
  const sky = sunset ? world.skySunset : world.skyDay;
  scene.background = new THREE.Color(sky);
  scene.fog = new THREE.Fog(sky, 16, 44);
  sunLight.color.setHex(sunset ? 0xfdba74 : 0xfffbeb);
  sunLight.intensity = sunset ? 1.05 : 1.2;
}

function loadWorld(jobId) {
  if (world) {
    scene.remove(world.root);
  }
  state.jobId = jobId;
  state.questIndex = 0;
  state.phase = "find";
  state.exploreSelected = null;
  state.flags = {};
  state.driving = false;
  state.turnLeft = false;
  if (window.Speech && window.Speech.stop) window.Speech.stop();

  world = jobId === "xe-om" ? buildStreetWorld(THREE) : buildConstructionWorld(THREE);
  scene.add(world.root);
  syncHeader();
  if (state.mode === "quest") {
    enterQuest(0);
  } else {
    enterExplore();
  }
}

function enterQuest(idx) {
  const list = WORLD_QUESTS[state.jobId] || [];
  if (idx >= list.length) {
    state.phase = "done";
    state.activeObjectId = null;
    state.npcAction = "celebrate";
    state.driving = false;
    state.turnLeft = false;
    beacon.visible = false;
    setCameraGoal(world.defaultCamera.focus, world.defaultCamera.pos);
    renderPanel();
    return;
  }
  const q = list[idx];
  state.questIndex = idx;
  state.phase = "find";
  state.wrongIdx = -1;
  state.activeObjectId = q.objectId;
  state.npcAction = q.npcAction || "idle";
  state.driving = !!q.driving;
  state.turnLeft = !!q.turnLeft;
  applyMood(!!q.sunset);
  focusObject(q.objectId);
  renderPanel();
}

function enterExplore() {
  state.activeObjectId = null;
  state.exploreSelected = null;
  state.npcAction = "wave";
  state.driving = false;
  state.turnLeft = false;
  applyMood(false);
  beacon.visible = false;
  setCameraGoal(world.defaultCamera.focus, world.defaultCamera.pos);
  renderPanel();
}

function triggerQuestObject() {
  const list = WORLD_QUESTS[state.jobId] || [];
  const q = list[state.questIndex];
  if (!q) return;
  const phrase = resolvePhrase(state.jobId, q.phraseId);
  if (!phrase) return;
  state.phase = "choose";
  state.wrongIdx = -1;
  state.choices = buildChoices(state.jobId, phrase);
  focusObject(q.objectId);
  renderPanel();
}

function syncHeader() {
  document.querySelectorAll("[data-job]").forEach((btn) => {
    const on = btn.getAttribute("data-job") === state.jobId;
    btn.classList.toggle("is-active", on);
    btn.setAttribute("aria-pressed", on ? "true" : "false");
  });
  document.querySelectorAll("[data-mode]").forEach((btn) => {
    const on = btn.getAttribute("data-mode") === state.mode;
    btn.classList.toggle("is-active", on);
    btn.setAttribute("aria-pressed", on ? "true" : "false");
  });
}

function speakText(text, btnEl) {
  if (!window.Speech) return;
  window.Speech.speak(
    text,
    showToast,
    () => {
      if (btnEl) btnEl.classList.add("is-speaking");
    },
    () => {
      if (btnEl) btnEl.classList.remove("is-speaking");
    }
  );
}

function renderPanel() {
  const jobCls = state.jobId === "xe-om" ? "is-xo" : "is-ph";
  const jobTitle = state.jobId === "xe-om" ? "Xe ôm 3D" : "Phụ hồ 3D";

  if (state.mode === "explore") {
    const items = EXPLORE_ITEMS[state.jobId] || {};
    const sel = state.exploreSelected ? items[state.exploreSelected] : null;
    const phrase = sel ? resolvePhrase(state.jobId, sel.phraseId) : null;
    let html =
      '<div class="badge-row"><span class="badge ' +
      jobCls +
      '">' +
      jobTitle +
      ' · Khám phá</span><span class="step-meta">Xoay 360° & chạm vật</span></div>';

    if (sel && phrase) {
      html +=
        '<p class="prompt">' +
        esc(sel.title) +
        '</p><p class="en-big" lang="en">' +
        esc(phrase.en) +
        '</p><p class="vi-text">' +
        esc(phrase.vi) +
        '</p><p class="say-box"><b>Đọc</b> <span lang="vi">' +
        esc(phrase.say) +
        '</span></p><button type="button" class="primary-btn" data-speak="' +
        esc(phrase.en) +
        '">🔊 Nghe câu này</button>';
    } else {
      html +=
        '<p class="prompt">Kéo màn hình để xoay cảnh 3D. Chạm trực tiếp vào đồ vật trong cảnh (hoặc bấm nút bên dưới) để học câu giao tiếp!</p>';
    }

    html += '<div class="explore-chips">';
    Object.keys(items).forEach((key) => {
      html +=
        '<button type="button" class="explore-chip' +
        (state.exploreSelected === key ? " is-active" : "") +
        '" data-explore="' +
        esc(key) +
        '">' +
        esc(items[key].title.split(" (")[0]) +
        "</button>";
    });
    html += "</div>";
    panel.innerHTML = html;
    return;
  }

  // Quest Mode
  const list = WORLD_QUESTS[state.jobId] || [];
  if (state.phase === "done") {
    const otherJob = state.jobId === "xe-om" ? "phu-ho" : "xe-om";
    const otherLabel = otherJob === "xe-om" ? "Thử Xe ôm 3D" : "Thử Phụ hồ 3D";
    panel.innerHTML =
      '<div class="badge-row"><span class="badge ' +
      jobCls +
      '">Hoàn thành ' +
      list.length +
      "/" +
      list.length +
      ' tình huống!</span></div>' +
      '<p class="prompt">Tuyệt vời! Bạn đã nhập vai xong toàn bộ cảnh 3D của nghề ' +
      (state.jobId === "xe-om" ? "Xe ôm" : "Phụ hồ") +
      ".</p>" +
      '<div class="btn-row">' +
      '<button type="button" class="secondary-btn" data-restart>Chơi lại</button>' +
      '<button type="button" class="primary-btn" data-switch-job="' +
      otherJob +
      '">' +
      otherLabel +
      "</button></div>";
    return;
  }

  const q = list[state.questIndex];
  const phrase = resolvePhrase(state.jobId, q.phraseId);
  if (!phrase) return;

  let html =
    '<div class="badge-row"><span class="badge ' +
    jobCls +
    '">' +
    esc(q.speaker) +
    '</span><span class="step-meta">Cảnh ' +
    (state.questIndex + 1) +
    " / " +
    list.length +
    "</span></div>";

  if (state.phase === "find") {
    html +=
      '<p class="prompt">' +
      esc(q.prompt) +
      '</p><button type="button" class="secondary-btn" data-hit-target>👉 Chạm vào ' +
      esc(q.objectName) +
      "</button>";
  } else if (state.phase === "choose") {
    html +=
      '<p class="prompt">Bạn muốn nói: <strong>“' +
      esc(phrase.vi) +
      '”</strong> — chọn câu tiếng Anh đúng:</p><div class="choices">';
    state.choices.forEach((opt, i) => {
      const cls = "choice-btn" + (state.wrongIdx === i ? " is-wrong" : "");
      html +=
        '<button type="button" class="' +
        cls +
        '" data-qopt="' +
        i +
        '" lang="en">' +
        (i + 1) +
        ". " +
        esc(opt.en) +
        "</button>";
    });
    html += "</div>";
  } else if (state.phase === "speak") {
    html +=
      '<p class="en-big" lang="en">' +
      esc(phrase.en) +
      '</p><p class="vi-text">✓ ' +
      esc(phrase.vi) +
      '</p><p class="say-box"><b>Đọc</b> <span lang="vi">' +
      esc(phrase.say) +
      '</span></p><div class="btn-row">' +
      '<button type="button" class="secondary-btn" data-speak="' +
      esc(phrase.en) +
      '">🔊 Nghe</button>' +
      '<button type="button" class="primary-btn" data-next-quest>' +
      (state.questIndex + 1 >= list.length ? "Hoàn thành ✓" : "Cảnh tiếp →") +
      "</button></div>";
  }

  panel.innerHTML = html;
}

// Raycasting (tap 3D objects) + Drag to orbit
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let dragging = false;
let downX = 0;
let downY = 0;
let lastX = 0;
let lastY = 0;
let moved = 0;

function onPointerDown(e) {
  dragging = true;
  moved = 0;
  downX = lastX = e.clientX;
  downY = lastY = e.clientY;
}

function onPointerMove(e) {
  if (!dragging) return;
  const dx = e.clientX - lastX;
  const dy = e.clientY - lastY;
  moved += Math.abs(dx) + Math.abs(dy);
  lastX = e.clientX;
  lastY = e.clientY;
  camSphGoal.theta -= dx * 0.008;
  camSphGoal.phi = Math.max(0.42, Math.min(1.42, camSphGoal.phi - dy * 0.006));
}

function onPointerUp(e) {
  if (!dragging) return;
  dragging = false;
  if (moved > 12 || !world) return;

  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(world.hitboxes, false);
  if (!hits.length) return;
  const hitId = hits[0].object.userData.objectId;
  if (!hitId) return;

  if (state.mode === "explore") {
    state.exploreSelected = hitId;
    state.activeObjectId = hitId;
    focusObject(hitId);
    renderPanel();
    const item = EXPLORE_ITEMS[state.jobId] && EXPLORE_ITEMS[state.jobId][hitId];
    const p = item ? resolvePhrase(state.jobId, item.phraseId) : null;
    if (p) speakText(p.en, null);
    return;
  }

  // Quest mode tap
  const q = (WORLD_QUESTS[state.jobId] || [])[state.questIndex];
  if (!q) return;
  if (state.phase === "find") {
    if (hitId === q.objectId) {
      triggerQuestObject();
    } else {
      const info = EXPLORE_ITEMS[state.jobId] && EXPLORE_ITEMS[state.jobId][hitId];
      showToast("Đó là " + (info ? info.title.split(" (")[0] : hitId) + ". Hãy tìm " + q.objectName + " có mũi tên vàng!");
    }
  }
}

renderer.domElement.addEventListener("pointerdown", onPointerDown);
window.addEventListener("pointermove", onPointerMove);
window.addEventListener("pointerup", onPointerUp);
renderer.domElement.addEventListener(
  "wheel",
  (e) => {
    e.preventDefault();
    camSphGoal.radius = Math.max(2.6, Math.min(12, camSphGoal.radius + e.deltaY * 0.004));
  },
  { passive: false }
);

// HUD & Panel events
document.addEventListener("click", (e) => {
  const t = e.target && e.target.closest ? e.target : e.target.parentElement;
  if (!t || !t.closest) return;

  const jobBtn = t.closest("[data-job]");
  if (jobBtn) {
    loadWorld(jobBtn.getAttribute("data-job"));
    return;
  }

  const modeBtn = t.closest("[data-mode]");
  if (modeBtn) {
    state.mode = modeBtn.getAttribute("data-mode");
    syncHeader();
    if (state.mode === "quest") enterQuest(state.questIndex);
    else enterExplore();
    return;
  }

  if (t.closest("#btn-refocus")) {
    if (state.activeObjectId && world && world.interactive[state.activeObjectId]) {
      focusObject(state.activeObjectId);
    } else if (world) {
      setCameraGoal(world.defaultCamera.focus, world.defaultCamera.pos);
    }
    return;
  }

  if (t.closest("#btn-overview") && world) {
    setCameraGoal(world.defaultCamera.focus, world.defaultCamera.pos);
    return;
  }

  if (t.closest("[data-hit-target]")) {
    triggerQuestObject();
    return;
  }

  const optBtn = t.closest("[data-qopt]");
  if (optBtn && state.phase === "choose") {
    const idx = Number(optBtn.getAttribute("data-qopt"));
    const q = (WORLD_QUESTS[state.jobId] || [])[state.questIndex];
    const chosen = state.choices[idx];
    if (!q || !chosen) return;
    if (chosen.id === q.phraseId) {
      state.phase = "speak";
      state.npcAction = "celebrate";
      if (q.onCompleteFlag) state.flags[q.onCompleteFlag] = true;
      const entry = world.interactive[q.objectId];
      if (entry) spawnCelebration(entry.focusPos);
      renderPanel();
      speakText(chosen.en, panel.querySelector("[data-speak]"));
    } else {
      state.wrongIdx = idx;
      renderPanel();
      showToast("Chưa đúng câu đó, bạn chọn lại nhé!");
    }
    return;
  }

  if (t.closest("[data-next-quest]")) {
    if (window.Speech && window.Speech.stop) window.Speech.stop();
    enterQuest(state.questIndex + 1);
    return;
  }

  const speakEl = t.closest("[data-speak]");
  if (speakEl) {
    speakText(speakEl.getAttribute("data-speak"), speakEl);
    return;
  }

  const expBtn = t.closest("[data-explore]");
  if (expBtn) {
    const id = expBtn.getAttribute("data-explore");
    state.exploreSelected = id;
    state.activeObjectId = id;
    focusObject(id);
    renderPanel();
    const item = EXPLORE_ITEMS[state.jobId] && EXPLORE_ITEMS[state.jobId][id];
    const p = item ? resolvePhrase(state.jobId, item.phraseId) : null;
    if (p) speakText(p.en, panel.querySelector("[data-speak]"));
    return;
  }

  if (t.closest("[data-restart]")) {
    state.flags = {};
    enterQuest(0);
    return;
  }

  const swJob = t.closest("[data-switch-job]");
  if (swJob) {
    loadWorld(swJob.getAttribute("data-switch-job"));
  }
});

window.addEventListener("resize", () => {
  updateCameraProjection();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Animation Loop
const clock = new THREE.Clock();
function animate() {
  window.requestAnimationFrame(animate);
  const t = clock.getElapsedTime();

  // Smooth camera spherical lerp (shortest angle delta)
  let dTheta = camSphGoal.theta - camSphCur.theta;
  while (dTheta > Math.PI) dTheta -= Math.PI * 2;
  while (dTheta < -Math.PI) dTheta += Math.PI * 2;
  camSphCur.theta += dTheta * 0.09;
  camSphCur.phi += (camSphGoal.phi - camSphCur.phi) * 0.09;
  camSphCur.radius += (camSphGoal.radius - camSphCur.radius) * 0.09;
  camLookCur.lerp(camLookGoal, 0.09);

  const sinPhi = Math.sin(camSphCur.phi);
  camera.position.set(
    camLookCur.x + camSphCur.radius * sinPhi * Math.sin(camSphCur.theta),
    camLookCur.y + camSphCur.radius * Math.cos(camSphCur.phi),
    camLookCur.z + camSphCur.radius * sinPhi * Math.cos(camSphCur.theta)
  );
  camera.lookAt(camLookCur);

  // Beacon animation
  if (beacon.visible) {
    beaconRing.scale.setScalar(1 + Math.sin(t * 4.5) * 0.14);
    beaconArrow.position.y += Math.sin(t * 5) * 0.008;
    beaconArrow.rotation.y = t * 2.2;
  }

  // Particles update
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.position.add(p.userData.vel);
    p.userData.vel.y -= 0.0045;
    p.rotation.x += 0.15;
    p.rotation.y += 0.12;
    p.userData.life -= 0.018;
    p.scale.setScalar(Math.max(0.01, p.userData.life));
    if (p.userData.life <= 0) {
      scene.remove(p);
      particles.splice(i, 1);
    }
  }

  if (world) world.update(t, state);
  renderer.render(scene, camera);
}

// Start on hash job if specified (#xe-om)
const initJob = location.hash.includes("xe-om") ? "xe-om" : "phu-ho";
loadWorld(initJob);
animate();
