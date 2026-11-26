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

## Đang mở

- [ ] Rà phiên âm **toàn bộ** `say` ở cả hai file data, theo quy ước trong `docs/SRS.md`. Chỗ đã thấy: «helper» đang viết `hép-pơ`, có lẽ nên gần `heo-pơ` hơn. Không chỉ sửa mỗi từ đó trong một lượt. Không chắc âm thì rút câu tiếng Anh thay vì đoán.
- [ ] Bổ sung câu còn thiếu trong các tình huống đã có (vẫn khoảng 8–12 câu, vẫn A1–A2). Không thêm nghề.
- [ ] Rà accessibility trên điện thoại: TalkBack hoặc tương đương, tiêu đề, nhãn nút Nghe, thông báo đúng/sai.
- [ ] Cân nhắc service worker offline. Chỉ làm nếu ngắn và xóa cache khi đổi `?v=`. Nghi thì để trống.
- [ ] Khi sửa CSS, JS hoặc data, tăng `?v=` ở `index.html` rồi kiểm tra URL Pages thật.
