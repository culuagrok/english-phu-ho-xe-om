/* Chế độ 3D: điều khiển camera, nhập vai, khám phá, lớp chữ nổi trên cảnh. */
import * as THREE from "./vendor/three.module.min.js";
import { buildConstructionWorld, buildStreetWorld } from "./worlds.js?v=6";
import { WORLD_QUESTS, EXPLORE_ITEMS, JOB_META, resolvePhrase, buildChoices } from "./quests.js?v=6";
import { skyTex } from "./kit.js?v=6";

const $ = (s) => document.querySelector(s);
const stageEl = $("#stage");
const panel = $("#panel");
const bodyEl = $("#panel-body");
const toastEl = $("#toast");
const marksEl = $("#marks");
const bubbleEl = $("#bubble");
const edgeEl = $("#edge");
const loaderEl = $("#loader");
const hintEl = $("#hint");
const scenes = $("#scenes");
const settingsEl = $("#settings");
const topbar = $(".topbar");
const collapseBtn = $("#btn-collapse");

/* ---------- Lưu trên máy (khóa ehpxo:v1:3d) ---------- */
const STORE_KEY = "ehpxo:v1:3d";
const store = (() => {
  try {
    const d = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
    return d && typeof d === "object" && !Array.isArray(d) ? d : {};
  } catch (e) {
    return {};
  }
})();
if (!store.jobs || typeof store.jobs !== "object") store.jobs = {};
function saveStore() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(store));
  } catch (e) {}
}
function jobStore(id) {
  const j = store.jobs[id];
  if (!j || typeof j !== "object") store.jobs[id] = { at: 0, score: 0, best: null };
  const s = store.jobs[id];
  if (typeof s.at !== "number") s.at = 0;
  if (typeof s.score !== "number") s.score = 0;
  return s;
}

/* ---------- Tiện ích ---------- */
let toastTimer = 0;
function showToast(msg, ms) {
  toastEl.textContent = msg;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (toastEl.hidden = true), ms || 3200);
}
function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function now() {
  return performance.now() / 1000;
}

function showFallback(title, text) {
  loaderEl.hidden = false;
  loaderEl.classList.remove("is-done");
  loaderEl.innerHTML =
    '<div class="loader-card"><h1 class="loader-title">' + esc(title) + "</h1><p>" + esc(text) +
    '</p><p><a class="primary-btn" href="../">Quay về bản 2D nhẹ</a></p></div>';
}

/* ---------- Renderer (Three r170 cần WebGL2) ---------- */
let renderer;
try {
  const probe = document.createElement("canvas");
  if (!probe.getContext("webgl2")) throw new Error("no webgl2");
  renderer = new THREE.WebGLRenderer({ antialias: (window.devicePixelRatio || 1) < 2, powerPreference: "high-performance" });
} catch (err) {
  showFallback("Máy chưa mở được 3D", "Trình duyệt hoặc điện thoại này chưa hỗ trợ WebGL2. Bạn học bản 2D nhẹ nhé, đủ bài như nhau.");
  throw err;
}
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
stageEl.appendChild(renderer.domElement);
const canvas = renderer.domElement;
canvas.setAttribute("aria-hidden", "true");

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(56, window.innerWidth / window.innerHeight, 0.1, 220);

const hemi = new THREE.HemisphereLight(0xdbeafe, 0x8b7355, 1.25);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff4e0, 2.3);
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.near = 1;
sun.shadow.camera.far = 60;
sun.shadow.camera.left = -13;
sun.shadow.camera.right = 13;
sun.shadow.camera.top = 13;
sun.shadow.camera.bottom = -13;
sun.shadow.bias = -0.0006;
sun.shadow.normalBias = 0.03;
scene.add(sun, sun.target);
const sunDir = new THREE.Vector3(7, 14, 6);

/* ---------- Chất lượng: Nhẹ / Đẹp, tự hạ khi máy giật ---------- */
const userQuality = store.quality === "low" || store.quality === "high";
let quality = userQuality ? store.quality : navigator.deviceMemory && navigator.deviceMemory <= 2 ? "low" : "high";
const worlds = {};
function applyQuality() {
  const low = quality === "low";
  const dpr = window.devicePixelRatio || 1;
  renderer.setPixelRatio(low ? Math.min(dpr, 1) : Math.min(dpr, 1.75));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = !low;
  sun.castShadow = !low;
  const touch = (o) => {
    if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => (m.needsUpdate = true));
  };
  scene.traverse(touch);
  Object.keys(worlds).forEach((k) => worlds[k].root.traverse(touch));
}
applyQuality();

/* ---------- Đèn hiệu mục tiêu + pháo giấy ---------- */
const beacon = new THREE.Group();
const beaconMat = new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false });
const ring = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.66, 32), beaconMat);
ring.rotation.x = -Math.PI / 2;
const ring2 = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.58, 32), beaconMat.clone());
ring2.rotation.x = -Math.PI / 2;
const arrow = new THREE.Group();
const arrowMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
const cone = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.42, 4), arrowMat);
cone.rotation.x = Math.PI;
const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.36, 8), arrowMat);
shaft.position.y = 0.36;
arrow.add(cone, shaft);
arrow.scale.setScalar(0.8);
beacon.add(ring, ring2, arrow);
beacon.visible = false;
scene.add(beacon);

const confetti = [];
const confMats = [0xfacc15, 0x22c55e, 0x38bdf8, 0xf97316, 0xef4444, 0xa855f7].map((c) => new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }));
const confGeo = new THREE.PlaneGeometry(0.12, 0.08);
function celebrate(pos) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (let i = 0; i < 36; i++) {
    const m = new THREE.Mesh(confGeo, confMats[i % confMats.length]);
    m.position.copy(pos).add(new THREE.Vector3(0, 0.4, 0));
    const a = Math.random() * Math.PI * 2;
    const s = 1.2 + Math.random() * 2;
    m.userData.v = new THREE.Vector3(Math.cos(a) * s, 3 + Math.random() * 2.5, Math.sin(a) * s);
    m.userData.life = 1.6;
    m.userData.spin = new THREE.Vector3(Math.random() * 8, Math.random() * 8, 0);
    scene.add(m);
    confetti.push(m);
  }
}

