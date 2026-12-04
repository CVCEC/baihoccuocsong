/* Video giới thiệu góc "Bài học cuộc sống" (trang chủ index.html), Đợt 6 – video 2D (CVCEC 04-12-2026).
   Dựng lại bằng một lệnh: node tools/video/gioi-thieu/dung-video.js (kịch bản: tools/video/gioi-thieu/kich-ban.json).
   video / anhBia: đường dẫn tệp (mỗi tệp dưới 25 MB – quy tắc 10).
   phuDe: tệp .vtt tiếng Việt và tiếng Anh; trang chọn sẵn phụ đề theo ngôn ngữ (TTV.ngonNgu()).
   video: null  → trang hiện khung gọn "Video giới thiệu đang cập nhật";
   hienKhungCho: false → ẩn hẳn khung này khi chưa có video. */
window.CS_GIOI_THIEU = {
  video: "video/gioi-thieu.mp4",
  anhBia: "video/gioi-thieu.jpg",
  phuDe: { vi: "video/gioi-thieu.vi.vtt", en: "video/gioi-thieu.en.vtt" },
  hienKhungCho: true
};
