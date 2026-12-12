# Học tiếng Anh cho phụ hồ và xe ôm

Trang tĩnh, tiếng Việt, cho điện thoại. Hai nghề: **phụ hồ** và **xe ôm** (Grab, Be, xe truyền thống).

Tài liệu cho người sửa bài và cho agent: `AGENTS.md`, `docs/SRS.md`, `docs/PLAN.md`, `docs/TASKS.md`.

Hiện có 58 câu và 54 thẻ cho phụ hồ, 72 câu và 52 thẻ cho xe ôm. Thẻ chia 3 cấp (Cấp 1 cơ bản → Cấp 3).

Mỗi nghề có ba phần:

- **Câu giao tiếp** — tiếng Anh, nghĩa tiếng Việt, phiên âm kiểu Việt, nút Nghe
- **Thẻ từ** — chọn cấp, hình vẽ màu + tiếng Anh, bấm để lật, hoặc xem dạng bảng từ
- **Kiểm tra** — 10 câu, có câu nhìn hình và chọn hình, chấm ngay, lưu điểm cao nhất trên máy

Không cần đăng nhập, không quảng cáo, không gửi dữ liệu đi. Điểm và câu đã thuộc chỉ nằm trong `localStorage` của trình duyệt.

Mở trên GitHub Pages: <https://culuagrok.github.io/english-phu-ho-xe-om/>

## Tìm và ôn bài

Gõ tiếng Anh, nghĩa tiếng Việt, phiên âm hoặc tên tình huống ở trang chủ. Có thể gõ không dấu, chẳng hạn `don khach`. Bấm biểu tượng đánh dấu trang cạnh câu hoặc thẻ để thêm vào **Sổ tay**. Bấm lại để bỏ. Sổ tay dùng chung cho 2D và 3D trên cùng trình duyệt.

## Nhập vai 3D

Chọn **Nhập vai 3D** rồi chạm vào vật có nhãn vàng. Bấm tên cảnh để luyện riêng một trong 26 cảnh công trường hoặc 21 cảnh xe ôm. Chọn **Học tiếp** để quay lại bài đang làm. Điểm chỉ tính câu trả lời đúng ngay lần đầu trong bài chính.

Trang tự lưu bài 2D để xem khi mất mạng. Muốn lưu cả hai cảnh 3D, vào **Cài đặt** trong bản 3D và chọn **Tải bản 3D để học khi mất mạng**. Sau khi cập nhật phiên bản, cần tải lại gói 3D. Khả năng đọc khi mất mạng tùy giọng có sẵn trên máy.

## Chạy trên máy

Không cần cài thư viện, không cần build.

```bash
python3 -m http.server 8000
```

Rồi mở `http://localhost:8000`. Nút Nghe dùng Web Speech API của điện thoại (`speechSynthesis`, giọng `en-US`, tốc độ 0.85). Máy không đọc được thì trang bảo đọc theo phiên âm.

## Thêm câu hoặc thẻ

Sửa `data/phu-ho.js` hoặc `data/xe-om.js`. Không cần đụng `js/app.js`.

```javascript
window.JOB_DATA = window.JOB_DATA || {};
window.JOB_DATA["phu-ho"] = {
  id: "phu-ho",
  title: "Phụ hồ",
  kicker: "Dòng nhỏ trên nút",
  intro: "Một câu giới thiệu",
  situations: [
    {
      id: "nhan-viec",
      title: "Nhận việc",
      phrases: [
        {
          id: "ph-nv-01",          // không trùng trong nghề đó
          en: "I can start today.",
          vi: "Hôm nay tôi làm được.",
          say: "ai can x-tát tơ-đây."
        }
      ]
    }
  ],
  cards: [
    {
      id: "ph-c-hammer",
      level: 1,                    // id trong levels (Cấp 1, 2, 3)
      en: "hammer",
      vi: "búa",
      say: "ham-mơ",
      icon: "hammer"               // tên hình trong js/icons.js
    }
  ]
};
```

`id` của câu và thẻ dùng để nhớ “đã thuộc”. Đổi `id` là máy tính như một câu mới.

Mỗi nghề có `levels: [{ id: 1, title: "Cấp 1", name: "...", blurb: "..." }, ...]`. Mỗi cấp cần ít nhất 4 thẻ, mỗi thẻ một hình riêng. Chạy `node scripts/check-data.mjs` để kiểm tra.

Hình chỉ là SVG tự vẽ trong `js/icons.js`, hoặc có thể thêm emoji vào thẻ nếu cần — không gắn link ảnh ngoài, không ảnh không rõ bản quyền.

Quiz lấy 5 thẻ (của cấp đang chọn) + 5 câu trong nghề đó. Không có danh sách câu hỏi riêng.

## Phiên âm

Viết sao cho người Việt đọc chữ Việt ra gần tiếng Anh Mỹ. Không bịa cho xong. Không chắc thì rút câu tiếng Anh cho ngắn, đừng ghi âm sai.

Quy ước trong bộ bài này:

- Chia tiếng bằng gạch ngang: `quó-tơ`, `hén-mét`.
- Âm **s** viết `x` để miền Nam không đọc thành “sh”: `x-tóp` (stop), `x-trết` (straight).
- Âm **sh** viết `s`: `sô` (show), `sớt` (shirt).
- **th** gió viết `th` (`thénh`). **th** hữu thanh viết `đ` (`đơ` = the, `đít` = this).
- **d** đầu tiếng viết `đ`. Âm **z** viết `d` (`id` = is, `thao-dơn` = thousand).
- **w** viết `qu` (`quó-tơ` = water). **you** viết `iu`. **your** viết `io`.
- Âm cuối gom cho vừa tiếng Việt: p/b/f/v → `p`; t/d/s/sh → `t`; k → `c`. Tiếng kết thúc bằng p, t, c có dấu sắc (`lép`, `x-tóp`, `quớc`).
- `/aɪ/` → `ai` (`rai` = right). `/aʊ/` → `ao` (`hao` = how). `/eɪ/` → `ây` hoặc `ê` (`pây`, `x-trết`). Nguyên âm lịm → `ơ` (`quó-tơ`).
- Cụm đầu khó thì gạch: `x-trết`, `p-lít`, `g-lấp`.
- Mẫu đã chốt: How much? = `hao mất?` · Thank you = `thénh kiu` · water = `quó-tơ` · left = `lép` · right = `rai` · straight = `x-trết`.

## Đường dẫn

File dùng đường dẫn tương đối, chạy được cả ở thư mục gốc và ở `/english-phu-ho-xe-om/` trên GitHub Pages. Có file `.nojekyll` để Pages không bỏ file.
