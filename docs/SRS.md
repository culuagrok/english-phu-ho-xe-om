# Đặc tả yêu cầu (SRS)

Trang tĩnh học tiếng Anh cho hai nghề. Tài liệu này mô tả trang **đang chạy** và những gì không được làm lệch. Mã ở nhánh `main`, trang ở <https://culuagrok.github.io/english-phu-ho-xe-om/>.

## 1. Mục đích và người dùng

Người dùng là người Việt làm **phụ hồ** hoặc **xe ôm** (Grab, Be, xe truyền thống), ít tiếng Anh. Họ mở trên điện thoại Android rẻ, màn hẹp, mạng yếu.

Mục đích: nói được câu ngắn lúc làm việc. Giao diện toàn tiếng Việt. Tiếng Anh chỉ nằm trong bài học. Nghe bằng loa của máy, không tải file âm thanh.

## 2. Phạm vi

Đúng hai nghề, không thêm nghề khác:

| `id` | Tên | Tình huống đang có |
|---|---|---|
| `phu-ho` | Phụ hồ | Nhận việc; Hỏi dụng cụ, vật liệu; An toàn lao động; Báo lỗi, sự cố; Giờ làm và lương |
| `xe-om` | Xe ôm | Đón khách; Hỏi đường, chỉ đường; Báo giá; Chờ khách; Thanh toán; Khách nước ngoài |

Hiện tại: phụ hồ 58 câu và 54 thẻ; xe ôm 72 câu và 52 thẻ. Mỗi tình huống 10–12 câu. Thẻ chia 3 cấp:

| Nghề | Cấp 1 | Cấp 2 | Cấp 3 |
|---|---|---|---|
| Phụ hồ | Đồ nghề cơ bản (21) | Máy móc, vật liệu thêm (17) | Việc làm, người, an toàn (16) |
| Xe ôm | Đường đi và tiền (20) | Địa điểm trong phố (16) | Trên đường, giờ giấc (16) |

Một trang `index.html`. Điều hướng bằng hash, không có trang HTML riêng:

- `#/` trang chủ, tìm theo tiếng Anh, tiếng Việt, phiên âm hoặc tình huống, có thể bỏ dấu
- `#/saved` sổ tay dùng chung cho hai nghề và bản 3D
- `#/phu-ho` và `#/xe-om` — menu của nghề
- `#/<id>/phrases` câu giao tiếp
- `#/<id>/cards` thẻ từ (cấp đã chọn lần trước, mặc định Cấp 1)
- `#/<id>/cards/<cấp>` thẻ từ của một cấp: `1`, `2`, `3` hoặc `all`. Cấp lạ thì dùng cấp đã lưu
- `#/<id>/quiz` kiểm tra

Hash lạ hoặc nghề không có trong `window.JOB_DATA` thì về trang chủ.

## 3. Yêu cầu chức năng

### 3.1 Trang chủ

Hai nút lớn, một cho mỗi nghề, có hình và thanh «Đã thuộc x/y». Ba bước học ngắn. Không đăng nhập. Dòng chữ nói rõ máy chỉ lưu bài trên điện thoại.

Trang trong nghề có thanh tab cố định ở đáy: **Bài**, **Câu**, **Thẻ từ**, **Kiểm tra** (mỗi tab ≥ 60px cao). Thanh trên mang màu nghề, nút ← về trang trước.

Menu nghề: thanh tiến độ câu và thẻ, điểm cao nhất, danh sách **Học từ theo cấp** (mỗi cấp: hình, tên, số đã thuộc, điểm kiểm tra cao nhất của cấp đó), rồi ba nút Luyện tập.

### 3.2 Câu giao tiếp

Câu nằm trong `situations`, nhóm theo tình huống thật ở mục 2. Mỗi câu hiện:

- `en` — tiếng Anh, câu ngắn A1–A2
- `vi` — nghĩa tiếng Việt
- `say` — phiên âm kiểu Việt, nhãn **Đọc**
- nút **Nghe**

Nút **Đã thuộc** / **Đánh dấu đã thuộc** bật tắt được. Bấm giữa danh sách không được nhảy lên đầu trang.

### 3.3 Đọc thành tiếng

`js/speech.js`, hàm `Speech.speak`. Không file mp3, không máy chủ.

