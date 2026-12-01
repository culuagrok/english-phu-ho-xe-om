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

  for (const c of job.cards) {
    if (seenIds.has(c.id)) errors.push(`${jid}: trùng id ${c.id}`);
    seenIds.add(c.id);
    if (!c.en || !c.vi || !c.say) errors.push(`${jid}/${c.id}: thiếu trường en/vi/say`);
    if (!icons[c.icon]) errors.push(`${jid}/${c.id}: thiếu icon "${c.icon}" trong js/icons.js`);
    if (/(?:^|[\s-])[^\s-]*[kl](?:[\s.,!?]|$)/i.test(c.say)) {
      errors.push(`${jid}/${c.id}: phiên âm "${c.say}" có tiếng kết thúc bằng k hoặc l`);
    }
  }

  console.log(`${jid}: ${job.situations.length} tình huống, ${phraseCount} câu, ${job.cards.length} thẻ`);
}

if (errors.length) {
  console.error("PHÁT HIỆN LỖI DỮ LIỆU:");
  for (const e of errors) console.error(" -", e);
  process.exit(1);
}
console.log("OK: Dữ liệu hợp lệ.");