/* ---------- Âm báo đúng/sai (WebAudio, không tải file) ---------- */
let actx = null;
function chime(ok) {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === "suspended") actx.resume();
    const t0 = actx.currentTime;
    (ok ? [660, 990] : [196, 165]).forEach((f, i) => {
      const o = actx.createOscillator();
      const g = actx.createGain();
      o.type = ok ? "sine" : "triangle";
      o.frequency.value = f;
      const st = t0 + i * 0.11;
      g.gain.setValueAtTime(0.0001, st);
      g.gain.exponentialRampToValueAtTime(ok ? 0.18 : 0.12, st + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, st + 0.26);
      o.connect(g);
      g.connect(actx.destination);
      o.start(st);
      o.stop(st + 0.3);
    });
  } catch (e) {}
}
function buzz(ms) {
  try {
    if (navigator.vibrate) navigator.vibrate(ms);
  } catch (e) {}
}

/* ---------- Camera quỹ đạo mượt ---------- */
const look = new THREE.Vector3(0, 1, -1);
const lookGoal = new THREE.Vector3(0, 1, -1);
const sph = { theta: 0.1, phi: 1.1, r: 9 };
const sphGoal = { theta: 0.1, phi: 1.1, r: 9 };
const R_MIN = 2.2;
const R_MAX = 18;
function setCameraGoal(focus, pos) {
  lookGoal.copy(focus);
  const dx = pos.x - focus.x;
  const dy = pos.y - focus.y;
  const dz = pos.z - focus.z;
  const r = Math.max(R_MIN, Math.min(R_MAX, Math.hypot(dx, dy, dz)));
  sphGoal.r = r;
  sphGoal.theta = Math.atan2(dx, dz);
  sphGoal.phi = Math.max(0.35, Math.min(1.45, Math.acos(Math.max(-1, Math.min(1, dy / r)))));
}
function snapCamera() {
  look.copy(lookGoal);
  sph.theta = sphGoal.theta;
  sph.phi = sphGoal.phi;
  sph.r = sphGoal.r;
}

/* ---------- Vùng trống giữa thanh trên và bảng dưới: camera canh giữa vùng này ---------- */
const region = { l: 0, t: 0, r: window.innerWidth, b: window.innerHeight, mr: window.innerWidth };
const sideEl = $(".side");
const viewOff = { x: 0, y: 0, gx: 0, gy: 0, w: 0, h: 0 };
const dockRight = window.matchMedia("(orientation: landscape) and (max-height: 540px)");
function computeRegion() {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const tb = topbar.getBoundingClientRect();
  const pr = panel.getBoundingClientRect();
  region.l = 0;
  region.t = tb.bottom;
  region.r = W;
  region.b = H;
  if (dockRight.matches) region.r = pr.left;
  else region.b = pr.top;
  region.mr = Math.min(region.r, sideEl.getBoundingClientRect().left - 4);
  bubbleEl.style.maxWidth = Math.min(320, region.mr - 16) + "px";
  bubbleEl.dataset.text = "";
  viewOff.gx = W / 2 - (region.l + region.r) / 2;
  viewOff.gy = H / 2 - (region.t + region.b) / 2;
}
function applyViewOffset(force) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  if (!force && Math.abs(viewOff.x - viewOff.gx) < 0.5 && Math.abs(viewOff.y - viewOff.gy) < 0.5 && viewOff.w === W && viewOff.h === H) return;
  viewOff.w = W;
  viewOff.h = H;
  camera.setViewOffset(W, H, viewOff.x, viewOff.y, W, H);
  camera.updateProjectionMatrix();
}
function onResize() {
  const W = window.innerWidth;
  const H = window.innerHeight;
  camera.aspect = W / H;
  camera.fov = W < H ? 58 : 46;
  renderer.setSize(W, H);
  computeRegion();
  viewOff.x = viewOff.gx;
  viewOff.y = viewOff.gy;
  applyViewOffset(true);
}
window.addEventListener("resize", onResize);
if (window.ResizeObserver) new ResizeObserver(() => computeRegion()).observe(panel);

/* ---------- Trạng thái ---------- */
const state = {
  jobId: "phu-ho",
  mode: "quest",
  idx: 0,
  phase: "find",
  choices: [],
  wrong: [],
  score: 0,
  exploreSel: null,
  activeId: null,
  npc: "idle",
  talker: null,
  talkUntil: 0,
  cheerUntil: 0,
  sunset: false,
  userOrbit: false,
  practice: false,
  collapsed: false
};
let world = null;
function quests() {
  return WORLD_QUESTS[state.jobId] || [];
}
function meta() {
  return JOB_META[state.jobId];
}
function getWorld(id) {
  if (!worlds[id]) worlds[id] = id === "xe-om" ? buildStreetWorld() : buildConstructionWorld();
  return worlds[id];
}

const tmpV = new THREE.Vector3();
const tmpV2 = new THREE.Vector3();
const tmpQ = new THREE.Quaternion();
function objFocus(id, out) {
  const e = world && world.interactive[id];
  if (!e) return null;
  return e.group.localToWorld(out.copy(e.focus));
}
function focusObject(id) {
  const e = world && world.interactive[id];
  if (!e) return;
  const f = objFocus(id, new THREE.Vector3());
  const v = e.view.clone();
  if (e.viewLocal) {
    e.group.getWorldQuaternion(tmpQ);
    v.applyQuaternion(tmpQ);
  }
  setCameraGoal(f, f.clone().add(v));
  state.userOrbit = false;
}
function overview() {
  const d = world.defaultView;
  setCameraGoal(new THREE.Vector3().fromArray(d.focus), new THREE.Vector3().fromArray(d.pos));
  state.userOrbit = false;
}

const skyCache = {};
function setMood(sunset) {
  state.sunset = sunset;
  const s = world.sky[sunset ? "sunset" : "day"];
  const key = s.join();
  if (!skyCache[key]) skyCache[key] = skyTex(s[0], s[1]);
  scene.background = skyCache[key];
  scene.fog = new THREE.Fog(new THREE.Color(s[1]), world.fog[0], world.fog[1]);
  sun.color.setHex(sunset ? 0xffb27a : 0xfff4e0);
  sun.intensity = sunset ? 1.7 : 2.3;
  hemi.color.setHex(sunset ? 0xffd2b0 : 0xdbeafe);
  hemi.groundColor.setHex(sunset ? 0x6b4a5a : 0x8b7355);
  hemi.intensity = sunset ? 1.0 : 1.25;
  sunDir.set(sunset ? 12 : 7, sunset ? 6 : 14, sunset ? 3 : 6);
  world.setSunset(sunset);
}

