# Lộ trình

Trang sống: <https://culuagrok.github.io/english-phu-ho-xe-om/>. Chỉ hai nghề. Không thêm nghề mới trong các mốc dưới.

## Bản 1 đã lên

Commit gốc trang: `c64dce5` trên `main`. Pages phục vụ thư mục gốc.

Đã có:

- Trang chủ hai nút, hash `#/phu-ho` và `#/xe-om`.
- Phụ hồ: 5 tình huống, 52 câu, 21 thẻ.
- Xe ôm: 6 tình huống, 64 câu, 20 thẻ.
- Mỗi câu: tiếng Anh, nghĩa Việt, phiên âm, nút Nghe (`en-US`, rate 0.85), nút đã thuộc.
- Thẻ SVG tự vẽ, bấm để lật.
- Kiểm tra 10 câu (5 thẻ + 5 câu), chấm ngay, điểm cao nhất.
- `localStorage` khóa `ehpxo:v1:phu-ho` và `ehpxo:v1:xe-om`.
- CSS điện thoại, chữ 18px, vùng bấm ≥ 48px, khoảng 55 KB, không CDN, có `.nojekyll`.

Chưa có service worker. Chưa rà hết phiên âm.

## Mốc tiếp

Làm từng mốc, mỗi mốc một thay đổi nhỏ. Xong mốc nào thì đẩy `main` và kiểm tra URL sống trước khi sang mốc khác.

1. **Rà phiên âm.** Đọc lại mọi `say` trong hai file data. `helper` đang `hép-pơ`, chỗ kiểm tra nhanh nghi nên gần `heo-pơ` hơn. Sửa cả bộ cho cùng quy ước ở `docs/SRS.md`, không sửa một từ. Không chắc thì rút câu tiếng Anh.
2. **Thêm câu trong tình huống đã có.** Vẫn 8–12 câu mỗi tình huống, vẫn A1–A2, vẫn đúng việc phụ hồ hoặc xe ôm. Không mở tình huống mới nếu tình huống cũ còn thiếu câu dùng hằng ngày.
3. **Chăm accessibility.** Giữ contrast, `:focus-visible`, `aria-pressed` trên nút đã thuộc. Rà thêm với trình đọc màn hình: thứ tự tiêu đề, nút Nghe có `aria-label`, báo đúng/sai là `role="status"`. Không thêm thư viện.
4. **Offline, tùy chọn.** Chỉ thêm service worker nếu rất ngắn và xóa cache đúng khi tăng `?v=`. Sai cache trên điện thoại yếu còn hại hơn không có. Nghi thì bỏ.

Việc nhỏ đi kèm khi sửa file tĩnh: tăng `?v=` trong `index.html`.

## Đưa lên và kiểm tra

1. Sửa trên máy. Chạy trang tĩnh, không build:

   ```bash
   python3 -m http.server 8000
   ```

2. Mở Chrome headless, viewport 360×740. Kiểm tra: trang chủ, cả hai nghề, danh sách câu, nút Nghe gọi `speechSynthesis` không lỗi, thẻ lật, quiz cộng điểm và ghi `localStorage`, không tràn ngang, chữ ≥ 18px, vùng bấm ≥ 48px.
3. `git push` lên `main` (repo `culuagrok/english-phu-ho-xe-om`). Không cần PR nếu đẩy thẳng được.
4. Đợi GitHub Pages build nhánh `main`, thư mục `/`.
5. Mở <https://culuagrok.github.io/english-phu-ho-xe-om/> và làm lại bốn việc: trang tải, nút Nghe, lật thẻ, quiz rồi xem `localStorage`. Chưa kiểm tra URL sống thì chưa xong.

`docs/` không tham gia trang học. Pages vẫn lấy `index.html` ở gốc.
