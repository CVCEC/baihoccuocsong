# Giọng đọc AI – Bài học cuộc sống

Robot trên GitHub Actions (`.github/workflows/giong-ai.yml` → `tools/giong_ai.py`, chép từ kho nguphap) tạo giọng Trâu Con bằng Google Gemini, giọng **Kore**, miền Bắc – cùng giọng với các góc khác. CVCEC chọn giọng Kore cho video giới thiệu góc ngày 05-12-2026 (không dùng Elio; 50 video bài giảng cũ vẫn giữ giọng Elio).

- **Câu cần đọc:** `can-doc.tsv` (cột `tep`, `chu`, `nhom`, `cach` như các kho khác). Hiện có 14 câu Trâu Con của video giới thiệu góc (`nhom` = `gioi-thieu`), tệp ra `tools/video/gioi-thieu/giong/<số>.mp3`. Tệp này do `node tools/video/gioi-thieu/dung-video.js --tts` ghi lại từ `tools/video/gioi-thieu/kich-ban.json` – sửa lời ở kịch bản, không sửa tay ở đây.
- **Chạy khi nào:** mỗi ngày lúc 09:41 UTC, khi sửa `chay.txt` (hoặc `can-doc.tsv`, kịch bản video) trên main, hoặc bấm tay ở Actions → "Giọng đọc AI" → Run workflow.
- **Cần:** secret `GEMINI_API_KEY` (của tổ chức CVCEC, mở cho kho này, hoặc của riêng kho này: Settings → Secrets and variables → Actions). Thiếu khoá thì `trang-thai.md` ghi "Chưa có khoá".
- **Trần lượt:** `TOI_DA_LUOT` trong `chay.txt` (5). Mã API dùng chung khoảng 100 lượt/ngày cho mọi góc nên góc này đặt trần nhỏ; 14 câu chỉ cần khoảng 2–4 lượt. Đọc xong thì robot không gọi nữa.
- **Xem tiến độ:** `trang-thai.md`; nhật ký lần chạy: `nhat-ky.txt`.
- **Nghe lại:** `kiem-tra.tsv` ghi điểm giống (0–1) giữa câu cần đọc và điều Whisper nghe được. Câu dưới 0,75 nên nghe kỹ.
- **Đọc lại một câu:** xoá tệp mp3 của câu đó; lần chạy sau robot tạo lại. **Tệp đã có không bị ghi đè**, kể cả bản thu giọng người thật đặt vào sau.
- **Không tạo một câu (để người thu tay):** ghi đường dẫn tệp (cột `tep`) vào `bo.txt`, mỗi dòng một tệp.

## Video giới thiệu tự dựng lại khi đủ giọng
- Video chỉ chèn giọng Trâu Con khi đủ tệp cho mọi câu (tránh video nửa có giọng nửa không); chưa đủ thì video có nhạc, cô Hà đọc thơ và phụ đề.
- Sau mỗi lần robot chạy, workflow kiểm `node tools/video/gioi-thieu/dung-video.js --can-dung`. Khi đã đủ 14 tệp mà video chưa dựng với bộ giọng đó (so với `tools/video/gioi-thieu/dau-giong.txt`), workflow tải bộ mẫu mau-chung và Playwright, chạy `node tools/video/gioi-thieu/dung-video.js` rồi lưu `video/gioi-thieu.mp4` (+ `.jpg`, `.vi.vtt`, `.en.vtt`) lên main.
- Dựng tay trên máy (khi cần): `node tools/video/gioi-thieu/dung-video.js` (cần Node, Playwright/Chromium, ffmpeg và bộ mẫu ở `/home/user/mau-chung` hoặc biến `MAU_CHUNG`). Sau khi đổi một tệp giọng (đọc lại câu), lần chạy robot kế tiếp tự dựng lại.