/* ---------- Nói (speechSynthesis qua js/speech.js) ---------- */
let speechFailShown = false;
let speechTimer;
function speak(text, who, btn) {
  clearTimeout(speechTimer);
  state.talker = who || null;
  state.talkUntil = now() + Math.max(1.2, text.length * 0.075);
  if (!window.Speech) return;
  window.Speech.speak(
    text,
    (msg) => {
      // Báo một lần thôi, khỏi che cảnh mỗi lần bấm.
      if (speechFailShown && !btn) return;
      speechFailShown = true;
      showToast(msg, 4200);
    },
    () => btn && btn.classList.add("is-speaking"),
    () => btn && btn.classList.remove("is-speaking")
  );
}
function stopSpeech() {
  clearTimeout(speechTimer);
  if (window.Speech && window.Speech.stop) window.Speech.stop();
  state.talkUntil = 0;
}

/* ---------- Nạp cảnh ---------- */
const FINAL = (job) => JOB_META[job].finalStage;
function stageAt(i) {
  const list = quests();
  return list[i] ? list[i].stage : FINAL(state.jobId);
}

function loadWorld(jobId) {
  if (world) scene.remove(world.root);
  while (confetti.length) scene.remove(confetti.pop());
  toastEl.hidden = true;
  stopSpeech();
  state.jobId = jobId;
  store.lastJob = jobId;
  saveStore();
  world = getWorld(jobId);
  scene.add(world.root);
  buildMarks();
  syncHeader();
  try {
    history.replaceState(null, "", "#" + jobId);
  } catch (e) {}
  const js = jobStore(jobId);
  state.score = js.score;
  state.idx = Math.max(0, Math.min(quests().length, js.at));
  $(".topbar a").href = "../#/" + jobId;
  if (state.mode === "quest") enterQuest(state.idx, false);
  else enterExplore();
  snapCamera();
}

function enterQuest(i, animate, practice = false) {
  stopSpeech();
  state.practice = practice;
  const list = quests();
  const js = jobStore(state.jobId);
  state.idx = i;
  if (!practice) js.at = i;
  state.wrong = [];
  state.talker = null;
  state.exploreSel = null;
  if (i >= list.length) {
    state.phase = "done";
    state.activeId = null;
    state.npc = "cheer";
    state.cheerUntil = now() + 3;
    world.setStage(FINAL(state.jobId), animate);
    setMood(!!(list[list.length - 1] && list[list.length - 1].sunset));
    js.best = Math.max(js.best || 0, state.score);
    saveStore();
    overview();
    renderPanel(true);
    return;
  }
  saveStore();
  const q = list[i];
  state.phase = "find";
  state.activeId = q.objectId;
  state.npc = q.npc || "idle";
  world.setStage(q.stage, animate);
  if (!animate) world.walkTo(i > 0 ? list[i - 1].objectId : null, true);
  setMood(!!q.sunset);
  focusObject(q.objectId);
  renderPanel(true);
}

function enterExplore() {
  state.activeId = null;
  state.exploreSel = null;
  state.npc = "idle";
  state.talker = null;
  const at = state.idx;
  world.setStage(Object.assign({}, stageAt(at), { wait: false }), false);
  setMood(false);
  overview();
  renderPanel(true);
}

function openQuestObject() {
  const q = quests()[state.idx];
  if (!q || state.phase !== "find") return;
  const phrase = resolvePhrase(state.jobId, q.phraseId);
  if (!phrase) return;
  state.phase = "choose";
  state.wrong = [];
  state.choices = buildChoices(state.jobId, phrase);
  world.walkTo(q.objectId, false);
  focusObject(q.objectId);
  renderPanel(true);
  if (q.type === "hear") speechTimer = setTimeout(() => speak(phrase.en, q.speaker, bodyEl.querySelector("[data-speak]")), 350);
}

function answer(i) {
  const list = quests();
  const q = list[state.idx];
  const chosen = state.choices[i];
  if (!q || !chosen || state.phase !== "choose" || state.wrong.includes(i)) return;
  if (chosen.id === q.phraseId) {
    const js = jobStore(state.jobId);
    if (!state.practice) {
      if (!state.wrong.length && js.missed !== state.idx) state.score += 1;
      delete js.missed;
      js.score = state.score;
      js.at = state.idx + 1;
      saveStore();
    }
    state.phase = "result";
    state.cheerUntil = now() + 1.8;
    if (q.npc === "point") state.npc = "idle";
    chime(true);
    buzz(25);
    const f = objFocus(q.objectId, new THREE.Vector3());
    if (f) celebrate(f);
    world.setStage(stageAt(state.idx + 1), true);
    renderPanel(true);
    const who = q.type === "hear" ? q.speaker : "player";
    speechTimer = setTimeout(() => speak(chosen.en, who, bodyEl.querySelector("[data-speak]")), 320);
  } else {
    state.wrong.push(i);
    if (!state.practice) {
      jobStore(state.jobId).missed = state.idx;
      saveStore();
    }
    chime(false);
    buzz([40, 40, 40]);
    renderPanel(false);
  }
}

function selectExplore(id) {
  const item = (EXPLORE_ITEMS[state.jobId] || {})[id];
  if (!item) return;
  state.exploreSel = id;
  state.activeId = id;
  world.walkTo(id, false);
  focusObject(id);
  renderPanel(false);
  const p = resolvePhrase(state.jobId, item.phraseId);
  if (p) speak(p.en, "player", bodyEl.querySelector("[data-speak]"));
}

/* ---------- Bảng dưới ---------- */
function syncHeader() {
  document.querySelectorAll("[data-job]").forEach((b) => {
    const on = b.getAttribute("data-job") === state.jobId;
    b.classList.toggle("is-active", on);
    b.setAttribute("aria-pressed", on ? "true" : "false");
  });
  document.querySelectorAll("[data-mode]").forEach((b) => {
    const on = b.getAttribute("data-mode") === state.mode;
    b.classList.toggle("is-active", on);
    b.setAttribute("aria-pressed", on ? "true" : "false");
  });
  document.body.classList.toggle("job-xo", state.jobId === "xe-om");
}

