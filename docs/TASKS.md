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
