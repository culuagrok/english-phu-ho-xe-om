/* Kiểm tra nhanh dữ liệu bài học (chạy local bằng: node scripts/check-data.mjs) */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const root = path.resolve(import.meta.dirname, "..");
const sandbox = { window: {} };
vm.createContext(sandbox);

for (const rel of ["data/phu-ho.js", "data/xe-om.js", "js/icons.js"]) {
  const code = fs.readFileSync(path.join(root, rel), "utf8");
  vm.runInContext(code, sandbox, { filename: rel });
}

const jobs = sandbox.window.JOB_DATA || {};
const icons = sandbox.window.ICONS || {};
const errors = [];

const expectedJobs = ["phu-ho", "xe-om"];
for (const jid of expectedJobs) {
  const job = jobs[jid];
  if (!job) {
    errors.push(`Thiếu nghề ${jid}`);
    continue;
  }
  const seenIds = new Set();
  const seenEn = new Set();
  let phraseCount = 0;

  for (const sit of job.situations) {
    if (sit.phrases.length < 8 || sit.phrases.length > 12) {
      errors.push(`${jid}/${sit.id}: số câu ${sit.phrases.length} ngoài khoảng 8-12`);
    }
    for (const p of sit.phrases) {
      phraseCount += 1;
      if (seenIds.has(p.id)) errors.push(`${jid}: trùng id ${p.id}`);
      seenIds.add(p.id);
      if (!p.en || !p.vi || !p.say) errors.push(`${jid}/${p.id}: thiếu trường en/vi/say`);
      const normEn = p.en.trim().toLowerCase();
      if (seenEn.has(normEn)) errors.push(`${jid}/${p.id}: trùng câu tiếng Anh "${p.en}"`);
      seenEn.add(normEn);
      if (/(?:^|[\s-])[^\s-]*[kl](?:[\s.,!?]|$)/i.test(p.say)) {
        errors.push(`${jid}/${p.id}: phiên âm "${p.say}" có tiếng kết thúc bằng k hoặc l`);
      }
      if (/ain(?:[\s.,!?]|$)/i.test(p.say)) {
        errors.push(`${jid}/${p.id}: phiên âm "${p.say}" chứa vần không có trong tiếng Việt (-ain)`);
      }
    }
  }

  const levelIds = new Set((job.levels || [{ id: 1 }]).map((l) => String(l.id)));
  const perLevel = {};
  const seenIcons = new Set();
  for (const sit of job.situations) {
    if (sit.icon && !icons[sit.icon]) errors.push(`${jid}/${sit.id}: thiếu icon tình huống "${sit.icon}"`);
  }
  for (const c of job.cards) {
    const lv = String(c.level || 1);
    if (!levelIds.has(lv)) errors.push(`${jid}/${c.id}: cấp "${lv}" không có trong levels`);
    perLevel[lv] = (perLevel[lv] || 0) + 1;
    if (seenIcons.has(c.icon)) errors.push(`${jid}/${c.id}: icon "${c.icon}" bị dùng hai lần (quiz hình sẽ trùng)`);
    seenIcons.add(c.icon);
    if (seenIds.has(c.id)) errors.push(`${jid}: trùng id ${c.id}`);
    seenIds.add(c.id);
    if (!c.en || !c.vi || !c.say) errors.push(`${jid}/${c.id}: thiếu trường en/vi/say`);
    if (!icons[c.icon]) errors.push(`${jid}/${c.id}: thiếu icon "${c.icon}" trong js/icons.js`);
    if (/(?:^|[\s-])[^\s-]*[kl](?:[\s.,!?]|$)/i.test(c.say)) {
      errors.push(`${jid}/${c.id}: phiên âm "${c.say}" có tiếng kết thúc bằng k hoặc l`);
    }
  }

  for (const lv of levelIds) {
    if ((perLevel[lv] || 0) < 4) errors.push(`${jid}: cấp ${lv} chỉ có ${perLevel[lv] || 0} thẻ (cần ít nhất 4 cho quiz)`);
  }
  const lvText = [...levelIds].map((lv) => `cấp ${lv}: ${perLevel[lv] || 0}`).join(", ");
  console.log(`${jid}: ${job.situations.length} tình huống, ${phraseCount} câu, ${job.cards.length} thẻ (${lvText})`);
}

// Kiểm tra đồng bộ ?v= trong index.html với VERSION trong sw.js
const indexHtml = fs.readFileSync(path.join(root, "index.html"), "utf8");
const swJs = fs.readFileSync(path.join(root, "sw.js"), "utf8");
const htmlVersions = [...new Set([...indexHtml.matchAll(/\?v=(\d+)/g)].map((m) => m[1]))];
const swVerMatch = swJs.match(/var\s+VERSION\s*=\s*"(\d+)"/);
if (htmlVersions.length !== 1) {
  errors.push(`index.html có nhiều phiên bản ?v= khác nhau: ${htmlVersions.join(", ")}`);
}
if (!swVerMatch) {
  errors.push("sw.js thiếu khai báo var VERSION = \"...\"");
} else if (htmlVersions[0] && swVerMatch[1] !== htmlVersions[0]) {
  errors.push(`Lệch phiên bản cache: index.html dùng ?v=${htmlVersions[0]} nhưng sw.js dùng VERSION="${swVerMatch[1]}"`);
}

if (errors.length) {
  console.error("PHÁT HIỆN LỖI DỮ LIỆU:");
  for (const e of errors) console.error(" -", e);
  process.exit(1);
}
console.log("OK: Dữ liệu hợp lệ.");
