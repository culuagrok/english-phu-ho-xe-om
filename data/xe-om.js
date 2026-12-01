/* Bài Xe ôm. Thêm câu mới theo mẫu trong README.md — không sửa file js/app.js. */
window.JOB_DATA = window.JOB_DATA || {};
window.JOB_DATA["xe-om"] = {
  id: "xe-om",
  title: "Xe ôm",
  kicker: "Grab, Be, xe truyền thống",
  intro: "Câu nói khi đón khách, chỉ đường, báo giá và nhận tiền.",
  situations: [
    {
      id: "don-khach",
      title: "Đón khách",
      phrases: [
        { id: "xo-dk-01", en: "Hello!", vi: "Xin chào!", say: "he-lô!" },
        { id: "xo-dk-02", en: "Where do you want to go?", vi: "Anh/chị muốn đi đâu?", say: "que đu iu quón tu gô?" },
        { id: "xo-dk-03", en: "Please get on.", vi: "Mời lên xe.", say: "p-lít gét on." },
        { id: "xo-dk-04", en: "Do you have the address?", vi: "Anh/chị có địa chỉ không?", say: "đu iu háp đơ a-đrét?" },
        { id: "xo-dk-05", en: "I am your driver.", vi: "Tôi là tài xế.", say: "ai am io đrai-vơ." },
        { id: "xo-dk-06", en: "Please sit behind me.", vi: "Ngồi phía sau tôi nhé.", say: "p-lít xít bi-hai mi." },
        { id: "xo-dk-07", en: "Hold on tight.", vi: "Nắm chặt nhé.", say: "hôn on tai." },
        { id: "xo-dk-08", en: "Are you ready?", vi: "Sẵn sàng chưa?", say: "a iu re-đi?" },
        { id: "xo-dk-09", en: "We can go now.", vi: "Đi được rồi.", say: "qui can gô nao." },
        { id: "xo-dk-10", en: "Is this your ride?", vi: "Đúng chuyến của anh/chị không?", say: "id đít io rai?" },
        { id: "xo-dk-11", en: "What is your name?", vi: "Tên anh/chị là gì?", say: "quất id io nêm?" },
        { id: "xo-dk-12", en: "Here is a raincoat.", vi: "Áo mưa của anh/chị đây.", say: "hia id ơ rên-cốt." }
      ]
    },
    {
      id: "hoi-duong",
      title: "Hỏi đường, chỉ đường",
      phrases: [
        { id: "xo-hd-01", en: "Go straight.", vi: "Đi thẳng.", say: "gô x-trết." },
        { id: "xo-hd-02", en: "Turn left.", vi: "Rẽ trái.", say: "tớn lép." },
        { id: "xo-hd-03", en: "Turn right.", vi: "Rẽ phải.", say: "tớn rai." },
        { id: "xo-hd-04", en: "Turn left at the light.", vi: "Rẽ trái ở đèn đỏ.", say: "tớn lép át đơ lai." },
        { id: "xo-hd-05", en: "Stop here, please.", vi: "Dừng ở đây nhé.", say: "x-tóp hia, p-lít." },
        { id: "xo-hd-06", en: "It is near.", vi: "Gần đây thôi.", say: "ít id nia." },
        { id: "xo-hd-07", en: "It is far.", vi: "Xa đó.", say: "ít id pha." },
        { id: "xo-hd-08", en: "How far is it?", vi: "Còn xa không?", say: "hao pha id ít?" },
        { id: "xo-hd-09", en: "I do not know the way.", vi: "Tôi không biết đường.", say: "ai đu nót nô đơ quây." },
        { id: "xo-hd-10", en: "Can you show me on the map?", vi: "Chỉ giúp tôi trên bản đồ được không?", say: "can iu sô mi on đơ máp?" },
        { id: "xo-hd-11", en: "Go to the corner.", vi: "Đi tới góc đường.", say: "gô tu đơ co-nơ." },
        { id: "xo-hd-12", en: "U-turn here.", vi: "Quay đầu ở đây.", say: "iu-tớn hia." }
      ]
    },
    {
      id: "bao-gia",
      title: "Báo giá",
      phrases: [
        { id: "xo-bg-01", en: "How much?", vi: "Bao nhiêu tiền?", say: "hao mất?" },
        { id: "xo-bg-02", en: "It is twenty thousand.", vi: "Hai mươi nghìn.", say: "ít id tuên-ti thao-dơn." },
        { id: "xo-bg-03", en: "It is fifty thousand.", vi: "Năm mươi nghìn.", say: "ít id phíp-ti thao-dơn." },
        { id: "xo-bg-04", en: "The price is on the app.", vi: "Giá hiện trên ứng dụng.", say: "đơ prai id on đơ áp." },
        { id: "xo-bg-05", en: "Look at the meter.", vi: "Xem đồng hồ tính tiền.", say: "lúc át đơ mi-tơ." },
        { id: "xo-bg-06", en: "It is a bit more.", vi: "Cao hơn một chút.", say: "ít id ơ bít mo." },
        { id: "xo-bg-07", en: "Do you agree?", vi: "Anh/chị đồng ý không?", say: "đu iu ơ-gri?" },
        { id: "xo-bg-08", en: "OK, let's go.", vi: "Được, đi thôi.", say: "ô-kê, lét gô." },
        { id: "xo-bg-09", en: "The toll is extra.", vi: "Phí cầu đường tính thêm.", say: "đơ tôn id éc-x-trơ." },
        { id: "xo-bg-10", en: "No extra fee.", vi: "Không tính thêm.", say: "nô éc-x-trơ phi." },
        { id: "xo-bg-11", en: "It is thirty thousand.", vi: "Ba mươi nghìn.", say: "ít id thơ-ti thao-dơn." },
        { id: "xo-bg-12", en: "It is too far.", vi: "Xa quá.", say: "ít id tu pha." }
      ]
    },
    {
      id: "cho-khach",
      title: "Chờ khách",
      phrases: [
        { id: "xo-ck-01", en: "Please wait a minute.", vi: "Làm ơn chờ một phút.", say: "p-lít quết ơ mi-nít." },
        { id: "xo-ck-02", en: "I will wait here.", vi: "Tôi chờ ở đây.", say: "ai quiu quết hia." },
        { id: "xo-ck-03", en: "How long will you be?", vi: "Anh/chị bao lâu nữa?", say: "hao long quiu iu bi?" },
        { id: "xo-ck-04", en: "I can come back later.", vi: "Tôi quay lại sau được.", say: "ai can câm bác lê-tơ." },
        { id: "xo-ck-05", en: "Please call me.", vi: "Gọi cho tôi nhé.", say: "p-lít co mi." },
        { id: "xo-ck-06", en: "I am outside.", vi: "Tôi đang đứng ngoài.", say: "ai am ao-xai." },
        { id: "xo-ck-07", en: "I am in front of the hotel.", vi: "Tôi đứng trước khách sạn.", say: "ai am in ph-rấn ấp đơ hô-teo." },
        { id: "xo-ck-08", en: "Can you see me?", vi: "Anh/chị thấy tôi không?", say: "can iu xi mi?" },
        { id: "xo-ck-09", en: "I am wearing a green shirt.", vi: "Tôi mặc áo xanh lá.", say: "ai am que-rinh ơ g-rin sớt." },
        { id: "xo-ck-10", en: "Take your time.", vi: "Cứ từ từ.", say: "tếc io taim." },
        { id: "xo-ck-11", en: "I am at the gate.", vi: "Tôi đang ở cổng.", say: "ai am át đơ gết." },
        { id: "xo-ck-12", en: "Send me your location.", vi: "Gửi vị trí cho tôi nhé.", say: "xen mi io lô-kê-sơn." }
      ]
    },
    {
      id: "thanh-toan",
      title: "Thanh toán",
      phrases: [
        { id: "xo-tt-01", en: "How do you want to pay?", vi: "Anh/chị trả bằng gì?", say: "hao đu iu quón tu pây?" },
        { id: "xo-tt-02", en: "Cash or card?", vi: "Tiền mặt hay thẻ?", say: "két o cát?" },
        { id: "xo-tt-03", en: "I take cash.", vi: "Tôi nhận tiền mặt.", say: "ai tếc két." },
        { id: "xo-tt-04", en: "You can pay in the app.", vi: "Trả trên ứng dụng được.", say: "iu can pây in đơ áp." },
        { id: "xo-tt-05", en: "Here is your change.", vi: "Tiền thối của anh/chị đây.", say: "hia id io chên." },
        { id: "xo-tt-06", en: "Do you need a receipt?", vi: "Anh/chị cần hóa đơn không?", say: "đu iu nít ơ ri-xít?" },
        { id: "xo-tt-07", en: "Please pay now.", vi: "Làm ơn trả tiền.", say: "p-lít pây nao." },
        { id: "xo-tt-08", en: "One hundred thousand.", vi: "Một trăm nghìn.", say: "quăn hấn-đrét thao-dơn." },
        { id: "xo-tt-09", en: "Thank you.", vi: "Cảm ơn.", say: "thénh kiu." },
        { id: "xo-tt-10", en: "Keep the change.", vi: "Giữ tiền thối nhé (khách nói).", say: "kíp đơ chên." },
        { id: "xo-tt-11", en: "I have no small change.", vi: "Tôi không có tiền lẻ.", say: "ai háp nô x-mo chên." },
        { id: "xo-tt-12", en: "You can pay by QR.", vi: "Anh/chị quét mã QR được.", say: "iu can pây bai kiu-a." }
      ]
    },
    {
      id: "khach-nuoc-ngoai",
      title: "Khách nước ngoài",
      phrases: [
        { id: "xo-nn-01", en: "Nice to meet you.", vi: "Rất vui được gặp anh/chị.", say: "nai tu mít iu." },
        { id: "xo-nn-02", en: "Welcome to Vietnam.", vi: "Chào mừng đến Việt Nam.", say: "queo-câm tu vi-ét-nam." },
        { id: "xo-nn-03", en: "Where are you from?", vi: "Anh/chị từ đâu đến?", say: "que a iu ph-râm?" },
        { id: "xo-nn-04", en: "Do you like the city?", vi: "Anh/chị thích thành phố không?", say: "đu iu lai đơ xi-ti?" },
        { id: "xo-nn-05", en: "Please wear the helmet.", vi: "Làm ơn đội mũ bảo hiểm.", say: "p-lít que đơ heo-mét." },
        { id: "xo-nn-06", en: "Here is a helmet for you.", vi: "Mũ bảo hiểm của anh/chị đây.", say: "hia id ơ heo-mét pho iu." },
        { id: "xo-nn-07", en: "The traffic is busy.", vi: "Đường đang đông.", say: "đơ tra-phíc id bi-di." },
        { id: "xo-nn-08", en: "Hold the back seat.", vi: "Nắm ghế sau nhé.", say: "hôn đơ bác xít." },
        { id: "xo-nn-09", en: "I will drive slowly.", vi: "Tôi sẽ chạy chậm.", say: "ai quiu đrai x-lô-li." },
        { id: "xo-nn-10", en: "Have a good trip!", vi: "Chúc anh/chị đi vui!", say: "háp ơ gút tríp!" },
        { id: "xo-nn-11", en: "The weather is hot.", vi: "Trời nóng.", say: "đơ que-đơ id hót." },
        { id: "xo-nn-12", en: "Can I help you?", vi: "Tôi giúp được không?", say: "can ai heo piu?" }
      ]
    }
  ],
  cards: [
    { id: "xo-c-left", en: "left", vi: "trái", say: "lép", icon: "left" },
    { id: "xo-c-right", en: "right", vi: "phải", say: "rai", icon: "right" },
    { id: "xo-c-straight", en: "straight", vi: "thẳng", say: "x-trết", icon: "straight" },
    { id: "xo-c-stop", en: "stop", vi: "dừng", say: "x-tóp", icon: "stop" },
    { id: "xo-c-near", en: "near", vi: "gần", say: "nia", icon: "near" },
    { id: "xo-c-far", en: "far", vi: "xa", say: "pha", icon: "far" },
    { id: "xo-c-hotel", en: "hotel", vi: "khách sạn", say: "hô-teo", icon: "hotel" },
    { id: "xo-c-airport", en: "airport", vi: "sân bay", say: "e-pót", icon: "airport" },
    { id: "xo-c-hospital", en: "hospital", vi: "bệnh viện", say: "hót-pi-tơ", icon: "hospital" },
    { id: "xo-c-market", en: "market", vi: "chợ", say: "ma-kít", icon: "market" },
    { id: "xo-c-cash", en: "cash", vi: "tiền mặt", say: "két", icon: "cash" },
    { id: "xo-c-card", en: "card", vi: "thẻ", say: "cát", icon: "card" },
    { id: "xo-c-meter", en: "meter", vi: "đồng hồ tính tiền", say: "mi-tơ", icon: "meter" },
    { id: "xo-c-helmet", en: "helmet", vi: "mũ bảo hiểm", say: "heo-mét", icon: "helmet" },
    { id: "xo-c-map", en: "map", vi: "bản đồ", say: "máp", icon: "map" },
    { id: "xo-c-corner", en: "corner", vi: "góc đường", say: "co-nơ", icon: "corner" },
    { id: "xo-c-bridge", en: "bridge", vi: "cầu", say: "brít", icon: "bridge" },
    { id: "xo-c-street", en: "street", vi: "đường", say: "x-trít", icon: "street" },
    { id: "xo-c-money", en: "money", vi: "tiền", say: "mấ-ni", icon: "money" },
    { id: "xo-c-change", en: "change", vi: "tiền thối", say: "chên", icon: "change" }
  ]
};