function openScenes() {
  stopSpeech();
  const at = jobStore(state.jobId).at;
  const list = quests();
  $("#scene-title").textContent = meta().title + " · " + list.length + " cảnh";
  scenes.querySelector("[data-resume]").textContent = at < list.length ?
    "Học tiếp cảnh " + (at + 1) + " · " + list[at].title : "Xem kết quả";
  $("#scene-list").innerHTML = list.map((q, i) =>
    '<button class="scene-row" data-scene="' + i + '"><b>' + (i + 1) +
    '</b>' + esc(q.title) + '<span>' + (i < at ? "✓" : "") + '</span></button>'
  ).join("");
  scenes.showModal();
  scenes.scrollTop = 0;
}

function progressHTML() {
  const list = quests();
  const q = list[state.idx];
  const at = jobStore(state.jobId).at;
  const label = !q ? "Xong " + list.length + " cảnh" :
    (state.practice ? "Luyện riêng" : "Cảnh " + (state.idx + 1) + "/" + list.length) + " · " + esc(q.title);
  return '<button class="progress" data-scenes aria-label="Chọn cảnh. ' + label + '">' +
    '<span class="progress-text">' + label + '</span>' +
    '<svg width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M8 6h13M8 12h13M8 18h13M3 6h.1M3 12h.1M3 18h.1"/></svg>' +
    '<span class="dots" aria-hidden="true">' + list.map((_, i) =>
      '<i class="' + (i < at ? "is-done" : i === at ? "is-cur" : "") + '"></i>'
    ).join("") + '</span></button>';
}

function phraseBlock(p) {
  return (
    '<div class="hear-row"><p class="en-big" lang="en">' + esc(p.en) + '</p>' +
    window.Store.bookmark(state.jobId, p, window.Store.load(state.jobId)) + '</div>' +
    '<p class="vi-text">' + esc(p.vi) + "</p>" +
    '<p class="say-box"><b>Đọc:</b> <span lang="vi">' + esc(p.say) + "</span></p>"
  );
}

function chipsHTML() {
  const items = EXPLORE_ITEMS[state.jobId] || {};
  let h = '<div class="chips" role="group" aria-label="Chọn đồ vật">';
  Object.keys(items).forEach((k) => {
    h += '<button type="button" class="chip' + (state.exploreSel === k ? " is-active" : "") + '" data-explore="' + esc(k) + '" aria-pressed="' + (state.exploreSel === k) + '">' + esc(items[k].vi) + "</button>";
  });
  return h + "</div>";
}

function renderPanel(moveFocus) {
  const hadFocus = panel.contains(document.activeElement);
  syncHeader();
  let h = "";
  const names = meta().names;

  if (state.mode === "explore") {
    const items = EXPLORE_ITEMS[state.jobId] || {};
    const sel = state.exploreSel ? items[state.exploreSel] : null;
    const p = sel ? resolvePhrase(state.jobId, sel.phraseId) : null;
    if (sel && p) {
      h +=
        '<p class="obj-title" tabindex="-1" data-focus>🔍 ' + esc(sel.vi) + (sel.en ? ' <span class="obj-en" lang="en">' + esc(sel.en) + "</span>" : "") + "</p>" +
        phraseBlock(p) +
        '<button type="button" class="primary-btn" data-speak="' + esc(p.en) + '">🔊 Nghe câu này</button>';
    } else {
      h += '<p class="prompt" tabindex="-1" data-focus>Chạm vào người hoặc đồ vật có nhãn trong cảnh để học câu nói. Kéo để xoay, chụm 2 ngón để phóng to.</p>';
    }
    h += chipsHTML();
  } else if (state.phase === "done") {
    const list = quests();
    const n = list.length;
    const stars = state.score >= n * 0.9 ? 3 : state.score >= n * 0.6 ? 2 : 1;
    const other = state.jobId === "xe-om" ? "phu-ho" : "xe-om";
    h +=
      progressHTML() +
      '<p class="done-title" tabindex="-1" data-focus>🎉 ' + esc(meta().doneTitle) + "</p>" +
      '<p class="stars" role="img" aria-label="' + stars + ' trên 3 sao">' + "★".repeat(stars) + '<span class="star-off">' + "★".repeat(3 - stars) + "</span></p>" +
      '<p class="prompt">Bạn nhập vai xong ' + n + " cảnh. Đúng ngay lần đầu: <b>" + state.score + "/" + n + "</b>.</p>" +
      '<div class="btn-row"><button type="button" class="secondary-btn" data-restart>↺ Chơi lại</button>' +
      '<button type="button" class="primary-btn" data-switch-job="' + other + '">Thử ' + esc(JOB_META[other].title) + " 3D</button></div>" +
      '<a class="link-btn" href="../#/' + state.jobId + '/phrases">Học thêm câu ở bản 2D →</a>';
  } else {
    const q = quests()[state.idx];
    const p = resolvePhrase(state.jobId, q.phraseId);
    if (!p) return;
    h += progressHTML();
    if (state.phase === "find") {
      h +=
        '<p class="prompt" tabindex="-1" data-focus>' + esc(q.prompt) + "</p>" +
        '<button type="button" class="primary-btn" data-open-target>Chạm vào ' + esc(q.objectName) + "</button>";
    } else if (state.phase === "choose") {
      if (q.type === "hear") {
        h +=
          '<p class="who" tabindex="-1" data-focus>👂 <b>' + esc(names[q.speaker] || "Họ") + "</b> nói:</p>" +
          '<div class="hear-row"><p class="en-big" lang="en">' + esc(p.en) + '</p><button type="button" class="icon-btn" data-speak="' + esc(p.en) + '" data-who="' + esc(q.speaker) + '" aria-label="Nghe lại">🔊</button></div>' +
          '<p class="ask">Nghĩa là gì? Chọn 1:</p>';
      } else {
        h +=
          '<p class="prompt" tabindex="-1" data-focus>Bạn muốn nói: <strong>“' + esc(p.vi) + '”</strong></p>' +
          '<p class="ask">Chọn câu tiếng Anh đúng:</p>';
      }
      h += '<div class="choices">';
      state.choices.forEach((opt, i) => {
        const bad = state.wrong.includes(i);
        const text = q.type === "hear" ? opt.vi : opt.en;
        h +=
          '<button type="button" class="choice-btn' + (bad ? " is-wrong" : "") + '" data-qopt="' + i + '"' +
          (q.type === "hear" ? "" : ' lang="en"') + (bad ? ' aria-disabled="true"' : "") + ">" +
          '<span class="choice-mark" aria-hidden="true">' + (bad ? "✗" : i + 1) + "</span>" +
          '<span class="choice-text">' + esc(text) +
          (bad ? '<span class="choice-note" lang="vi">' + (q.type === "hear" ? "Sai rồi" : "= " + esc(opt.vi)) + "</span>" : "") +
          "</span></button>";
      });
      h += "</div>";
    } else if (state.phase === "result") {
      const who = q.type === "hear" ? names[q.speaker] + " nói" : "Bạn nói";
      const last = state.idx + 1 >= quests().length;
      h +=
        '<p class="good" tabindex="-1" data-focus>✓ Đúng rồi! <span>' + esc(who) + ":</span></p>" +
        phraseBlock(p) +
        '<div class="btn-row"><button type="button" class="secondary-btn" data-speak="' + esc(p.en) + '" data-who="' + esc(q.type === "hear" ? q.speaker : "player") + '">🔊 Nghe lại</button>' +
        (state.practice ? '<button type="button" class="primary-btn" data-scenes>Chọn cảnh</button>' :
          '<button type="button" class="primary-btn" data-next>' + (last ? "Xong ✓" : "Cảnh tiếp →") + "</button>") + "</div>";
    }
  }
  bodyEl.innerHTML = h;
  const selected = bodyEl.querySelector(".chip.is-active");
  if (selected) selected.parentElement.scrollLeft = selected.offsetLeft - selected.parentElement.offsetLeft - 10;
  updateMarkTexts();
  if (moveFocus && hadFocus && !panel.contains(document.activeElement)) {
    const f = bodyEl.querySelector("[data-focus]");
    if (f) f.focus({ preventScroll: true });
  }
  bodyEl.scrollTop = 0;
  computeRegion();
}

