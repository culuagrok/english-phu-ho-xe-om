/* Kịch bản nhập vai 3D và điểm chạm Khám phá.
   Mọi câu tiếng Anh, nghĩa và phiên âm lấy nguyên từ window.JOB_DATA (data/*.js). Không viết câu mới ở đây.
   type "say": bạn nói, chọn câu tiếng Anh đúng với ý tiếng Việt.
   type "hear": người trong cảnh nói tiếng Anh, bạn chọn nghĩa tiếng Việt.
   stage: trạng thái cảnh lúc bắt đầu bước đó (để mở lại đúng chỗ đang chơi). */

export const JOB_META = {
  "phu-ho": {
    title: "Phụ hồ",
    doneTitle: "Xong ca làm!",
    playerName: "Bạn",
    finalStage: { helmetOn: true },
    names: { player: "Bạn", boss: "Ông chủ", coworker: "Đồng nghiệp" }
  },
  "xe-om": {
    title: "Xe ôm",
    doneTitle: "Xong cuốc xe!",
    playerName: "Bạn",
    finalStage: { bike: "dest", pax: false, helmet: true },
    names: { player: "Bạn", tourist: "Khách" }
  }
};

const PH0 = { helmetOn: false };
const PH1 = { helmetOn: true };
const XO = (bike, pax, helmet) => ({ bike, pax, helmet });

