# Câu cần đọc – Bài học cuộc sống

`can-doc.tsv` (cột `tep`, `chu`, `nhom`, `cach` như các kho khác) liệt kê câu Trâu Con còn thiếu giọng.
Hiện chỉ có video giới thiệu góc (`nhom` = `gioi-thieu`); tệp do `node tools/video/gioi-thieu/dung-video.js` ghi lại mỗi lần dựng.

- Kho này CHƯA có robot giọng AI (GitHub Actions). Giọng Trâu Con của góc là giọng **Elio** (AI Studio), như 50 video bài giảng (xem `tools/README.md`, mục 3).
- Cách có giọng: `node tools/video/gioi-thieu/dung-video.js --tts` in các câu theo thứ tự → đọc một lượt bằng Elio (cùng kiểu đọc ở `tools/README.md`) → `--chia lượt.wav` cắt thành `tools/video/gioi-thieu/giong/<số>.wav` → nghe lại → chạy lệnh không tham số để dựng lại video. Có thể đặt thẳng từng tệp `.wav` hoặc `.mp3` đúng tên.
- Video chỉ chèn giọng Trâu Con khi đủ tệp cho mọi câu; chưa đủ thì video có nhạc, cô Hà đọc thơ và phụ đề.