- `SpeechSynthesisUtterance`, `lang = "en-US"`, `rate = 0.85`
- Có giọng thì chọn `en-US` (so khớp sau khi viết thường và đổi `_` thành `-`), không có thì giọng `en` bất kỳ, không có nữa thì giọng mặc định của máy nhưng `lang` vẫn là `en-US`
- `getVoices()` rỗng thì đợi `voiceschanged`, muộn nhất 350 ms vẫn đọc
- `cancel()` rồi `speak()` sau 40 ms, để lần bấm mới không xếp hàng
- Lỗi `canceled` và `interrupted` bỏ qua
- Không có `speechSynthesis`, không có `speak`, hoặc `speak` ném lỗi: hiện đúng câu «Máy này không đọc tiếng được. Bạn đọc theo phiên âm nhé.»

Nút Nghe có trên từng câu, trên thẻ từ (đọc tiếng Anh của thẻ), và trên câu kiểm tra khi đề là tiếng Anh.

### 3.4 Thẻ từ

Trên cùng chọn cấp (Cấp 1, Cấp 2, Cấp 3, Tất cả). Cấp chọn được lưu ở `level`. Hai cách xem:

- **Lật thẻ**: một thẻ một lần. Mặt trước: hình lớn + từ tiếng Anh. Bấm thẻ thì lật sang hình nhỏ + nghĩa tiếng Việt + phiên âm. **Trước** / **Sau** đi vòng, vuốt trái/phải cũng được. Nút Nghe không được lật thẻ. Lọc chưa thuộc, xáo, tốc độ đọc nằm dưới thẻ.
- **Bảng từ**: mọi thẻ của cấp, mỗi dòng có hình, tiếng Anh, nghĩa, phiên âm, nút Nghe và nút đã thuộc.

Đánh dấu đã thuộc giống câu. Thuộc hết một cấp thì có nút sang cấp sau.

Hình hiện tại là SVG tự vẽ, có màu, trong `js/icons.js` (`window.ICONS`). Mỗi thẻ trong một nghề dùng một hình khác nhau. Thiếu khóa thì hiện chữ cái đầu. Được phép thêm emoji, hoặc ảnh có giấy phép rõ, **đặt trong repo** và ghi nguồn. Cấm hotlink. Cấm ảnh không rõ bản quyền.

### 3.5 Kiểm tra

`makeQuiz` trong `js/app.js`. Không có ngân hàng câu riêng.

- Câu 1 chưa trả lời thì chọn được cấp thẻ: Cấp 1, 2, 3 hoặc Tất cả. Mặc định là cấp đã lưu. Đổi cấp là ra bài mới
- 10 câu: 5 thẻ của cấp đã chọn + 5 câu của **đúng nghề đó**, xáo. Ưu tiên mục chưa thuộc
- Câu giao tiếp: câu chẵn thấy (và nghe) tiếng Anh, chọn nghĩa tiếng Việt; câu lẻ thấy tiếng Việt, chọn tiếng Anh
- Thẻ từ trộn ba dạng: nghe tiếng Anh chọn nghĩa; **nhìn hình** chọn từ tiếng Anh; nghe/đọc từ tiếng Anh rồi **chọn hình** (lưới 2×2)
- 4 lựa chọn. Nhiễu lấy trong cùng nghề (thẻ ưu tiên cùng cấp), ưu tiên chuỗi dài gần đáp án, câu hỏi hình không có hai hình trùng
- Có thanh tiến độ và số câu đúng
- Chọn xong chấm ngay: «Đúng rồi!» hoặc «Chưa đúng. Đáp án:» kèm `tiếng Anh = nghĩa`, phiên âm, nút Nghe, tô đáp án đúng, không cho chọn lại. Câu chọn hình thì hiện chữ dưới mỗi hình
- Hết bài: điểm `đúng/10` với lời khen theo điểm, nút **Làm lại** (bộ câu mới, cùng cấp), nút về menu nghề, danh sách câu sai
- Điểm cao nhất chỉ tăng khi số câu đúng lớn hơn lần trước. «Kỷ lục mới!» chỉ khi điểm mới cao hơn và lớn hơn 0

Rời `#/.../quiz` thì hủy bài đang làm.

### 3.6 Lưu trên máy

`js/storage.js`. Khóa `ehpxo:v1:` + `id` nghề (`ehpxo:v1:phu-ho`, `ehpxo:v1:xe-om`). Không gửi mạng.