/* ---------- Nhãn nổi trên vật + mũi tên chỉ hướng + bong bóng thoại ---------- */
let marks = {};
function buildMarks() {
  marksEl.textContent = "";
  marks = {};
  const items = EXPLORE_ITEMS[state.jobId] || {};
  Object.keys(items).forEach((id) => {
    if (!world.interactive[id]) return;
    const el = document.createElement("div");
    el.className = "mark";
    el.addEventListener("click", () => {
      hideHint();
      if (state.collapsed) collapseBtn.click();
      if (state.mode === "explore") selectExplore(id);
      else if (quests()[state.idx]?.objectId === id) openQuestObject();
    });
    el.innerHTML = '<span class="mark-pin" aria-hidden="true"></span><span class="mark-text"></span>';
    el.hidden = true;
    marksEl.appendChild(el);
    marks[id] = { el, text: el.querySelector(".mark-text"), w: 0, h: 0, shown: false, x: 0, y: 0 };
  });
  updateMarkTexts();
}
function updateMarkTexts() {
  const items = EXPLORE_ITEMS[state.jobId] || {};
  const q = state.mode === "quest" ? quests()[state.idx] : null;
  Object.keys(marks).forEach((id) => {
    const m = marks[id];
    const isTarget = q && q.objectId === id && state.phase === "find";
    const txt = isTarget ? q.objectName : items[id].vi;
    if (m.text.textContent !== txt) {
      m.text.textContent = txt;
      m.w = 0;
    }
    if (!isTarget && state.mode !== "explore") {
      m.el.hidden = true;
      m.shown = false;
    }
    m.el.classList.toggle("is-target", !!isTarget);
    m.el.classList.toggle("is-sel", state.mode === "explore" && state.exploreSel === id);
  });
}

function project(v) {
  tmpV2.copy(v).project(camera);
  const behind = tmpV2.z > 1;
  return {
    x: ((tmpV2.x + 1) / 2) * window.innerWidth,
    y: ((1 - tmpV2.y) / 2) * window.innerHeight,
    behind
  };
}

