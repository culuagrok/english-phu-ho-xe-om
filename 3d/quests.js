/* Kịch bản nhập vai 3D & điểm chạm Khám phá — lấy nguyên câu và phiên âm từ window.JOB_DATA. */

function findPhrase(jobId, phraseId) {
  const job = window.JOB_DATA && window.JOB_DATA[jobId];
  if (!job) return null;
  for (const sit of job.situations) {
    for (const p of sit.phrases) {
      if (p.id === phraseId) return p;
    }
  }
  return null;
}

export const WORLD_QUESTS = {
  "phu-ho": [
    {
      objectId: "boss",
      objectName: "Ông chủ thầu",
      phraseId: "ph-nv-01",
      speaker: "Bạn (Phụ hồ)",
      prompt: "Ngày đầu tới công trường! Bấm vào Ông chủ thầu đang vẫy tay để chào nhận việc.",
      npcAction: "wave"
    },
    {
      objectId: "hammer",
      objectName: "Cái búa",
      phraseId: "ph-dc-01",
      speaker: "Bạn (Phụ hồ)",
      prompt: "Bạn cần đóng đinh nhưng chưa biết búa đâu. Bấm vào Cái búa trên bàn gỗ để học cách hỏi!",
      npcAction: "idle"
    },
    {
      objectId: "cement",
      objectName: "Bao xi măng",
      phraseId: "ph-dc-05",
      speaker: "Bạn (Phụ hồ)",
      prompt: "Sắp hết vữa xây tường. Bấm vào chồng Bao xi măng để nói bạn cần thêm xi măng.",
      npcAction: "idle"
    },
    {
      objectId: "drill",
      objectName: "Máy khoan",
      phraseId: "ph-dc-02",
      speaker: "Bạn (Phụ hồ)",
      prompt: "Cần khoan tường. Bấm vào Máy khoan màu vàng trên bàn gỗ.",
      npcAction: "idle"
    },
    {
      objectId: "wet",
      objectName: "Vũng nước sàn ướt",
      phraseId: "ph-at-08",
      speaker: "Bạn (Phụ hồ)",
      prompt: "Sàn phía trước rất trơn! Bấm vào Vũng nước để cảnh báo đồng nghiệp.",
      npcAction: "idle"
    },
    {
      objectId: "helmet",
      objectName: "Mũ bảo hộ",
      phraseId: "ph-at-03",
      speaker: "Bạn (Phụ hồ)",
      prompt: "Đồng nghiệp quên đội mũ khi vào khu thi công. Bấm vào Mũ bảo hộ vàng trên thùng gỗ.",
      npcAction: "idle"
    },
    {
      objectId: "wall",
      objectName: "Vết nứt trên tường",
      phraseId: "ph-sc-07",
      speaker: "Bạn (Phụ hồ)",
      prompt: "Bức tường gạch mới xây bị nứt! Bấm vào Bức tường gạch để báo ngay cho chủ.",
      npcAction: "idle"
    },
    {
      objectId: "boss",
      objectName: "Ông chủ thầu",
      phraseId: "ph-gl-06",
      speaker: "Bạn (Phụ hồ)",
      prompt: "Trời đã ngả chiều tan ca. Bấm vào Ông chủ thầu để hỏi lương hôm nay.",
      npcAction: "wave",
      sunset: true
    }
  ],
  "xe-om": [
    {
      objectId: "tourist",
      objectName: "Khách nước ngoài",
      phraseId: "xo-dk-02",
      speaker: "Bạn (Tài xế)",
      prompt: "Khách Tây đang vẫy xe trước khách sạn! Bấm vào Khách nước ngoài để hỏi điểm đến.",
      npcAction: "wave"
    },
    {
      objectId: "helmet",
      objectName: "Mũ bảo hiểm",
      phraseId: "xo-nn-05",
      speaker: "Bạn (Tài xế)",
      prompt: "Trước khi chạy phải đội mũ bảo hiểm. Bấm vào Mũ bảo hiểm xanh để đưa cho khách.",
      npcAction: "idle",
      onCompleteFlag: "helmetWorn"
    },
    {
      objectId: "map",
      objectName: "Điện thoại bản đồ",
      phraseId: "xo-hd-10",
      speaker: "Bạn (Tài xế)",
      prompt: "Địa chỉ hơi khó tìm. Bấm vào Điện thoại bản đồ để nhờ khách chỉ trên map.",
      npcAction: "idle"
    },
    {
      objectId: "straight",
      objectName: "Mũi tên đi thẳng",
      phraseId: "xo-hd-01",
      speaker: "Bạn (Tài xế)",
      prompt: "Đường thoáng! Bấm vào Mũi tên xanh trên mặt đường để bắt đầu chạy thẳng.",
      driving: true
    },
    {
      objectId: "traffic",
      objectName: "Đèn giao thông",
      phraseId: "xo-hd-04",
      speaker: "Bạn (Tài xế)",
      prompt: "Tới ngã tư đèn đỏ phía trước. Bấm vào Cột đèn giao thông để xác nhận rẽ trái.",
      driving: true,
      turnLeft: true
    },
    {
      objectId: "stop",
      objectName: "Biển STOP vỉa hè",
      phraseId: "xo-hd-05",
      speaker: "Khách nói / Bạn xác nhận",
      prompt: "Tới gần điểm trả khách rồi. Bấm vào Biển STOP đỏ bên vỉa hè để dừng xe.",
      npcAction: "idle"
    },
    {
      objectId: "price",
      objectName: "Bảng giá 50,000đ",
      phraseId: "xo-bg-03",
      speaker: "Bạn (Tài xế)",
      prompt: "Khách hỏi giá chuyến đi. Bấm vào Bảng giá 50,000đ để báo giá tiếng Anh.",
      npcAction: "idle",
      sunset: true
    },
    {
      objectId: "qr",
      objectName: "Bảng mã QR",
      phraseId: "xo-tt-12",
      speaker: "Bạn (Tài xế)",
      prompt: "Khách không có tiền mặt. Bấm vào Bảng mã QR để mời khách quét mã thanh toán.",
      npcAction: "wave",
      sunset: true
    }
  ]
};