```json
{
  "phrases": { "ph-nv-01": true },
  "saved": { "ph-c-hammer": true },
  "cards": { "ph-c-hammer": true },
  "bestCorrect": 8,
  "bestTotal": 10,
  "lastCorrect": 8,
  "lastTotal": 10,
  "level": "2",
  "levelBest": { "2": 8, "all": 7 }
}
```

`level` là cấp thẻ chọn gần nhất (`"1"`, `"2"`, `"3"` hoặc `"all"`). `levelBest` là số câu đúng cao nhất theo cấp. Bản cũ không có hai trường này vẫn đọc được.

`saved` chứa các mã câu và thẻ trong sổ tay, độc lập với trạng thái đã thuộc. Khi thiếu trường này, sổ tay trống. `phrases` và `cards` chỉ chứa `id` đã thuộc. Đổi `id` trong data là máy coi như mục mới. `localStorage` lỗi thì trang vẫn chạy, chỉ không nhớ được. Menu nghề hiện số đã thuộc và điểm cao nhất (chưa làm thì «Chưa làm»).

### 3.7 Nhập vai 3D

Ở `3d/`, chọn **Nhập vai** hoặc **Khám phá**. Bấm tên cảnh để mở danh sách, chọn luyện riêng hoặc quay lại bài chính. Luyện riêng giữ nguyên tiến độ và điểm bài chính ở `ehpxo:v1:3d`. Trong bài chính, trường `missed` ghi số thứ tự cảnh đã chọn sai để khi tải lại không tính nhầm điểm đúng ngay lần đầu.

Bản 2D được lưu tự động. Gói 3D chỉ lưu ngoại tuyến theo yêu cầu trong Cài đặt. Khi sửa bản 3D, cập nhật cùng số phiên bản ở `3d/index.html`, các dòng import và danh sách `WORLD` trong `sw.js`. Tăng phiên bản bộ nhớ đệm và trang 2D để máy tải lại tệp mới.

## 4. Yêu cầu phi chức năng

- HTML, CSS, JS thuần. Không framework, không bundler, không lệnh build.
- Không CDN, không font trên mạng. Font: `system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`.
- `body` 18px. Không chữ nội dung nhỏ hơn 18px.
- Nút và liên kết bấm được: cạnh ngắn nhất ≥ 48px. Nút Nghe đang 76×76px (bản rộng cao ≥ 64px).
- Bố cục một cột, `max-width` 640px, không tràn ngang ở 360px.
- Nhẹ. Bản 1 khoảng 55 KB chưa nén; sau đợt cấp độ và hình màu khoảng 120 KB chưa nén, không ảnh, không font. Đường dẫn tương đối (`css/style.css`, `data/phu-ho.js`, …) để chạy dưới `/english-phu-ho-xe-om/`.
- `index.html` gắn `?v=` (hiện `?v=9`, trùng `VERSION` trong `sw.js`). Sửa CSS, JS hoặc data thì tăng số này, nếu không điện thoại giữ bản cũ.
- Cần JavaScript. Tắt JS thì hiện câu nhắc bật lại. Không thu script bên thứ ba.

## 5. Ràng buộc cứng

- Không đăng nhập, không tài khoản học viên, không thu dữ liệu cá nhân.
- Không quảng cáo, không thanh toán, không theo dõi (không analytics, không pixel).
- Mã và trang công khai chỉ ở tài khoản GitHub `culuagrok`, repo `english-phu-ho-xe-om`. Không thêm remote, không deploy chỗ khác, không gắn dịch vụ của tài khoản khác.
- GitHub Pages: nhánh `main`, thư mục `/`. File `.nojekyll` phải còn, để Pages không bỏ file và không biến repo thành site Jekyll.
- `docs/*.md` chỉ là tài liệu. Không tạo `docs/index.html`. Không đổi `index.html` gốc thành trang khác.

## 6. Dữ liệu và phiên âm

Sửa `data/phu-ho.js` hoặc `data/xe-om.js`. Gán vào `window.JOB_DATA[id]`. Không cần sửa `js/app.js` khi chỉ thêm câu hoặc thẻ.