export const WORLD_QUESTS = {
  "phu-ho": [
    {
      type: "say",
      title: "Nhận việc",
      objectId: "boss",
      objectName: "Ông chủ thầu",
      phraseId: "ph-nv-01",
      prompt: "Ngày đầu tới công trường. Ông chủ thầu áo cam đang vẫy tay. Bấm vào ông ấy để chào.",
      npc: "wave",
      stage: PH0
    },
    {
      type: "hear",
      speaker: "boss",
      title: "Nghe chủ dặn",
      objectId: "helmet",
      objectName: "Mũ bảo hộ",
      phraseId: "ph-at-03",
      prompt: "Ông chủ chỉ cái mũ vàng trên thùng gỗ. Bấm vào Mũ bảo hộ, rồi nghe ông ấy nói.",
      npc: "point",
      stage: PH0
    },
    {
      type: "say",
      title: "Hỏi việc",
      objectId: "boss",
      objectName: "Ông chủ thầu",
      phraseId: "ph-nv-04",
      prompt: "Đội mũ xong rồi. Bấm vào ông chủ để hỏi mình phải làm gì.",
      stage: PH1
    },
    {
      type: "say",
      title: "Tìm búa",
      objectId: "hammer",
      objectName: "Cái búa",
      phraseId: "ph-dc-01",
      prompt: "Chủ bảo đóng đinh. Bấm vào Cái búa trên bàn gỗ để hỏi búa ở đâu.",
      stage: PH1
    },
    {
      type: "say",
      title: "Cần xi măng",
      objectId: "cement",
      objectName: "Bao xi măng",
      phraseId: "ph-dc-05",
      prompt: "Sắp hết vữa. Bấm vào chồng Bao xi măng để nói bạn cần thêm.",
      stage: PH1
    },
    {
      type: "say",
      title: "Mượn khoan",
      objectId: "drill",
      objectName: "Máy khoan",
      phraseId: "ph-dc-02",
      prompt: "Phải khoan lỗ trên tường. Bấm vào Máy khoan màu vàng trên bàn gỗ.",
      stage: PH1
    },
    {
      type: "say",
      title: "Sàn ướt",
      objectId: "wet",
      objectName: "Vũng nước",
      phraseId: "ph-at-08",
      prompt: "Sàn phía trước trơn lắm. Bấm vào Vũng nước để nhắc mọi người.",
      stage: PH1
    },
    {
      type: "say",
      title: "Tường nứt",
      objectId: "wall",
      objectName: "Bức tường gạch",
      phraseId: "ph-sc-07",
      prompt: "Bức tường mới xây có vết nứt đen. Bấm vào Bức tường để báo.",
      stage: PH1
    },
    {
      type: "say",
      title: "Tắt điện",
      objectId: "power",
      objectName: "Tủ điện",
      phraseId: "ph-at-09",
      prompt: "Dây điện gần vũng nước, nguy hiểm! Bấm vào Tủ điện để nhờ tắt điện.",
      stage: PH1
    },
    {
      type: "say",
      title: "Hỏi lương",
      objectId: "boss",
      objectName: "Ông chủ thầu",
      phraseId: "ph-gl-06",
      prompt: "Trời ngả chiều, tan ca. Bấm vào ông chủ để hỏi lương hôm nay.",
      npc: "idle",
      sunset: true,
      stage: PH1
    },
    {
      type: "hear",
      speaker: "boss",
      title: "Chào về",
      objectId: "boss",
      objectName: "Ông chủ thầu",
      phraseId: "ph-gl-10",
      prompt: "Ông chủ vẫy tay chào bạn. Bấm vào ông ấy và nghe ông nói gì.",
      npc: "wave",
      sunset: true,
      stage: PH1
    }
  ],
  "xe-om": [
    {
      type: "say",
      title: "Đón khách",
      objectId: "tourist",
      objectName: "Khách nước ngoài",
      phraseId: "xo-dk-02",
      prompt: "Khách áo đỏ đứng trước khách sạn vẫy xe. Bấm vào khách để hỏi khách muốn đi đâu.",
      npc: "wave",
      stage: XO("hotel", false, false)
    },
    {
      type: "say",
      title: "Xem bản đồ",
      objectId: "map",
      objectName: "Điện thoại của khách",
      phraseId: "xo-hd-10",
      prompt: "Địa chỉ khó tìm. Bấm vào Điện thoại trên tay khách để nhờ chỉ trên bản đồ.",
      stage: XO("hotel", false, false)
    },
    {
      type: "say",
      title: "Đội mũ",
      objectId: "helmet",
      objectName: "Mũ bảo hiểm",
      phraseId: "xo-nn-05",
      prompt: "Chạy xe phải đội mũ. Bấm vào Mũ bảo hiểm trên ghế nhựa để đưa khách.",
      stage: XO("hotel", false, false)
    },
    {
      type: "say",
      title: "Mời lên xe",
      objectId: "bike",
      objectName: "Xe máy của bạn",
      phraseId: "xo-dk-03",
      prompt: "Khách đã đội mũ. Bấm vào Xe máy xanh để mời khách lên xe.",
      stage: XO("hotel", false, true)
    },
    {
      type: "say",
      title: "Chạy thẳng",
      objectId: "straight",
      objectName: "Mũi tên trên đường",
      phraseId: "xo-hd-01",
      prompt: "Khách ngồi vững rồi. Bấm vào Mũi tên xanh trên mặt đường để chạy.",
      stage: XO("hotel", true, true)
    },
    {
      type: "hear",
      speaker: "tourist",
      title: "Nghe khách chỉ đường",
      objectId: "traffic",
      objectName: "Đèn giao thông",
      phraseId: "xo-hd-04",
      prompt: "Tới ngã tư, đèn đang đỏ. Bấm vào Đèn giao thông, khách sẽ nói đi đường nào.",
      stage: XO("light", true, true)
    },
    {
      type: "hear",
      speaker: "tourist",
      title: "Nghe khách bảo dừng",
      objectId: "stop",
      objectName: "Biển STOP",
      phraseId: "xo-hd-05",
      prompt: "Gần tới quán cà phê. Bấm vào Biển STOP đỏ bên vỉa hè, khách sẽ nói.",
      stage: XO("road", true, true)
    },
    {
      type: "say",
      title: "Báo giá",
      objectId: "price",
      objectName: "Bảng giá trên xe",
      phraseId: "xo-bg-03",
      prompt: "Tới nơi. Khách hỏi giá. Bấm vào Bảng giá vàng bên hông xe để báo giá.",
      sunset: true,
      stage: XO("dest", true, true)
    },
    {
      type: "say",
      title: "Trả bằng QR",
      objectId: "qr",
      objectName: "Bảng mã QR",
      phraseId: "xo-tt-12",
      prompt: "Khách không có tiền mặt. Bấm vào Bảng mã QR trước quán để mời khách quét.",
      sunset: true,
      stage: XO("dest", true, true)
    },
    {
      type: "say",
      title: "Chào khách",
      objectId: "tourist",
      objectName: "Khách nước ngoài",
      phraseId: "xo-nn-10",
      prompt: "Khách xuống xe, vẫy tay cảm ơn. Bấm vào khách để chúc khách đi vui.",
      npc: "wave",
      sunset: true,
      stage: XO("dest", false, true)
    }
  ]
};

