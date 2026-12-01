/* Bài Phụ hồ. Thêm câu mới theo mẫu trong README.md — không sửa file js/app.js. */
window.JOB_DATA = window.JOB_DATA || {};
window.JOB_DATA["phu-ho"] = {
  id: "phu-ho",
  title: "Phụ hồ",
  kicker: "Làm công trường",
  intro: "Câu nói với chủ, hỏi đồ nghề, nhắc an toàn và hỏi lương.",
  situations: [
    {
      id: "nhan-viec",
      title: "Nhận việc",
      phrases: [
        { id: "ph-nv-01", en: "Hello. I am here for work.", vi: "Xin chào. Tôi đến để làm việc.", say: "he-lô. ai am hia pho quớc." },
        { id: "ph-nv-02", en: "I am a helper.", vi: "Tôi là phụ hồ.", say: "ai am ơ heo-pơ." },
        { id: "ph-nv-03", en: "I can start today.", vi: "Hôm nay tôi làm được.", say: "ai can x-tát tơ-đây." },
        { id: "ph-nv-04", en: "What should I do?", vi: "Tôi phải làm gì?", say: "quất sút ai đu?" },
        { id: "ph-nv-05", en: "Where do I work?", vi: "Tôi làm ở chỗ nào?", say: "que đu ai quớc?" },
        { id: "ph-nv-06", en: "Who is the boss?", vi: "Ai là chủ?", say: "hu id đơ bót?" },
        { id: "ph-nv-07", en: "Please show me.", vi: "Làm ơn chỉ cho tôi.", say: "p-lít sô mi." },
        { id: "ph-nv-08", en: "I understand.", vi: "Tôi hiểu rồi.", say: "ai ân-đơ-x-tán." },
        { id: "ph-nv-09", en: "I do not understand.", vi: "Tôi chưa hiểu.", say: "ai đu nót ân-đơ-x-tán." },
        { id: "ph-nv-10", en: "Please speak slowly.", vi: "Làm ơn nói chậm.", say: "p-lít x-píc x-lô-li." }
      ]
    },
    {
      id: "dung-cu",
      title: "Hỏi dụng cụ, vật liệu",
      phrases: [
        { id: "ph-dc-01", en: "Where is the hammer?", vi: "Cái búa ở đâu?", say: "que id đơ ham-mơ?" },
        { id: "ph-dc-02", en: "I need a drill.", vi: "Tôi cần máy khoan.", say: "ai nít ơ đriu." },
        { id: "ph-dc-03", en: "Please give me the nails.", vi: "Cho tôi xin đinh.", say: "p-lít gíp mi đơ nêu." },
        { id: "ph-dc-04", en: "Where are the bricks?", vi: "Gạch ở đâu?", say: "que a đơ bríc?" },
        { id: "ph-dc-05", en: "I need more cement.", vi: "Tôi cần thêm xi măng.", say: "ai nít mo xi-mén." },
        { id: "ph-dc-06", en: "The sand is here.", vi: "Cát ở đây.", say: "đơ xan id hia." },
        { id: "ph-dc-07", en: "Pass me the shovel.", vi: "Đưa tôi cái xẻng.", say: "pát mi đơ sấ-vơ." },
        { id: "ph-dc-08", en: "Where is the ladder?", vi: "Cái thang ở đâu?", say: "que id đơ la-đơ?" },
        { id: "ph-dc-09", en: "I need safety gloves.", vi: "Tôi cần găng tay bảo hộ.", say: "ai nít xếp-ti g-lấp." },
        { id: "ph-dc-10", en: "Do you have a helmet?", vi: "Có mũ bảo hộ không?", say: "đu iu háp ơ heo-mét?" },
        { id: "ph-dc-11", en: "I need water.", vi: "Tôi cần nước.", say: "ai nít quó-tơ." },
        { id: "ph-dc-12", en: "No more cement.", vi: "Hết xi măng rồi.", say: "nô mo xi-mén." }
      ]
    },
    {
      id: "an-toan",
      title: "An toàn lao động",
      phrases: [
        { id: "ph-at-01", en: "Be careful!", vi: "Cẩn thận!", say: "bi ké-phơ!" },
        { id: "ph-at-02", en: "Watch your head.", vi: "Coi chừng đầu.", say: "quót io hét." },
        { id: "ph-at-03", en: "Wear your helmet.", vi: "Đội mũ bảo hộ đi.", say: "que io heo-mét." },
        { id: "ph-at-04", en: "Wear your gloves.", vi: "Đeo găng tay đi.", say: "que io g-lấp." },
        { id: "ph-at-05", en: "Do not touch that.", vi: "Đừng đụng vào cái đó.", say: "đu nót tất đát." },
        { id: "ph-at-06", en: "It is dangerous.", vi: "Nguy hiểm.", say: "ít id đên-giơ-rớt." },
        { id: "ph-at-07", en: "Stop! Danger!", vi: "Dừng lại! Nguy hiểm!", say: "x-tóp! đên-giơ!" },
        { id: "ph-at-08", en: "The floor is wet.", vi: "Sàn ướt.", say: "đơ ph-lo id quét." },
        { id: "ph-at-09", en: "Please turn off the power.", vi: "Làm ơn tắt điện.", say: "p-lít tớn óp đơ pao-ơ." },
        { id: "ph-at-10", en: "I am hurt.", vi: "Tôi bị thương.", say: "ai am hớt." },
        { id: "ph-at-11", en: "Watch your step.", vi: "Coi chừng bước chân.", say: "quót io x-tép." },
        { id: "ph-at-12", en: "I need a doctor.", vi: "Tôi cần bác sĩ.", say: "ai nít ơ đóc-tơ." }
      ]
    },
    {
      id: "su-co",
      title: "Báo lỗi, sự cố",
      phrases: [
        { id: "ph-sc-01", en: "Something is wrong.", vi: "Có gì không ổn.", say: "xấm-thinh id rong." },
        { id: "ph-sc-02", en: "This is broken.", vi: "Cái này bị hỏng.", say: "đít id brô-cơn." },
        { id: "ph-sc-03", en: "The machine stopped.", vi: "Máy dừng rồi.", say: "đơ mơ-sin x-tóp." },
        { id: "ph-sc-04", en: "It does not work.", vi: "Nó không chạy.", say: "ít đấd nót quớc." },
        { id: "ph-sc-05", en: "We need to fix this.", vi: "Mình cần sửa cái này.", say: "qui nít tu phíc đít." },
        { id: "ph-sc-06", en: "There is a leak.", vi: "Bị rò.", say: "đe id ơ líc." },
        { id: "ph-sc-07", en: "The wall cracked.", vi: "Tường bị nứt.", say: "đơ quo c-rác." },
        { id: "ph-sc-08", en: "It is too heavy.", vi: "Nặng quá.", say: "ít id tu he-vi." },
        { id: "ph-sc-09", en: "Please check this.", vi: "Kiểm tra cái này giúp tôi.", say: "p-lít chéc đít." },
        { id: "ph-sc-10", en: "I will call the boss.", vi: "Tôi sẽ gọi chủ.", say: "ai quiu co đơ bót." },
        { id: "ph-sc-11", en: "Please help me lift this.", vi: "Làm ơn khiêng phụ tôi cái này.", say: "p-lít heo mi líp đít." },
        { id: "ph-sc-12", en: "Sorry, I will fix it.", vi: "Xin lỗi, tôi sẽ sửa lại.", say: "xo-ri, ai quiu phíc ít." }
      ]
    },
    {
      id: "gio-lam",
      title: "Giờ làm và lương",
      phrases: [
        { id: "ph-gl-01", en: "What time do we start?", vi: "Mấy giờ bắt đầu?", say: "quất taim đu qui x-tát?" },
        { id: "ph-gl-02", en: "What time do we finish?", vi: "Mấy giờ tan ca?", say: "quất taim đu qui phí-nít?" },
        { id: "ph-gl-03", en: "I start at seven.", vi: "Tôi vào ca lúc bảy giờ.", say: "ai x-tát át xe-vơn." },
        { id: "ph-gl-04", en: "We finish at five.", vi: "Tan ca lúc năm giờ.", say: "qui phí-nít át phai." },
        { id: "ph-gl-05", en: "How many hours today?", vi: "Hôm nay làm mấy tiếng?", say: "hao mé-ni ao-ơ tơ-đây?" },
        { id: "ph-gl-06", en: "How much is my pay?", vi: "Lương tôi được bao nhiêu?", say: "hao mất id mai pây?" },
        { id: "ph-gl-07", en: "Can I get my pay today?", vi: "Hôm nay nhận lương được không?", say: "can ai gét mai pây tơ-đây?" },
        { id: "ph-gl-08", en: "I worked eight hours.", vi: "Tôi làm tám tiếng.", say: "ai quớc ết ao-ơ." },
        { id: "ph-gl-09", en: "I need a break.", vi: "Tôi cần nghỉ một chút.", say: "ai nít ơ brếc." },
        { id: "ph-gl-10", en: "See you tomorrow.", vi: "Mai gặp lại.", say: "xi iu tơ-ma-rô." },
        { id: "ph-gl-11", en: "Thank you.", vi: "Cảm ơn.", say: "thénh kiu." },
        { id: "ph-gl-12", en: "When do we eat?", vi: "Mấy giờ ăn cơm?", say: "quen đu qui ít?" }
      ]
    }
  ],
  cards: [
    { id: "ph-c-hammer", en: "hammer", vi: "búa", say: "ham-mơ", icon: "hammer" },
    { id: "ph-c-nail", en: "nail", vi: "đinh", say: "nêu", icon: "nail" },
    { id: "ph-c-drill", en: "drill", vi: "máy khoan", say: "đriu", icon: "drill" },
    { id: "ph-c-saw", en: "saw", vi: "cưa", say: "xo", icon: "saw" },
    { id: "ph-c-shovel", en: "shovel", vi: "xẻng", say: "sấ-vơ", icon: "shovel" },
    { id: "ph-c-brick", en: "brick", vi: "gạch", say: "bríc", icon: "brick" },
    { id: "ph-c-cement", en: "cement", vi: "xi măng", say: "xi-mén", icon: "cement" },
    { id: "ph-c-sand", en: "sand", vi: "cát", say: "xan", icon: "sand" },
    { id: "ph-c-helmet", en: "helmet", vi: "mũ bảo hộ", say: "heo-mét", icon: "helmet" },
    { id: "ph-c-gloves", en: "gloves", vi: "găng tay bảo hộ", say: "g-lấp", icon: "gloves" },
    { id: "ph-c-boots", en: "boots", vi: "ủng", say: "bút", icon: "boots" },
    { id: "ph-c-mask", en: "mask", vi: "khẩu trang", say: "mát", icon: "mask" },
    { id: "ph-c-ladder", en: "ladder", vi: "thang", say: "la-đơ", icon: "ladder" },
    { id: "ph-c-bucket", en: "bucket", vi: "xô", say: "bấ-kít", icon: "bucket" },
    { id: "ph-c-wall", en: "wall", vi: "tường", say: "quo", icon: "wall" },
    { id: "ph-c-floor", en: "floor", vi: "sàn", say: "ph-lo", icon: "floor" },
    { id: "ph-c-roof", en: "roof", vi: "mái nhà", say: "rúp", icon: "roof" },
    { id: "ph-c-paint", en: "paint", vi: "sơn", say: "pên", icon: "paint" },
    { id: "ph-c-wood", en: "wood", vi: "gỗ", say: "quút", icon: "wood" },
    { id: "ph-c-wire", en: "wire", vi: "dây điện", say: "quai-ơ", icon: "wire" },
    { id: "ph-c-water", en: "water", vi: "nước", say: "quó-tơ", icon: "water" }
  ]
};
