# Hướng dẫn cho agent

Trang tĩnh học tiếng Anh cho phụ hồ và xe ôm. Người dùng là người Việt, ít tiếng Anh, điện thoại rẻ, mạng yếu. Giao diện tiếng Việt. Đọc `docs/SRS.md` trước khi sửa. Lộ trình: `docs/PLAN.md`. Việc: `docs/TASKS.md`.

Trang sống: <https://culuagrok.github.io/english-phu-ho-xe-om/>. Repo chỉ ở tài khoản GitHub `culuagrok`.

## Sơ đồ file

| File | Việc |
|---|---|
| `index.html` | Vỏ trang, thứ tự script, `?v=` |
| `css/style.css` | Một file CSS, mobile |
| `js/app.js` | Hash, vẽ trang, quiz |
| `js/speech.js` | `Speech.speak` |
| `js/storage.js` | `localStorage` khóa `ehpxo:v1:` |
| `js/icons.js` | `window.ICONS`, SVG tự vẽ |
| `data/phu-ho.js` | Bài phụ hồ |
| `data/xe-om.js` | Bài xe ôm |
| `favicon.svg` | Icon tab |
| `.nojekyll` | Pages không chạy Jekyll |
| `README.md` | Cách chạy và thêm câu, cho người |
| `docs/` | SRS, lộ trình, việc. Không phải giao diện |
| `3d/` | Bản 3D thử nghiệm: `app.js` (camera, bảng), `worlds.js` (2 cảnh), `kit.js` (người, xe, texture), `quests.js` (kịch bản, chỉ trỏ `id` câu trong `data/`). Three.js để sẵn ở `3d/vendor/`. `?v=` riêng trong `3d/index.html` và trong các dòng `import` |

Hash: `#/`, `#/phu-ho`, `#/phu-ho/phrases`, `#/phu-ho/cards`, `#/phu-ho/cards/2` (cấp `1`/`2`/`3`/`all`), `#/phu-ho/quiz`, và tương tự `xe-om`.

## Thêm câu hoặc thẻ

Chỉ sửa file trong `data/`. Không sửa `js/app.js` nếu không đổi hành vi. Mẫu và quy ước phiên âm nằm ở `docs/SRS.md`.

- `id` không trùng trong nghề. `id` đang được lưu «đã thuộc»; đổi `id` là mất dấu cũ.
- Thẻ cần `level` (có trong `levels` của nghề) và `icon` có trong `js/icons.js`, không trùng hình trong nghề. Chạy `node scripts/check-data.mjs`.
- Hình là SVG tự vẽ, emoji, hoặc ảnh có giấy phép rõ **nằm trong repo** kèm nguồn. Không hotlink.
- Sửa xong thì tăng `?v=` trong `index.html` và `VERSION` trong `sw.js` cùng số.

## Cách viết mã

- Giữ đơn giản. Bớt trước khi thêm. Không thư viện, không bundler, không lệnh build, không CDN, không font ngoài.
- Đường dẫn tương đối, không bắt đầu bằng `/`, để chạy dưới `/english-phu-ho-xe-om/`.
- Chữ gốc ≥ 18px. Vùng bấm ≥ 48px. Phải ổn ở rộng 360px.
- Không đăng nhập, không thu dữ liệu cá nhân, không quảng cáo, không thanh toán, không tracking.
- Không thêm nghề thứ ba. Không tạo `docs/index.html`. Không đụng `.nojekyll`.
- Phiên âm phải đọc được bằng chữ Việt ra gần tiếng Anh Mỹ. Mẫu đã chốt: How much? = `hao mất?`, Thank you = `thénh kiu`, water = `quó-tơ`, left = `lép`, right = `rai`, straight = `x-trết`. Không chắc thì rút câu, không bịa. Rà `say` là một lượt cho cả bộ (`docs/TASKS.md`), không sửa một từ cho xong. `helper` đang là `hép-pơ` và đang bị nghi.

## Kiểm tra

Chưa kiểm tra URL Pages thật thì chưa coi là xong.

1. Local, không build:

   ```bash
   python3 -m http.server 8000
   ```

2. Chrome headless, viewport 360×740. Xem trang chủ, cả hai nghề, câu có đủ ba dòng, nút Nghe gọi `speechSynthesis.speak` (`lang` `en-US`, `rate` 0.85) không lỗi, thẻ lật, quiz chấm và ghi `localStorage` đúng khóa `ehpxo:v1:<id>`, không tràn ngang, chữ ≥ 18px, nút ≥ 48px.
3. Đẩy `main`. Đợi Pages build.
4. Mở <https://culuagrok.github.io/english-phu-ho-xe-om/> và kiểm tra lại: trang tải, nút Nghe, lật thẻ, quiz + `localStorage`.