/* vi: tên vật tiếng Việt. en: chữ tiếng Anh có trong thẻ từ hoặc câu của data. */
export const EXPLORE_ITEMS = {
  "phu-ho": {
    boss: { vi: "Ông chủ", en: "boss", phraseId: "ph-nv-06" },
    coworker: { vi: "Đồng nghiệp", phraseId: "ph-at-01" },
    hammer: { vi: "Cái búa", en: "hammer", phraseId: "ph-dc-01" },
    drill: { vi: "Máy khoan", en: "drill", phraseId: "ph-dc-02" },
    cement: { vi: "Xi măng", en: "cement", phraseId: "ph-dc-05" },
    bricks: { vi: "Gạch", en: "brick", phraseId: "ph-dc-04" },
    shovel: { vi: "Cát và xẻng", en: "shovel", phraseId: "ph-dc-07" },
    ladder: { vi: "Cái thang", en: "ladder", phraseId: "ph-dc-08" },
    helmet: { vi: "Mũ bảo hộ", en: "helmet", phraseId: "ph-at-03" },
    wet: { vi: "Sàn ướt", en: "floor", phraseId: "ph-at-08" },
    power: { vi: "Tủ điện", en: "wire", phraseId: "ph-at-09" },
    wall: { vi: "Tường nứt", en: "wall", phraseId: "ph-sc-07" },
    water: { vi: "Xô nước", en: "water", phraseId: "ph-dc-11" }
  },
  "xe-om": {
    tourist: { vi: "Khách nước ngoài", phraseId: "xo-nn-03" },
    bike: { vi: "Xe máy của bạn", phraseId: "xo-dk-05" },
    helmet: { vi: "Mũ bảo hiểm", en: "helmet", phraseId: "xo-nn-06" },
    hotel: { vi: "Khách sạn", en: "hotel", phraseId: "xo-ck-07" },
    map: { vi: "Bản đồ", en: "map", phraseId: "xo-hd-10" },
    straight: { vi: "Đi thẳng", en: "straight", phraseId: "xo-hd-01" },
    traffic: { vi: "Đèn giao thông", phraseId: "xo-hd-04" },
    stop: { vi: "Điểm dừng", en: "stop", phraseId: "xo-hd-05" },
    price: { vi: "Bảng giá", en: "money", phraseId: "xo-bg-03" },
    qr: { vi: "Mã QR", phraseId: "xo-tt-12" },
    street: { vi: "Xe cộ trên đường", en: "street", phraseId: "xo-nn-07" }
  }
};

function allPhrases(jobId) {
  const job = window.JOB_DATA && window.JOB_DATA[jobId];
  const out = [];
  if (!job) return out;
  job.situations.forEach((s) => s.phrases.forEach((p) => out.push(p)));
  return out;
}

export function resolvePhrase(jobId, phraseId) {
  return allPhrases(jobId).find((p) => p.id === phraseId) || null;
}

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = a[i];
    a[i] = a[j];
    a[j] = t;
  }
  return a;
}

/* 3 lựa chọn: 1 đúng + 2 nhiễu khác chữ (khác cả câu Anh lẫn nghĩa Việt). */
export function buildChoices(jobId, correct) {
  if (!correct) return [];
  const pool = shuffle(allPhrases(jobId).filter((p) => p.id !== correct.id));
  const picked = [correct];
  for (const p of pool) {
    if (picked.length >= 3) break;
    if (picked.some((q) => q.en === p.en || q.vi === p.vi)) continue;
    picked.push(p);
  }
  return shuffle(picked);
}
