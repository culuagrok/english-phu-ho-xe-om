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
    finalStage: { helmetOn: true, gloves: true },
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

/* Phụ hồ: mặc định đã đội mũ, đeo găng; leak = ống nước đang rò; mixerOff = máy trộn hỏng. */
const PH = (o) => Object.assign({ helmetOn: true, gloves: true, leak: false, mixerOff: false }, o);
/* Xe ôm: bike = chỗ xe (hotel | light | turn | road | dest); wait = khách còn trong khách sạn. */
const XO = (bike, pax, helmet, wait) => ({ bike, pax, helmet, wait: !!wait });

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
      stage: PH({ helmetOn: false, gloves: false })
    },
    {
      type: "say",
      title: "Hỏi giờ làm",
      objectId: "clock",
      objectName: "Đồng hồ",
      phraseId: "ph-gl-01",
      prompt: "Đồng hồ trên cửa Ban chỉ huy chỉ 7 giờ kém 10. Bấm vào Đồng hồ để hỏi mấy giờ bắt đầu.",
      stage: PH({ helmetOn: false, gloves: false })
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
      stage: PH({ helmetOn: false, gloves: false })
    },
    {
      type: "say",
      title: "Xin găng tay",
      objectId: "gloves",
      objectName: "Găng tay",
      phraseId: "ph-dc-09",
      prompt: "Đội mũ rồi. Tay không có gì che. Bấm vào đôi Găng tay cam trên thùng nhựa xanh để xin.",
      stage: PH({ gloves: false })
    },
    {
      type: "say",
      title: "Hỏi việc",
      objectId: "boss",
      objectName: "Ông chủ thầu",
      phraseId: "ph-nv-04",
      prompt: "Đồ bảo hộ đủ rồi. Bấm vào ông chủ để hỏi mình phải làm gì.",
      stage: PH()
    },
    {
      type: "say",
      title: "Nhờ nói chậm",
      objectId: "boss",
      objectName: "Ông chủ thầu",
      phraseId: "ph-nv-10",
      prompt: "Ông chủ nói một tràng nhanh quá, bạn nghe không kịp. Bấm vào ông ấy để nhờ nói chậm.",
      stage: PH()
    },
    {
      type: "say",
      title: "Tìm búa",
      objectId: "hammer",
      objectName: "Cái búa",
      phraseId: "ph-dc-01",
      prompt: "Chủ bảo đóng đinh. Bấm vào Cái búa trên bàn gỗ để hỏi búa ở đâu.",
      stage: PH()
    },
    {
      type: "say",
      title: "Xin đinh",
      objectId: "nails",
      objectName: "Hộp đinh",
      phraseId: "ph-dc-03",
      prompt: "Có búa rồi mà chưa có đinh. Bấm vào Hộp đinh ở góc bàn gỗ để xin.",
      stage: PH()
    },
    {
      type: "say",
      title: "Tìm gạch",
      objectId: "bricks",
      objectName: "Chồng gạch",
      phraseId: "ph-dc-04",
      prompt: "Chủ bảo chuyển gạch tới bức tường. Bấm vào Chồng gạch trên pallet gỗ để hỏi gạch ở đâu.",
      stage: PH()
    },
    {
      type: "hear",
      speaker: "coworker",
      title: "Coi chừng đầu",
      objectId: "hook",
      objectName: "Kiện gạch trên móc cẩu",
      phraseId: "ph-at-02",
      prompt: "Cẩu tháp đang thả kiện gạch xuống ngay trên đầu bạn! Bấm vào Kiện gạch, nghe đồng nghiệp hét.",
      stage: PH()
    },
    {
      type: "hear",
      speaker: "coworker",
      title: "Leo thang",
      objectId: "ladder",
      objectName: "Cái thang",
      phraseId: "ph-at-11",
      prompt: "Bạn sắp leo thang lên giàn giáo. Bấm vào Cái thang, nghe đồng nghiệp dặn.",
      stage: PH()
    },
    {
      type: "say",
      title: "Cần xi măng",
      objectId: "cement",
      objectName: "Bao xi măng",
      phraseId: "ph-dc-05",
      prompt: "Sắp hết vữa. Bấm vào chồng Bao xi măng để nói bạn cần thêm.",
      stage: PH()
    },
    {
      type: "say",
      title: "Xin cái xẻng",
      objectId: "shovel",
      objectName: "Cát và xẻng",
      phraseId: "ph-dc-07",
      prompt: "Phải xúc cát trộn vữa. Bấm vào đống Cát có cắm xẻng để nhờ đưa xẻng.",
      stage: PH()
    },
    {
      type: "say",
      title: "Máy trộn dừng",
      objectId: "mixer",
      objectName: "Máy trộn bê tông",
      phraseId: "ph-sc-03",
      prompt: "Máy trộn cam bỗng đứng im, bốc khói đen. Bấm vào Máy trộn để báo.",
      stage: PH({ mixerOff: true })
    },
    {
      type: "say",
      title: "Nhờ kiểm tra",
      objectId: "coworker",
      objectName: "Đồng nghiệp áo xanh",
      phraseId: "ph-sc-09",
      prompt: "Bạn không biết sửa máy. Bấm vào Đồng nghiệp áo xanh đang đóng búa để nhờ kiểm tra.",
      stage: PH({ mixerOff: true })
    },
    {
      type: "say",
      title: "Mượn khoan",
      objectId: "drill",
      objectName: "Máy khoan",
      phraseId: "ph-dc-02",
      prompt: "Máy trộn chạy lại rồi. Giờ phải khoan lỗ trên tường. Bấm vào Máy khoan vàng trên bàn gỗ.",
      stage: PH()
    },
    {
      type: "say",
      title: "Hỏi giờ ăn",
      objectId: "lunch",
      objectName: "Chỗ ăn trưa",
      phraseId: "ph-gl-12",
      prompt: "Gần trưa, bụng đói. Có cơm hộp dưới bạt xanh. Bấm vào Chỗ ăn trưa để hỏi mấy giờ ăn.",
      stage: PH()
    },
    {
      type: "say",
      title: "Ống nước rò",
      objectId: "pipe",
      objectName: "Ống nước",
      phraseId: "ph-sc-06",
      prompt: "Ăn xong quay lại, thấy khớp nối ống nước xịt nước ra sàn. Bấm vào Ống nước để báo.",
      stage: PH({ leak: true })
    },
    {
      type: "say",
      title: "Sàn ướt",
      objectId: "wet",
      objectName: "Vũng nước",
      phraseId: "ph-at-08",
      prompt: "Ống đã khóa nhưng sàn còn trơn lắm. Bấm vào Vũng nước để nhắc mọi người.",
      stage: PH()
    },
    {
      type: "say",
      title: "Tắt điện",
      objectId: "power",
      objectName: "Tủ điện",
      phraseId: "ph-at-09",
      prompt: "Dây điện chạy gần vũng nước, nguy hiểm! Bấm vào Tủ điện để nhờ tắt điện.",
      stage: PH()
    },
    {
      type: "say",
      title: "Tường nứt",
      objectId: "wall",
      objectName: "Bức tường gạch",
      phraseId: "ph-sc-07",
      prompt: "Bức tường mới xây có vết nứt đen. Bấm vào Bức tường để báo.",
      stage: PH()
    },
    {
      type: "say",
      title: "Khiêng xà sắt",
      objectId: "beam",
      objectName: "Xà sắt",
      phraseId: "ph-sc-11",
      prompt: "Phải dời hai cây xà sắt đỏ, một mình không nổi. Bấm vào Xà sắt để nhờ đồng nghiệp khiêng phụ.",
      stage: PH()
    },
    {
      type: "say",
      title: "Bị thương",
      objectId: "firstaid",
      objectName: "Hộp cứu thương",
      phraseId: "ph-at-10",
      prompt: "Lúc khiêng, cánh tay bạn bị cạnh sắt cào trầy. Bấm vào Hộp cứu thương trên vách Ban chỉ huy để báo.",
      stage: PH()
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
      stage: PH()
    },
    {
      type: "say",
      title: "Cảm ơn",
      objectId: "boss",
      objectName: "Ông chủ thầu",
      phraseId: "ph-gl-11",
      prompt: "Ông chủ đưa tiền công cho bạn. Bấm vào ông ấy để cảm ơn.",
      sunset: true,
      stage: PH()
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
      stage: PH()
    }
  ],
  "xe-om": [
    {
      type: "say",
      title: "Báo chỗ đứng",
      objectId: "hotel",
      objectName: "Khách sạn",
      phraseId: "xo-ck-07",
      prompt: "Có khách đặt xe, gọi điện hỏi bạn đang ở đâu. Bấm vào Khách sạn để nói bạn đứng trước khách sạn.",
      stage: XO("hotel", false, false, true)
    },
    {
      type: "say",
      title: "Tả áo",
      objectId: "bike",
      objectName: "Xe máy của bạn",
      phraseId: "xo-ck-09",
      prompt: "Khách hỏi làm sao nhận ra bạn. Bạn đang mặc áo xanh lá. Bấm vào Xe máy xanh để nói.",
      stage: XO("hotel", false, false, true)
    },
    {
      type: "say",
      title: "Đúng khách chưa",
      objectId: "tourist",
      objectName: "Khách nước ngoài",
      phraseId: "xo-dk-10",
      prompt: "Một khách áo đỏ bước ra vẫy tay. Bấm vào khách để hỏi có đúng chuyến của khách không.",
      npc: "wave",
      stage: XO("hotel", false, false)
    },
    {
      type: "say",
      title: "Hỏi điểm đến",
      objectId: "tourist",
      objectName: "Khách nước ngoài",
      phraseId: "xo-dk-02",
      prompt: "Đúng khách rồi. Bấm vào khách để hỏi khách muốn đi đâu.",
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
      type: "hear",
      speaker: "tourist",
      title: "Nghe khách hỏi",
      objectId: "tourist",
      objectName: "Khách nước ngoài",
      phraseId: "xo-hd-08",
      prompt: "Khách nhìn bản đồ rồi hỏi bạn. Bấm vào khách và nghe khách nói gì.",
      stage: XO("hotel", false, false)
    },
    {
      type: "say",
      title: "Gần thôi",
      objectId: "map",
      objectName: "Điện thoại của khách",
      phraseId: "xo-hd-06",
      prompt: "Quán cà phê chỉ cách vài con đường. Bấm vào Bản đồ trên điện thoại để trả lời khách.",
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
      title: "Nắm chặt",
      objectId: "tourist",
      objectName: "Khách nước ngoài",
      phraseId: "xo-dk-07",
      prompt: "Khách ngồi sau, tay còn để không. Bấm vào khách để dặn nắm chặt.",
      stage: XO("hotel", true, true)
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
      type: "say",
      title: "Đường đông",
      objectId: "street",
      objectName: "Xe cộ trên đường",
      phraseId: "xo-nn-07",
      prompt: "Đang chờ đèn đỏ. Xe máy, ô tô chạy qua ầm ầm. Bấm vào dòng xe để nói với khách.",
      stage: XO("light", true, true)
    },
    {
      type: "say",
      title: "Hỏi quê khách",
      objectId: "tourist",
      objectName: "Khách nước ngoài",
      phraseId: "xo-nn-03",
      prompt: "Đèn đỏ còn lâu. Bấm vào khách ngồi sau để hỏi khách từ đâu đến.",
      stage: XO("light", true, true)
    },
    {
      type: "hear",
      speaker: "tourist",
      title: "Nghe khách chỉ đường",
      objectId: "traffic",
      objectName: "Đèn giao thông",
      phraseId: "xo-hd-04",
      prompt: "Đèn sắp xanh. Bấm vào Đèn giao thông, khách sẽ nói đi đường nào.",
      stage: XO("light", true, true)
    },
    {
      type: "say",
      title: "Ổ gà",
      objectId: "hole",
      objectName: "Ổ gà",
      phraseId: "xo-nn-09",
      prompt: "Rẽ xong. Phía trước có ổ gà và cọc tiêu, khách hơi sợ. Bấm vào Ổ gà để trấn an khách.",
      stage: XO("turn", true, true)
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
      type: "hear",
      speaker: "tourist",
      title: "Khách hỏi giá",
      objectId: "tourist",
      objectName: "Khách nước ngoài",
      phraseId: "xo-bg-01",
      prompt: "Tới nơi lúc trời chiều. Bấm vào khách và nghe khách hỏi.",
      sunset: true,
      stage: XO("dest", true, true)
    },
    {
      type: "say",
      title: "Báo giá",
      objectId: "price",
      objectName: "Bảng giá trên xe",
      phraseId: "xo-bg-03",
      prompt: "Khách hỏi giá. Bấm vào Bảng giá vàng bên hông xe để báo giá.",
      sunset: true,
      stage: XO("dest", true, true)
    },
    {
      type: "say",
      title: "Hỏi cách trả",
      objectId: "tourist",
      objectName: "Khách nước ngoài",
      phraseId: "xo-tt-02",
      prompt: "Khách đồng ý giá. Bấm vào khách để hỏi trả tiền mặt hay thẻ.",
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
    water: { vi: "Xô nước", en: "water", phraseId: "ph-dc-11" },
    nails: { vi: "Hộp đinh", en: "nail", phraseId: "ph-dc-03" },
    gloves: { vi: "Găng tay", en: "gloves", phraseId: "ph-dc-09" },
    clock: { vi: "Đồng hồ", phraseId: "ph-gl-01" },
    hook: { vi: "Cẩu tháp", phraseId: "ph-at-02" },
    mixer: { vi: "Máy trộn", phraseId: "ph-sc-04" },
    lunch: { vi: "Cơm trưa", phraseId: "ph-gl-12" },
    pipe: { vi: "Ống nước", phraseId: "ph-sc-06" },
    beam: { vi: "Xà sắt", phraseId: "ph-sc-08" },
    firstaid: { vi: "Hộp cứu thương", phraseId: "ph-at-12" }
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
    street: { vi: "Xe cộ trên đường", en: "street", phraseId: "xo-nn-07" },
    hole: { vi: "Ổ gà", phraseId: "xo-nn-09" }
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