const placed = [];
function updateOverlays() {
  const W = window.innerWidth;
  placed.length = 0;
  const q = state.mode === "quest" ? quests()[state.idx] : null;
  const showAll = state.mode === "explore";
  // Khi nhập vai chỉ cần chiếu vị trí của một nhãn.
  const ids = showAll ? Object.keys(marks) : q && marks[q.objectId] && state.phase === "find" ? [q.objectId] : [];
  const order = ids.map((id) => {
    const g = world.interactive[id].group;
    const f = g.visible && shown(g) ? objFocus(id, new THREE.Vector3()) : null;
    const d = f ? f.distanceTo(camera.position) : 999;
    let pr = d;
    if (q && q.objectId === id) pr = -2;
    if (state.exploreSel === id) pr = -1;
    return { id, f, pr };
  });
  order.sort((a, b) => a.pr - b.pr);
  order.forEach(({ id, f }) => {
    const m = marks[id];
    let show = !!f && (showAll || (q && q.objectId === id && state.phase === "find"));
    let sx = 0;
    let sy = 0;
    if (show) {
      f.y += world.speakers[id] ? 0.75 : 0.45;
      const p = project(f);
      sx = p.x;
      sy = p.y;
      if (p.behind || sx < region.l || sx > region.r || sy < region.t + 10 || sy > region.b) show = false;
    }
    if (show) {
      if (!m.shown) {
        m.el.hidden = false;
        m.shown = true;
      }
      if (!m.w) {
        m.w = m.el.offsetWidth;
        m.h = m.el.offsetHeight;
      }
      if (sx > region.mr + 10) show = false;
      const x = Math.max(region.l + 4, Math.min(region.mr - m.w, sx - m.w / 2));
      const y = Math.max(region.t + 4, sy - m.h);
      const box = { x, y, w: m.w, h: m.h };
      if (!show) {
        /* bị nút bên phải che */
      } else if (placed.some((b) => x < b.x + b.w && x + m.w > b.x && y < b.y + b.h && y + m.h > b.y)) show = false;
      else {
        placed.push(box);
        m.el.style.transform = "translate(" + Math.round(x) + "px," + Math.round(y) + "px)";
      }
    }
    if (!show && m.shown) {
      m.el.hidden = true;
      m.shown = false;
    }
  });

  // Mũi tên chỉ hướng khi mục tiêu ngoài khung nhìn
  let edgeShow = false;
  if (q && (state.phase === "find" || state.phase === "choose")) {
    const f = objFocus(q.objectId, tmpV);
    if (f) {
      const p = project(f);
      const inside = !p.behind && p.x > region.l + 20 && p.x < region.r - 20 && p.y > region.t + 20 && p.y < region.b - 20;
      if (!inside) {
        const cx = (region.l + region.r) / 2;
        const cy = (region.t + region.b) / 2;
        let dx = p.x - cx;
        let dy = p.y - cy;
        if (p.behind) {
          dx = -dx;
          dy = -dy;
        }
        const a = Math.atan2(dy, dx);
        const rx = (region.r - region.l) / 2 - 40;
        const ry = (region.b - region.t) / 2 - 40;
        const k = 1 / Math.max(Math.abs(Math.cos(a)) / rx, Math.abs(Math.sin(a)) / ry);
        edgeEl.style.transform = "translate(" + Math.round(cx + Math.cos(a) * k - 28) + "px," + Math.round(cy + Math.sin(a) * k - 28) + "px)";
        edgeEl.firstElementChild.style.transform = "rotate(" + a + "rad)";
        edgeShow = true;
      }
    }
  }
  if (edgeEl.hidden === edgeShow) edgeEl.hidden = !edgeShow;

  // Bong bóng thoại
  let who = null;
  let text = "";
  if (state.mode === "quest" && q) {
    const p = resolvePhrase(state.jobId, q.phraseId);
    if (state.phase === "choose" && q.type === "hear") {
      who = q.speaker;
      text = p.en;
    } else if (state.phase === "result") {
      who = q.type === "hear" ? q.speaker : "player";
      text = p.en;
    }
  } else if (state.mode === "explore" && state.exploreSel) {
    const it = EXPLORE_ITEMS[state.jobId][state.exploreSel];
    const p = it && resolvePhrase(state.jobId, it.phraseId);
    if (p) {
      who = "player";
      text = p.en;
    }
  }
  const sp = who && world.speakers[who];
  let bShow = false;
  if (sp) {
    sp.head.getWorldPosition(tmpV);
    tmpV.y += 0.5;
    const p = project(tmpV);
    if (!p.behind && p.x > -40 && p.x < W + 40 && p.y > region.t - 40 && p.y < region.b + 40) {
      if (bubbleEl.dataset.text !== text) {
        bubbleEl.dataset.text = text;
        bubbleEl.querySelector(".bubble-who").textContent = meta().names[who] || "";
        bubbleEl.querySelector(".bubble-text").textContent = text;
        bubbleEl.hidden = false;
        bubbleEl.dataset.w = bubbleEl.offsetWidth;
        bubbleEl.dataset.h = bubbleEl.offsetHeight;
      }
      const bw = +bubbleEl.dataset.w || 200;
      const bh = +bubbleEl.dataset.h || 60;
      const x = Math.max(8, Math.min(region.mr - bw - 8, p.x - bw / 2));
      const y = Math.max(region.t + 6, Math.min(region.b - bh - 6, p.y - bh - 10));
      bubbleEl.style.transform = "translate(" + Math.round(x) + "px," + Math.round(y) + "px)";
      bubbleEl.style.setProperty("--tail", Math.round(Math.max(18, Math.min(bw - 18, p.x - x))) + "px");
      bShow = true;
    }
  }
  if (!bShow && !bubbleEl.hidden) {
    bubbleEl.hidden = true;
    bubbleEl.dataset.text = "";
  } else if (bShow && bubbleEl.hidden) bubbleEl.hidden = false;
}

/* ---------- Chạm & kéo camera ---------- */
const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const pointers = new Map();
let moved = 0;
let pinchD = 0;
let lastX = 0;
let lastY = 0;
let velT = 0;
let velP = 0;
function pdist() {
  const [a, b] = [...pointers.values()];
  return Math.hypot(a.x - b.x, a.y - b.y) || 1;
}
function shown(o) {
  for (let p = o.parent; p; p = p.parent) if (!p.visible) return false;
  return true;
}
canvas.addEventListener("pointerdown", (e) => {
  try {
    canvas.setPointerCapture(e.pointerId);
  } catch (err) {}
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size === 1) {
    moved = 0;
    lastX = e.clientX;
    lastY = e.clientY;
    velT = 0;
    velP = 0;
  } else if (pointers.size === 2) {
    pinchD = pdist();
    moved = 999;
  }
  hideHint();
});
canvas.addEventListener("pointermove", (e) => {
  if (!pointers.has(e.pointerId)) return;
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size >= 2) {
    const d = pdist();
    sphGoal.r = Math.max(R_MIN, Math.min(R_MAX, (sphGoal.r * pinchD) / d));
    pinchD = d;
    return;
  }
  const dx = e.clientX - lastX;
  const dy = e.clientY - lastY;
  lastX = e.clientX;
  lastY = e.clientY;
  moved += Math.abs(dx) + Math.abs(dy);
  if (moved < 6) return;
  velT = -dx * 0.008;
  velP = -dy * 0.006;
  sphGoal.theta += velT;
  sphGoal.phi = Math.max(0.35, Math.min(1.45, sphGoal.phi + velP));
  state.userOrbit = true;
});
function endPointer(e) {
  if (!pointers.has(e.pointerId)) return;
  pointers.delete(e.pointerId);
  if (pointers.size === 0 && moved < 10 && e.type === "pointerup") tap(e.clientX, e.clientY);
  if (pointers.size === 1) {
    const [p] = [...pointers.values()];
    lastX = p.x;
    lastY = p.y;
  }
}
canvas.addEventListener("pointerup", endPointer);
canvas.addEventListener("pointercancel", endPointer);
canvas.addEventListener(
  "wheel",
  (e) => {
    e.preventDefault();
    sphGoal.r = Math.max(R_MIN, Math.min(R_MAX, sphGoal.r * (1 + e.deltaY * 0.001)));
  },
  { passive: false }
);

