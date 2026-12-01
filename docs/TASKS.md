# Việc cho người phát triển

Ô đã tích là bản 1 đã có trên `main`. Ô trống là việc mở. Chi tiết ở `docs/SRS.md` và `docs/PLAN.md`.

## Đã xong (bản 1)

- [x] Trang chủ tiếng Việt, hai nút Phụ hồ và Xe ôm
- [x] Hash `#/phu-ho`, `#/xe-om`, và ba phần `phrases` / `cards` / `quiz`
- [x] Phụ hồ: 5 tình huống, 52 câu, 21 thẻ (`data/phu-ho.js`)
- [x] Xe ôm: 6 tình huống, 64 câu, 20 thẻ (`data/xe-om.js`)
- [x] Mỗi câu có `en`, `vi`, `say`
- [x] Nút Nghe: `speechSynthesis`, `en-US`, rate 0.85, đợi `voiceschanged`
- [x] Không đọc được thì hiện «Máy này không đọc tiếng được. Bạn đọc theo phiên âm nhé.»
- [x] Thẻ từ: SVG trong `js/icons.js`, bấm lật, Trước/Sau, nút Nghe không lật thẻ
- [x] Quiz 10 câu (5 thẻ + 5 câu), chấm ngay, Làm lại, lưu điểm cao hơn
- [x] `localStorage` khóa `ehpxo:v1:phu-ho` và `ehpxo:v1:xe-om` (đã thuộc + điểm)
- [x] Chữ gốc 18px, vùng bấm ≥ 48px, không tràn ở 360px
- [x] Không framework, không build, không CDN, không font ngoài
- [x] Đường dẫn tương đối, file `.nojekyll`
- [x] GitHub Pages từ `main` / , URL <https://culuagrok.github.io/english-phu-ho-xe-om/>

## Đã xong (đợt nâng cấp)

- [x] Rà phiên âm **toàn bộ** `say` ở cả hai file data, theo quy ước trong `docs/SRS.md` (`helper` → `heo-pơ`, `helmet` → `heo-mét`, `take` → `tếc`, `break` → `brếc`, `touch` → `tất`, `hotel` → `hô-teo`, `call` → `co`, ...) và thêm script kiểm tra `scripts/check-data.mjs`.
- [x] Bổ sung câu còn thiếu trong các tình huống đã có (Phụ hồ: 58 câu, Xe ôm: 72 câu; mỗi tình huống 10–12 câu, vẫn A1–A2). Không thêm nghề.
- [x] Nâng cấp UX học trên điện thoại: nhảy nhanh theo tình huống, lọc chưa thuộc, tốc độ đọc Chậm/Vừa, xáo & vuốt thẻ từ, Quiz tách nhiễu theo loại + ưu tiên câu chưa thuộc + hiện phiên âm/nút Nghe ở phản hồi + xem lại câu sai, chế độ **Chữ to** đưa khách/chủ đọc trực tiếp.
- [x] Rà accessibility: quản lý focus `<h1>` và phản hồi Quiz, thuộc tính `lang` trên đáp án, ký hiệu `✓`/`✗` không phụ thuộc màu, `aria-pressed`/`aria-live` trên thẻ từ.
- [x] Bổ sung `manifest.webmanifest` và `sw.js` offline tối giản (tự xóa cache cũ khi đổi `VERSION` / `?v=`).
- [x] Tăng `?v=6` ở `index.html`, kiểm tra local và URL Pages thật.

## Đã xong (bản 2D: cấp độ từ, hình màu, UI/UX)