```javascript
window.JOB_DATA["phu-ho"] = {
  id: "phu-ho",
  title: "Phụ hồ",
  kicker: "Dòng nhỏ trên nút",
  intro: "Một câu giới thiệu",
  levels: [
    { id: 1, title: "Cấp 1", name: "Đồ nghề cơ bản", blurb: "Búa, đinh, gạch" }
  ],
  situations: [
    {
      id: "nhan-viec",
      icon: "worker",
      title: "Nhận việc",
      phrases: [
        { id: "ph-nv-01", en: "I can start today.", vi: "Hôm nay tôi làm được.", say: "ai can x-tát tơ-đây." }
      ]
    }
  ],
  cards: [
    { id: "ph-c-hammer", level: 1, en: "hammer", vi: "búa", say: "ham-mơ", icon: "hammer" }
  ]
};
```

`id` không trùng trong nghề đó. `icon` là khóa trong `js/icons.js`, không trùng giữa các thẻ của một nghề. `level` là `id` trong `levels`; thiếu thì coi là cấp 1. Mỗi cấp cần ít nhất 4 thẻ. `icon` của tình huống là tùy chọn.

Phiên âm là chữ Việt để đọc ra gần tiếng Anh Mỹ. Không chắc thì rút câu tiếng Anh, không bịa âm. Quy ước đang dùng:

- Gạch ngang giữa tiếng: `quó-tơ`, `heo-mét`.
- Âm **s** viết `x` (`x-tóp`, `x-trết`) để miền Nam không đọc thành «sh». Âm **sh** viết `s` (`sô`, `sớt`).
- **th** gió viết `th` (`thénh`). **th** hữu thanh viết `đ` (`đơ` = the, `đít` = this).
- **d** đầu âm viết `đ`. Âm **z** viết `d` (`id` = is, `thao-dơn` = thousand).
- **w** viết `qu` (`quó-tơ`). **you** viết `iu`. **your** viết `io`.
- Âm cuối: p/b/f/v → `p`; t/d/s/sh/ch → `t` (`mất` = much, `tất` = touch); k → `c` (`tếc` = take, `brếc` = break). Tiếng kết bằng p, t, c có dấu sắc (`lép`, `x-tóp`, `quớc`).
- Âm **l** cuối vần chuyển sang âm tiếng Việt tự nhiên: `/ɛl/` → `eo` (`heo-pơ`, `heo-mét`, `hô-teo`, `queo-câm`), `/eɪl/` → `êu` (`nêu`), `/ɪl/` → `iu` (`đriu`, `quiu`), `/ɔːl/` → `o` (`co` = call, `quo` = wall). Không viết vần không có trong tiếng Việt như `-ol`, `-k`, `-ain`.
- `/aɪ/` → `ai` (`rai`). `/aʊ/` → `ao` (`hao`). `/eɪ/` → `ây` hoặc `ê` (`pây`, `x-trết`). Nguyên âm lịm → `ơ`.
- Cụm đầu khó thì gạch: `x-trết`, `p-lít`, `g-lấp`.
- Mẫu đã chốt: How much? = `hao mất?` · Thank you = `thénh kiu` · water = `quó-tơ` · left = `lép` · right = `rai` · straight = `x-trết`.

Đã rà một lượt toàn bộ `say` ở cả hai file data và có script kiểm tra nhanh `node scripts/check-data.mjs`.

## 7. Tiêu chí nghiệm thu

Đạt khi, trên URL Pages thật, màn rộng khoảng 360px:

1. Trang chủ tải, hai nút Phụ hồ và Xe ôm, không lỗi console, không request ra ngoài.
2. Mỗi nghề mở được ba phần, thanh tab dưới chuyển được. Câu hiện đủ `en`, `vi`, `say`. Thẻ đổi được cấp và cách xem.
3. Nút Nghe gọi `speechSynthesis.speak` với `en-US` và rate 0.85, không lỗi. Máy không đọc được thì hiện câu phiên âm ở mục 3.3.
4. Thẻ lật được từ tiếng Anh sang tiếng Việt + phiên âm, rồi lật lại.
5. Kiểm tra chấm từng câu, hết bài có điểm, **Làm lại** chơi lại được. `localStorage` khóa `ehpxo:v1:<id>` có `bestCorrect` và mục đã thuộc đúng nghề, hai nghề không trộn.
6. Không tràn ngang. Chữ nội dung ≥ 18px. Vùng bấm ≥ 48px.
7. Không login, không quảng cáo, không tracker.