function tap(cx, cy) {
  if (!world) return;
  ndc.x = (cx / window.innerWidth) * 2 - 1;
  ndc.y = -(cy / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(ndc, camera);
  const hits = raycaster.intersectObjects(world.hitboxes, false).filter((h) => shown(h.object));
  if (!hits.length) return;
  if (state.collapsed) collapseBtn.click();
  const ids = hits.map((h) => h.object.userData.objectId);
  if (state.mode === "explore") {
    selectExplore(ids[0]);
    return;
  }
  const q = quests()[state.idx];
  if (!q || state.phase !== "find") return;
  if (ids.includes(q.objectId)) {
    openQuestObject();
  } else {
    const it = (EXPLORE_ITEMS[state.jobId] || {})[ids[0]];
    showToast("Đó là " + (it ? it.vi : "chỗ khác") + ". Tìm " + q.objectName + " có mũi tên vàng nhé!");
    buzz(30);
  }
}

/* ---------- Gợi ý lần đầu ---------- */
let hintTimer = 0;
function showHint() {
  if (store.hinted || state.phase !== "find") return;
  hintEl.style.top = Math.max(region.t + 6, region.b - 54) + "px";
  hintEl.hidden = false;
  hintTimer = setTimeout(hideHint, 4000);
}
function hideHint() {
  if (hintEl.hidden) return;
  hintEl.hidden = true;
  clearTimeout(hintTimer);
  store.hinted = true;
  saveStore();
}

/* ---------- Cài đặt ---------- */
let lastFocus = null;
function syncSettings() {
  const rate = window.Speech && window.Speech.getRate ? window.Speech.getRate() : 0.85;
  settingsEl.querySelectorAll("[data-rate]").forEach((b) => {
    const on = Number(b.getAttribute("data-rate")) === rate;
    b.classList.toggle("is-active", on);
    b.setAttribute("aria-pressed", on ? "true" : "false");
  });
  settingsEl.querySelectorAll("[data-quality]").forEach((b) => {
    const on = b.getAttribute("data-quality") === quality;
    b.classList.toggle("is-active", on);
    b.setAttribute("aria-pressed", on ? "true" : "false");
  });
}
if ("serviceWorker" in navigator) {
  const download = $("#offline");
  download.hidden = false;
  download.addEventListener("click", async () => {
    const status = $("#offline-status");
    download.disabled = true;
    status.hidden = false;
    status.textContent = "Đang tải…";
    const channel = new MessageChannel();
    try {
      await navigator.serviceWorker.register("../sw.js");
      const ready = navigator.serviceWorker.ready.then((registration) => {
        return new Promise((resolve) => {
          channel.port1.onmessage = (e) => resolve(e.data);
          registration.active.postMessage("save-3d", [channel.port2]);
        });
      });
      const ok = await Promise.race([ready, new Promise(resolve => setTimeout(() => resolve(false), 45000))]);
      if (!ok) throw new Error();
      status.textContent = "Đã lưu bản 3D. Giọng đọc tùy vào máy của bạn.";
      download.hidden = true;
    } catch {
      status.textContent = "Chưa tải được. Kiểm tra mạng và dung lượng trống rồi thử lại nhé.";
    } finally {
      channel.port1.close();
      download.disabled = false;
    }
  });
}

function openSettings() {
  lastFocus = document.activeElement;
  syncSettings();
  settingsEl.hidden = false;
  settingsEl.querySelector("h2").focus();
}
function closeSettings() {
  settingsEl.hidden = true;
  if (lastFocus && lastFocus.focus) lastFocus.focus();
}

/* ---------- Bấm nút ---------- */
document.addEventListener("click", (e) => {
  const t = e.target && e.target.closest ? e.target : null;
  if (!t) return;
  hideHint();
  if (t.closest("[data-scenes]")) {
    openScenes();
    return;
  }
  if (t.closest("[data-dismiss]") || t === scenes) {
    scenes.close();
    return;
  }
  const pick = t.closest("[data-scene]");
  if (pick || t.closest("[data-resume]")) {
    const at = jobStore(state.jobId).at;
    scenes.close();
    enterQuest(pick ? Number(pick.dataset.scene) : at, false, !!pick);
    snapCamera();
    return;
  }
  const save = t.closest("[data-save]");
  if (save) {
    const saved = window.Store.toggleSaved(state.jobId, save.dataset.save);
    const changed = saved !== (save.getAttribute("aria-pressed") === "true");
    save.setAttribute("aria-pressed", String(saved));
    showToast(!changed ? "Máy này không lưu được sổ tay." : saved ? "Đã lưu vào sổ tay." : "Đã bỏ khỏi sổ tay.");
    return;
  }
  const jb = t.closest("[data-job]");
  if (jb) {
    if (jb.getAttribute("data-job") !== state.jobId) loadWorld(jb.getAttribute("data-job"));
    return;
  }
  const mb = t.closest("[data-mode]");
  if (mb) {
    const m = mb.getAttribute("data-mode");
    if (state.collapsed) collapseBtn.click();
    if (m === state.mode) return;
    stopSpeech();
    toastEl.hidden = true;
    state.mode = m;
    if (m === "quest") enterQuest(jobStore(state.jobId).at, false);
    else enterExplore();
    return;
  }
  if (t.closest("#btn-collapse")) {
    state.collapsed = !state.collapsed;
    panel.classList.toggle("is-collapsed", state.collapsed);
    collapseBtn.setAttribute("aria-expanded", state.collapsed ? "false" : "true");
    collapseBtn.setAttribute("aria-label", state.collapsed ? "Mở bảng" : "Thu gọn bảng");
    computeRegion();
    return;
  }
  if (t.closest("#btn-target") || t.closest("#edge")) {
    if (state.activeId && world.interactive[state.activeId]) focusObject(state.activeId);
    else overview();
    return;
  }
  if (t.closest("#btn-overview")) {
    overview();
    return;
  }
  if (t.closest("#btn-zoom-in")) {
    sphGoal.r = Math.max(R_MIN, sphGoal.r * 0.78);
    return;
  }
  if (t.closest("#btn-zoom-out")) {
    sphGoal.r = Math.min(R_MAX, sphGoal.r * 1.28);
    return;
  }
  if (t.closest("#btn-settings")) {
    openSettings();
    return;
  }
  if (t.closest("[data-close-settings]") || t === settingsEl) {
    closeSettings();
    return;
  }
  const rb = t.closest("[data-rate]");
  if (rb && window.Speech && window.Speech.setRate) {
    window.Speech.setRate(Number(rb.getAttribute("data-rate")));
    syncSettings();
    return;
  }
  const qb = t.closest("[data-quality]");
  if (qb) {
    quality = qb.getAttribute("data-quality") === "low" ? "low" : "high";
    store.quality = quality;
    saveStore();
    applyQuality();
    syncSettings();
    return;
  }
  if (t.closest("[data-reset]")) {
    if (state.collapsed) collapseBtn.click();
    const js = jobStore(state.jobId);
    js.at = 0;
    js.score = 0;
    delete js.missed;
    saveStore();
    closeSettings();
    state.mode = "quest";
    state.score = 0;
    enterQuest(0, false);
    snapCamera();
    showToast("Đã chơi lại " + meta().title + " từ cảnh 1.");
    return;
  }
  if (t.closest("[data-open-target]")) {
    openQuestObject();
    return;
  }
  const ob = t.closest("[data-qopt]");
  if (ob) {
    answer(Number(ob.getAttribute("data-qopt")));
    return;
  }
  if (t.closest("[data-next]")) {
    stopSpeech();
    enterQuest(state.idx + 1, true);
    return;
  }
  const sb = t.closest("[data-speak]");
  if (sb) {
    speak(sb.getAttribute("data-speak"), sb.getAttribute("data-who") || "player", sb);
    return;
  }
  const eb = t.closest("[data-explore]");
  if (eb) {
    selectExplore(eb.getAttribute("data-explore"));
    return;
  }
  if (t.closest("[data-restart]")) {
    const js = jobStore(state.jobId);
    js.at = 0;
    js.score = 0;
    delete js.missed;
    state.score = 0;
    saveStore();
    enterQuest(0, false);
    snapCamera();
    return;
  }
  const sw = t.closest("[data-switch-job]");
  if (sw) loadWorld(sw.getAttribute("data-switch-job"));
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !settingsEl.hidden) closeSettings();
});