- [x] Thẻ từ chia 3 cấp mỗi nghề (`levels` + `level` trong data). Phụ hồ 21 + 17 + 16 = 54 thẻ, Xe ôm 20 + 16 + 16 = 52 thẻ. Thẻ cũ giữ nguyên `id`, là Cấp 1.
- [x] Vẽ lại toàn bộ hình trong `js/icons.js`: SVG có màu, viền đậm, tự vẽ, 107 hình. Xe ôm dùng `moto-helmet` riêng.
- [x] Thanh trên màu nghề, thanh tab dưới (Bài / Câu / Thẻ từ / Kiểm tra), thanh tiến độ, menu nghề có danh sách cấp.
- [x] Thẻ từ: chọn cấp, hash `#/<id>/cards/<cấp>`, hai cách xem Lật thẻ / Bảng từ, hiệu ứng lật (tắt khi giảm chuyển động), nút sang cấp sau.
- [x] Quiz: chọn cấp ở câu 1, câu nhìn hình chọn từ, câu nghe chọn hình, thanh tiến độ, lời khen theo điểm, `levelBest` theo cấp.
- [x] Tình huống có hình ở nút nhảy nhanh và tiêu đề.
- [x] `scripts/check-data.mjs` kiểm tra cấp, số thẻ mỗi cấp, icon trùng, icon tình huống.
- [x] `?v=8` ở `index.html`, `VERSION = "8"` ở `sw.js`, data `?v=8` ở `3d/index.html`.

## Việc mở

- [ ] Rà phiên âm các thẻ mới cấp 2–3 với người nói tiếng Anh Mỹ (nghi: `trao-ơ` trowel, `pu` pull, `biu` build, `quiu-be-rô` wheelbarrow).

## Đã xong (nâng cấp chế độ 3D thử nghiệm, `3d/`)

- [x] Giao diện: thanh trên một hàng (← 2D, Phụ hồ/Xe ôm, ⚙️), tab Nhập vai/Khám phá trong bảng dưới, thanh tiến độ theo cảnh, nút thu gọn bảng, màn ngang thấp thì bảng sang phải.
- [x] Màn hình tải cho mạng yếu (hiện link bản 2D sau 6 giây), báo rõ khi máy không có WebGL2, gợi ý thao tác lần đầu.
- [x] Lớp chữ nổi trên cảnh: nhãn tên vật (Khám phá), nhãn vật cần tìm, bong bóng thoại trên đầu người nói, mũi tên vàng ở mép màn hình khi vật nằm ngoài khung nhìn.
- [x] Camera: kéo xoay có quán tính, chụm 2 ngón / nút ＋－ để phóng to, nút 🎯 và 🗺️, tự canh giữa vùng trống giữa thanh trên và bảng dưới, bám theo xe khi xe chạy.
- [x] Kịch bản: Phụ hồ 11 cảnh, Xe ôm 10 cảnh, thêm dạng «nghe chủ/khách nói rồi chọn nghĩa». Chọn sai thì hiện nghĩa của câu sai. Chỉ dùng câu có sẵn trong `data/`.
- [x] Lưu tiến độ và điểm «đúng ngay lần đầu» ở khóa `ehpxo:v1:3d`, mở lại đúng cảnh đang chơi.
- [x] Cảnh 3D chi tiết hơn: người có khớp, mặt, chớp mắt, mở miệng khi nói, đi bộ; texture vẽ bằng canvas; công trường có khung nhà, giàn giáo, cẩu tháp, máy trộn, hàng rào; phố có nhà ống, cột điện, quán vỉa hè, xe chạy. Xe ôm chạy thật: đi thẳng, dừng đèn đỏ, rẽ trái, khách ngồi sau.
- [x] Máy yếu: gộp mesh tĩnh, đồ họa Nhẹ/Đẹp trong ⚙️, tự chuyển Nhẹ khi dưới ~22 hình/giây.
- [x] Thêm cảnh nhập vai: Phụ hồ 26 cảnh (hỏi giờ làm, xin găng tay, nhờ nói chậm, xin đinh, tìm gạch, cẩu thả kiện gạch «Watch your head», leo thang, máy trộn hỏng bốc khói, nhờ kiểm tra, hỏi giờ ăn, ống nước rò, khiêng xà sắt, bị thương, cảm ơn). Xe ôm 21 cảnh (khách gọi hỏi chỗ đứng, tả áo, hỏi đúng chuyến, khách hỏi xa không, dặn nắm chặt, đường đông, hỏi quê khách, ổ gà, khách hỏi giá, hỏi cách trả). Đồ vật mới: đồng hồ, hộp cứu thương, găng tay, hộp đinh, bồn và ống nước, xà sắt, chỗ ăn trưa, ổ gà. Vật chạm được cũng gộp mesh.
