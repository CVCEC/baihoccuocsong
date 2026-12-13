# Giọng đọc VieNeu – Bài học cuộc sống

Góc này chỉ có 14 câu tạo bằng máy: lời Trâu Con trong video giới thiệu góc (`tools/video/gioi-thieu/kich-ban.json` → `can-doc.tsv`, tệp `tools/video/gioi-thieu/giong/<số>.mp3`). Từ 13-12-2026 (CVCEC duyệt) robot đọc bằng **VieNeu-TTS v3 Turbo** (gói `vieneu` 3.8.7, Apache-2.0), giọng nam **Hải Đăng** (giọng Trâu Con), thay giọng AI Kore (Google Gemini) cũ. Giọng tạm, dùng tới khi có giọng người thu.

- **Không đụng tới:** bản ghi cô Hà đọc thơ và lời giảng (`audio/lensau/`, `audio/lentam/`, người thật) và 50 video bài giảng (`video/lensau/`, `video/lentam/`, giọng Elio ghi sẵn, chưa dựng lại).
- **Robot:** `.github/workflows/giong-ai.yml` → `tools/giong_vieneu.py`, chạy trên GitHub Actions (CPU, không cần khoá API). Chạy khi sửa `chay.txt`, `can-doc.tsv`, `giong.tsv`, `bo.txt` hoặc kịch bản video, hoặc bấm tay ở Actions → "Giọng đọc VieNeu" → Run workflow.
- **Video giới thiệu:** khi đủ 14 tệp mà video chưa dựng với bộ giọng đó, bước cuối của workflow dựng lại `video/gioi-thieu.mp4` – chỉ khi chạy trên `main` (lượt 13-12-2026 trên nhánh `claude/giong-vieneu` không dựng lại video).
- **Phân giọng:** `giong.tsv` (cả 14 câu → `hai-dang`).
- **Sổ tệp đã tạo:** `vieneu.tsv`; **nghe kỹ:** `vieneu-kiem-tra.tsv`; **tiến độ:** `trang-thai.md`, nhật ký `nhat-ky.txt`.
- **Đọc lại một câu:** xoá dòng của tệp đó trong `vieneu.tsv` (hoặc xoá tệp), rồi chạy robot. **Không tạo một câu:** ghi đường dẫn tệp vào `bo.txt`.