/* ---------- Vòng lặp vẽ ---------- */
const clock = new THREE.Clock();
let frames = 0;
let frameTime = 0;
let perfChecked = userQuality;
let firstFrame = true;
let wasFollowing = false;
const followPt = new THREE.Vector3();

function animate() {
  requestAnimationFrame(animate);
  if (scenes.open || !settingsEl.hidden) return;
  const dt = Math.min(0.05, clock.getDelta());
  const t = clock.elapsedTime;

  // Tự hạ đồ họa nếu máy chạy dưới ~22 hình/giây
  if (!perfChecked && t > 1.5) {
    frames += 1;
    frameTime += dt;
    if (frameTime > 4) {
      perfChecked = true;
      if (frames / frameTime < 22 && quality === "high") {
        quality = "low";
        applyQuality();
        showToast("Máy hơi chậm nên mình chuyển sang đồ họa Nhẹ. Đổi lại trong ⚙️.", 4500);
      }
    }
  }

  // Bám theo xe khi xe đang chạy
  const yaw = world.follow(followPt);
  if (typeof yaw === "number") {
    lookGoal.copy(followPt);
    if (!state.userOrbit) {
      sphGoal.theta = yaw + Math.PI + 0.55;
      sphGoal.phi = 1.08;
      sphGoal.r = 6.2;
    }
    wasFollowing = true;
  } else if (wasFollowing) {
    wasFollowing = false;
    if (state.mode === "quest" && state.activeId && state.phase !== "result") focusObject(state.activeId);
  }

  // Quán tính khi thả tay
  if (pointers.size === 0 && (Math.abs(velT) > 0.0002 || Math.abs(velP) > 0.0002)) {
    sphGoal.theta += velT;
    sphGoal.phi = Math.max(0.35, Math.min(1.45, sphGoal.phi + velP));
    velT *= 0.9;
    velP *= 0.85;
  }

  const k = 1 - Math.exp(-dt * 4.5);
  let d = sphGoal.theta - sph.theta;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  sph.theta += d * k;
  sph.phi += (sphGoal.phi - sph.phi) * k;
  sph.r += (sphGoal.r - sph.r) * k;
  look.lerp(lookGoal, k);
  const sp = Math.sin(sph.phi);
  camera.position.set(look.x + sph.r * sp * Math.sin(sph.theta), look.y + sph.r * Math.cos(sph.phi), look.z + sph.r * sp * Math.cos(sph.theta));
  camera.lookAt(look);

  const ko = 1 - Math.exp(-dt * 6);
  viewOff.x += (viewOff.gx - viewOff.x) * ko;
  viewOff.y += (viewOff.gy - viewOff.y) * ko;
  applyViewOffset(false);

  sun.position.copy(look).add(sunDir);
  sun.target.position.copy(look);

  // Đèn hiệu
  const q = state.mode === "quest" ? quests()[state.idx] : null;
  const beaconId = q && (state.phase === "find" || state.phase === "choose") ? q.objectId : state.mode === "explore" ? state.exploreSel : null;
  if (beaconId && objFocus(beaconId, tmpV)) {
    beacon.visible = true;
    beacon.position.set(tmpV.x, 0.2, tmpV.z);
    arrow.position.y = tmpV.y + 0.75 + Math.abs(Math.sin(t * 3.2)) * 0.22 - 0.2;
    arrow.rotation.y = t * 1.6;
    const s = 1 + ((t * 0.9) % 1) * 0.9;
    ring2.scale.setScalar(s);
    ring2.material.opacity = 1 - ((t * 0.9) % 1);
    ring.visible = state.phase !== "choose" || state.mode === "explore";
    arrow.visible = state.phase === "find" || state.mode === "explore";
  } else beacon.visible = false;

  for (let i = confetti.length - 1; i >= 0; i--) {
    const c = confetti[i];
    c.userData.v.y -= 6 * dt;
    c.userData.v.multiplyScalar(0.985);
    c.position.addScaledVector(c.userData.v, dt);
    c.rotation.x += c.userData.spin.x * dt;
    c.rotation.y += c.userData.spin.y * dt;
    c.userData.life -= dt;
    if (c.userData.life <= 0) {
      scene.remove(c);
      confetti.splice(i, 1);
    }
  }

  const tn = now();
  world.update(t, dt, {
    mode: state.mode,
    phase: state.phase,
    activeId: state.activeId,
    npc: state.npc,
    talker: tn < state.talkUntil ? state.talker : null,
    cheer: tn < state.cheerUntil
  });
  renderer.render(scene, camera);
  updateOverlays();

  if (firstFrame) {
    firstFrame = false;
    loaderEl.classList.add("is-done");
    setTimeout(() => {
      loaderEl.hidden = true;
      showHint();
    }, 450);
  }
}

/* ---------- Bắt đầu ---------- */
const hashJob = location.hash.indexOf("xe-om") !== -1 ? "xe-om" : location.hash.indexOf("phu-ho") !== -1 ? "phu-ho" : null;
const startJob = hashJob || (store.lastJob === "xe-om" ? "xe-om" : "phu-ho");
onResize();
loadWorld(startJob);
computeRegion();
viewOff.x = viewOff.gx;
viewOff.y = viewOff.gy;
applyViewOffset(true);
animate();

// Cho người kiểm thử: đọc trạng thái mà không đụng vào cảnh
window.__ehpxo3d = { state, store, camera, renderer, get world() { return world; } };