export const EXPLORE_ITEMS = {
  "phu-ho": {
    boss: { title: "Ông chủ (boss)", phraseId: "ph-nv-06" },
    hammer: { title: "Cái búa (hammer)", phraseId: "ph-dc-01" },
    drill: { title: "Máy khoan (drill)", phraseId: "ph-dc-02" },
    cement: { title: "Xi măng (cement)", phraseId: "ph-dc-05" },
    shovel: { title: "Cát & Xẻng (shovel)", phraseId: "ph-dc-07" },
    ladder: { title: "Cái thang (ladder)", phraseId: "ph-dc-08" },
    helmet: { title: "Mũ bảo hộ (helmet)", phraseId: "ph-at-03" },
    wet: { title: "Sàn ướt (wet floor)", phraseId: "ph-at-08" },
    power: { title: "Tủ điện (power)", phraseId: "ph-at-09" },
    wall: { title: "Tường bị nứt (wall)", phraseId: "ph-sc-07" },
    water: { title: "Xô nước (water)", phraseId: "ph-dc-11" }
  },
  "xe-om": {
    tourist: { title: "Khách nước ngoài", phraseId: "xo-dk-02" },
    bike: { title: "Xe máy (tài xế)", phraseId: "xo-dk-05" },
    helmet: { title: "Mũ bảo hiểm (helmet)", phraseId: "xo-nn-05" },
    hotel: { title: "Khách sạn (hotel)", phraseId: "xo-ck-07" },
    map: { title: "Bản đồ (map)", phraseId: "xo-hd-10" },
    straight: { title: "Đi thẳng (straight)", phraseId: "xo-hd-01" },
    traffic: { title: "Đèn đỏ (light)", phraseId: "xo-hd-04" },
    stop: { title: "Dừng xe (stop)", phraseId: "xo-hd-05" },
    price: { title: "Báo giá (50,000đ)", phraseId: "xo-bg-03" },
    qr: { title: "Thanh toán QR", phraseId: "xo-tt-12" }
  }
};

export function resolvePhrase(jobId, phraseId) {
  return findPhrase(jobId, phraseId);
}

export function buildChoices(jobId, correctPhrase) {
  const job = window.JOB_DATA && window.JOB_DATA[jobId];
  if (!job || !correctPhrase) return [];
  const all = [];
  job.situations.forEach((s) => s.phrases.forEach((p) => all.push(p)));
  const others = all.filter((p) => p.id !== correctPhrase.id);
  // Shuffle and pick 2 distractors
  for (let i = others.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [others[i], others[j]] = [others[j], others[i]];
  }
  const opts = [correctPhrase, others[0], others[1]].filter(Boolean);
  for (let i = opts.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [opts[i], opts[j]] = [opts[j], opts[i]];
  }
  return opts;
}
