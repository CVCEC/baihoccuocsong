# CLAUDE.md – Hệ sinh thái Trường Tiếng Việt Của Em (CVCEC)

Đọc tệp này trước khi sửa bất kỳ trang nào của trường. Trả lời và viết commit bằng tiếng Việt.

## Bối cảnh
- Chương trình "Trường Tiếng Việt Của Em" của CVCEC – Canada Vietnam Cultural & Educational Council: lớp tiếng Việt và văn hoá Việt trên web, dự án phi lợi nhuận. CVCEC tự xây dựng và quản lý toàn bộ.
- Người học: từ trẻ em tới người lớn; nhóm chính là người nước ngoài học tiếng Việt, cùng con em người Việt ở nước ngoài. Phần lớn học trên iPad và điện thoại.
- Chương trình tham chiếu Khung năng lực tiếng Việt dùng cho người nước ngoài (6 bậc, tương đương CEFR A1–C2), ban hành kèm theo Thông tư số 17/2015/TT-BGDĐT ngày 01/9/2015 của Bộ trưởng Bộ Giáo dục và Đào tạo. Chỉ ghi "tham chiếu"; không ghi "đạt chuẩn" hay "được công nhận".
- Làng học tập Trâu Con (dưới 15 tuổi) tham chiếu chương trình Language 1–8 (2023) và Growing Success của Ontario (CVCEC 03-12-2026): 6 mạch (Chữ và âm, Nghe, Nói, Đọc, Viết, Văn hoá – lễ nghĩa), thang 4 mức cạnh sao (🌱 dưới 50% · 🌿 50–79% · 🌳 80–84% · ⭐ từ 85%). Chỉ ghi "tham chiếu", không phải chương trình được Bộ Giáo dục Ontario công nhận; không hiện bậc hay mã chương trình cho trẻ.
- Triết lý: "Tiên học lễ, hậu học văn" (thơ "Lên Sáu", "Lên Tám" của Tản Đà) và "Nhập gia tùy tục": học tiếng đi cùng yêu người Việt, trân trọng văn hoá Việt.
- Cổng chính: https://vietclass.cvcec.org (kho CVCEC/cong-truong-tieng-viet), nhúng từng góc học trong khung iframe.

## Các trang (GitHub Pages, DNS tại Nhân Hòa, tên miền cvcec.org đã xác minh với GitHub)
- vietnam.cvcec.org – CVCEC/khampha-vietnam
- vuihoctiengviet.cvcec.org – CVCEC/vuihoctiengviet (góc "Tiếng Việt theo bậc – Chương trình CVCEC", đổi tên 13-12-2026)
- venhaem.cvcec.org – CVCEC/venhaem
- baihoc.cvcec.org – CVCEC/truong-tieng-viet
- khobau.cvcec.org – CVCEC/khobautiengviet
- truyencotich.cvcec.org – CVCEC/truyencotich
- cuocsong.cvcec.org – CVCEC/baihoccuocsong
- nguphap.cvcec.org – CVCEC/nguphap
- hatca.cvcec.org – CVCEC/hatca
- trienlam.cvcec.org – CVCEC/trien-lam-em-hoc-tieng-viet
- mau.cvcec.org – CVCEC/mau-chung (bộ mẫu chung)
- CVCEC/vietclass-app (Private): ứng dụng điện thoại riêng cho người học. TẠM DỪNG từ 29-11-2026 để kiện toàn website trước; chưa làm gì trong kho này khi CVCEC chưa giao.

## Khung website (CVCEC duyệt 29-11-2026)
- Bản định hướng: https://claude.ai/artifact/4E1LA652NwPT47mvC4XRHn · bản mẫu giao diện: https://claude.ai/artifact/FuLRb7gWsSGpreMZJoCLSN.
- Cổng có 3 cửa vào, 3 con đường TÁCH HẲN (CVCEC duyệt 30-11-2026; bấm điều hướng không lẫn bài giữa nhóm dưới 15 và từ 15 tuổi): "Chơi và học" (/hoc-tap/, Làng Trâu Con, dưới 15 tuổi) · "Học theo bậc" (/lo-trinh/, từ 15 tuổi) · "Văn hoá Việt" (/van-hoa/, mọi người). Chỉ Luyện nói chung cho Làng và Lộ trình; dải tab khi đang học chỉ hiện góc cùng nhóm (TTV.gocCungNhom; Luyện nói theo cửa vào gần nhất, khoá sessionStorage cvcec-cua).
- Menu trên của cổng: Trang chủ · Chơi và học · Học theo bậc · Văn hoá Việt · Hoạt động · Triển lãm · Guide book (+ tài khoản, VI/EN). Trang chủ: câu "Hôm nay bạn muốn làm gì?", nút "Học tiếp" (khoá cvcec-hoc-tiep), 3 thẻ cửa, phần Giới thiệu và phần Tin tức (3 tin mới nhất). Trang /gioi-thieu/, /tin-tuc/, /chung-tay/, /giao-vien/ giữ nguyên, có link ở chân trang. Không bỏ Tin tức, Triển lãm.
- Trang chủ của từng góc học KHÔNG còn Tổng quan, Mục tiêu, Học xong các bạn có thể, Bạn đồng hành, Hướng dẫn cha mẹ & thầy cô (CVCEC 30-11-2026): bấm vào góc là thấy danh sách bài; chỉ giữ tên góc, 1 câu phụ đề và nút "Sổ tay hướng dẫn" (`data-ttv-so-tay="<id>"`, bộ mẫu xử lý bằng TTV.moSoTay). Hướng dẫn của từng góc nằm ở Sổ tay, chương "Các góc học" (#lang, #lo-trinh-goc, #van-hoa-goc, thẻ #goc-<id>; dữ liệu chung/so-tay-goc.js của cổng). Thêm hướng dẫn cho góc thì sửa ở đó, không thêm vào trang góc.
- Guide book (/guide-book/, VI "Sổ tay học tập"): mọi hướng dẫn học tập gom về đây, 7 chương (#bat-dau, #cach-choi, #hai-con-duong, #sao-on-tap, #cha-me-thay-co, #thiet-bi, #rieng-tu); mỗi loại trò một thẻ có id (ví dụ #xep-cau). Trong bài chỉ để nút "?" mở đúng thẻ, cùng tab. Chỉ chuyển chỗ hướng dẫn đã có, không viết thêm hướng dẫn giáo viên.
- Điện thoại: thanh 4 nút ở đáy (3 cửa + Guide book), ẩn khi đang học trong khung.

## Gamification, ít chữ (CVCEC duyệt 29-11-2026)
- Mọi bài theo một vòng 5 bước: Nghe câu mục tiêu ("Hôm nay mình học: …"; góc người lớn "Hôm nay tôi học: …"; EN "Today’s lesson: …"; có nút loa – CVCEC 04-12-2026, không dùng "Mình làm được" ở đầu bài) → Xem mẫu (hình động 2 giây) → Chơi 3–5 lượt ("Đúng rồi!" / "Thử lại nhé", gợi ý theo loại lỗi) → Sao 1–3 và quà văn hoá → "Bài tiếp" hoặc "Ôn lại" khi dưới 80%.
- Màn bài tối đa khoảng 7 chữ hướng dẫn; còn lại dùng biểu tượng của bộ mẫu, hình động mẫu, nút loa. Ở EN dòng chữ ngắn đó là tiếng Anh.
- Phần thưởng: sao; bưu thiếp văn hoá (món ăn, lễ Tết, ca dao); ngôi làng Trâu Con lớn dần; "tuần học" (ví dụ 3/3 ngày, có ngày nghỉ không bị phạt) thay cho chuỗi ngày học; huy hiệu bậc cho 15+ ("tham chiếu", không gọi chứng chỉ).
- Không làm: chuỗi ngày gây áp lực, tim/mạng, tiền ảo, mua trong ứng dụng, bảng xếp hạng bật sẵn. Thước đo chính là ngưỡng thành thạo 80% và ôn theo mốc 1–3–7–21 ngày, không phải XP.
- Trẻ dưới 15 tuổi: tranh to, nhân vật, âm vui. Người lớn: cùng vòng học nhưng gọn, hiện câu mục tiêu "Hôm nay tôi học: …" và tiến độ 4 kỹ năng, không trẻ con hoá.

## Phong cách "Làng Trâu Con"
- Làng quê Việt kiểu sách tranh phẳng; thẻ trắng bo góc lớn; nút viên thuốc; chữ tròn, đậm.
- Màu và phông chỉ lấy từ biến --ttv-* của bộ mẫu; không viết cứng mã màu thương hiệu trong trang.
- Mỗi góc học một màu (gốc / đậm / nhạt) và một ảnh Trâu Con riêng, lấy từ TTV_DANH_SACH.
- Chữ trắng CHỈ trên đỏ son, xanh mực, đỏ lá phong và màu đậm của góc học; màu gốc/nhạt chỉ làm dải màu, nền thẻ, biểu tượng.
- Màn chơi và màn đọc dùng data-ttv-nen="don-gian" (nền kem trơn, không mây/ruộng); chữ đọc nằm trên thẻ trắng.
- Màu chức năng riêng của từng trang (nhóm âm, bản đồ, nhân vật…) giữ trong trang.
- Danh sách góc học chỉ sửa ở TTV_DANH_SACH trong v1/cvcec-chung.js. v1 chỉ sửa không phá vỡ; thay đổi lớn tạo v2.

## Quy tắc bắt buộc
1. Logo góc trên-trái hoặc dưới-trái; chỉ dùng ảnh logo và ảnh Trâu Con chính thức, không vẽ lại, không kéo méo. Dòng mờ "Copyrighted by CVCEC Trường Tiếng Việt Của Em 2026" trên mọi trang.
2. Link giữa các trang cvcec.org mở cùng tab, không target="_blank". Link ra ngoài (Google Form…) được mở tab mới.
3. KHÔNG đổi, xoá hay đổi tên khoá localStorage đang có (khobau:, traucon-kc:, ttvce-b…, vhtv:… và các KEY trong mã). Mất khoá là bé mất sao.
4. Chạy tốt trong khung iframe của cổng: không chặn nhúng khung; âm thanh phát sau khi bé chạm; không phụ thuộc window.top.
5. Tiếng Việt: chuẩn hoá NFC khi so sánh chữ; đọc chữ cái theo âm (a, bờ, cờ, dờ…, q đọc "quờ"); không ghi cách đọc dưới chữ. Tên nước ngoài đánh vần bằng tên chữ cái quốc tế (T, O, M), IPA chỉ ở phần giải thích (CVCEC 03-12-2026).
   - Chính tả: bỏ dấu kiểu mới (hoà, khoẻ, thuỷ, tuỳ). Giữ nguyên văn bản trích (thơ, ca dao, tục ngữ, lời dân ca, truyện có bản gốc), tên tổ chức, tin đã đăng, và câu gắn tệp giọng nếu đổi chữ làm mất tệp. Người học gõ kiểu cũ vẫn được tính đúng.
   - Nội dung về Hoàng Sa, Trường Sa giữ nguyên, không sửa.
   - Không dùng hình, chữ hay biểu tượng lá cờ (CVCEC 07-12-2026, để dùng rộng ở các school board Canada); bản đồ Việt Nam luôn có Hoàng Sa, Trường Sa.
6. Trâu Con xưng "mình", gọi học sinh "các bạn"; hiền, ấm, chậm.
7. Âm thanh: ưu tiên tệp giọng chuẩn của trường. Từ 17-11-2026, khi chưa có tệp thì TẠM dùng giọng máy của thiết bị, nhưng chỉ qua bộ mẫu: `TTV.phat({tep, chu})` (có tệp thì phát tệp, không có thì đọc `chu`) hoặc `TTV.giong.doc(chu)`. Không gọi speechSynthesis trực tiếp trong trang. Tên chữ cái đưa cho giọng máy theo âm (`TTV.giong.tenChuCai("b")` → "bờ"). Câu cần thu âm ghi vào kịch bản thu âm (am-thanh/ của kho mau-chung).
   - Từ 13-12-2026 (CVCEC duyệt): giọng chuẩn của trường do người thật thu trực tiếp và luôn được ưu tiên. Tới khi có giọng người thu, tệp giọng tạm là giọng VieNeu-TTS (Hải Đăng cho Trâu Con, Ngọc Huyền cho bài), tạm dùng tới khi có giọng người thu (CVCEC 13-12-2026): robot giong-ai tạo (tools/giong_vieneu.py, gói vieneu 3.8.7, chạy trên GitHub Actions, không cần khoá API, phân giọng ở giong-ai/giong.tsv); không dùng giọng AI Gemini (Kore, Elio…) nữa. Câu cần thu âm ghi vào kịch bản thu âm.
8. Không đưa tên, logo Khai Minh Đức lên game và slide.
9. Không hiện tên trẻ, phụ huynh. Triển lãm và Ẩm thực Việt (venhaem) chỉ để xem (hạn chế tải về). Lưu ý / quyền sử dụng tài liệu KHÔNG đặt ở chân trang các góc (CVCEC 04-12-2026): nằm ở Chính sách bảo mật của cổng (/bao-mat/#quyen-su-dung) và khối "Lưu ý sử dụng" đầu Sổ tay; liên hệ contact@cvcec.org.
10. Không gọi Google Fonts: phông tự lưu ở mau.cvcec.org/v1/phong/ qua cvcec-chung.css (để không gửi địa chỉ IP người học ra ngoài). Mỗi trang tối đa 1 GB; mỗi tệp dưới 25 MB. Hỏi tôi trước khi thêm video mới.
11. Dùng tốt ở iPad (1024px) và điện thoại (390px); vùng chạm tối thiểu 44px.
12. Người học nhiều lứa tuổi: lời hướng dẫn trung tính về tuổi, hợp cả trẻ em và người lớn; Trâu Con vẫn xưng "mình", gọi người học là "các bạn". Góc dành cho trẻ nhỏ giữ giọng thân thiện với trẻ; góc dành cho người lớn dùng giọng người lớn. Những phần chính có giải thích tiếng Anh (nút EN) cho người nước ngoài. Vẫn giữ quy tắc bảo vệ trẻ em (không hiện tên trẻ, không thu thập dữ liệu thừa; theo hướng dẫn của Văn phòng Ủy viên Quyền riêng tư Canada – OPC về quyền riêng tư của trẻ em) vì trẻ em vẫn là một nhóm người học.

## Lộ trình học (cập nhật 13-12-2026)
- Ba con đường (CVCEC duyệt 30-11-2026; nhóm ở trường `nhom` của TTV_DANH_SACH):
  - "Làng học tập Trâu Con" (nhom "lang") cho trẻ dưới 15 tuổi: Luyện nói – Luyện thanh (nhom "chung"), Tiếng Việt cơ bản. Học theo hứng thú; không hiện số thứ tự hay nhãn bậc.
  - "Lộ trình theo khung năng lực" (nhom "lo-trinh") cho người học từ 15 tuổi, tab /lo-trinh/: Luyện nói; "Tiếng Việt theo bậc – Chương trình CVCEC" (góc id "vuihoc", kho vuihoctiengviet) Bậc 0–5 do trường tự soạn (khung: CHUONG-TRINH-CVCEC.md, 40 chủ điểm, mã cv-b<bậc>-<NN>, mục lục chuong-trinh/muc-luc.js; tc-b01 là Bậc 3 · Bài 1); Ngữ pháp tiếng Việt (nguphap) là tài liệu tham khảo Bậc 2–4 và ĐƯỢC tính vào tiến độ theo bậc, 4 kỹ năng của người học 15+ (CVCEC 30-11-2026). Hai sách "Vui học tiếng Việt" Quyển 1–2 đã gỡ hẳn khỏi mọi trang ngày 13-12-2026 (tác giả chỉ đồng ý miệng): không đưa lại sách, bìa, tên tác giả, nhà xuất bản; đường dẫn cũ quyen-1/, quyen-2/ chuyển về Bậc 0, Bậc 1 của Chương trình CVCEC.
  - "Văn hoá Việt" (nhom "van-hoa") cho mọi người: Văn hoá truyền thống, Kho báu ca dao tục ngữ, Hát cùng Trâu Con, Bài học cuộc sống, Truyện cổ tích, Khám phá Việt Nam, Ẩm thực Việt.
  - Triển lãm xem công khai, tab riêng, ngoài ba nhóm: không nằm trong dải tab của nhóm nào; thanh tab của Triển lãm chỉ có Triển lãm.
- Lộ trình đối chiếu Khung năng lực tiếng Việt dùng cho người nước ngoài (TT 17/2015/TT-BGDĐT): Bậc 0 Làm quen (chặng riêng của trường), Sơ cấp Bậc 1–2, Trung cấp Bậc 3–4, Cao cấp Bậc 5 (thêm 26-11-2026; bài Bậc 3–5 do CVCEC biên soạn, đủ bài từ 03-12-2026). Ghi "tham chiếu", không gọi là chứng chỉ hay "đạt chuẩn".
- Nguồn: v1/ttv-lo-trinh.js trong kho mau-chung (`TTV_LO_TRINH`): các bậc, câu "Mình làm được…" cho Nghe, Nói, Đọc, Viết. Tab Lộ trình chỉ dùng nhãn bài của vuihoc (cv-b0 = Bậc 0, cv-b1 = Bậc 1, cv-b2 = Bậc 2, tc-b01 và cv-b3…b5 = Bậc 3–5; luật mã q1-/q2- của sách đã bỏ 13-12-2026, khoá sao cũ trên máy giữ nguyên nhưng không hiện); nhãn của các góc khác giữ lại trong tệp nhưng không hiện cho trẻ. KHÔNG trộn bài của các góc Làng hay Văn hoá Việt vào Lộ trình 15+. Lộ trình chỉ gồm Chương trình CVCEC Bậc 0–5 (có tuyến "Ngữ pháp vui", tuyến Đọc – viết, bài xếp bậc) và Ngữ pháp tiếng Việt (tham khảo, có tính tiến độ).
- Tuyến "Ngữ pháp vui" (CVCEC duyệt 29-11-2026): 36 bài, 6 điểm ngữ pháp mỗi bậc từ Bậc 0 đến Bậc 5 (danh sách trong bản định hướng), mỗi bài một trò chơi 3–5 phút theo vòng học 5 bước. Thứ tự tham chiếu sách ngữ pháp tiếng Việt cho người nước ngoài (Binh Ngo, Vietnamese: An Essential Grammar; Tri C. Tran, Essential Vietnamese Grammar); ví dụ, trò chơi, giải thích do CVCEC tự soạn, không chép sách. Từ 30-11-2026 các điểm Ngữ pháp vui Bậc 2–5 nằm trong từng chủ điểm của Chương trình CVCEC (6 điểm mỗi bậc); bài mẫu cv-b2-01 "Tôi muốn gọi món" CVCEC duyệt 30-11-2026. Thứ tự xếp lại 03-12-2026 (bảng CV_NGU_PHAP_VUI trong chuong-trinh/muc-luc.js của vuihoc): Bậc 0 là, xưng hô, ạ, từ hỏi, không phải, à; Bậc 1 có…không, muốn/thích/cần, loại từ cơ bản, của/này/kia/đó, mấy/bao nhiêu, nhé/đi/đừng; "đã/sẽ" được bỏ khi có từ chỉ thời gian.
- Chương trình CVCEC (CVCEC duyệt bài mẫu 03-12-2026): Bậc 0–1 cho người lớn (cv-b0-01…10, cv-b1-01…12; từ 13-12-2026 là con đường duy nhất cho Bậc 0–1, sách Quyển 1–2 đã gỡ), Bậc 2 đủ 10 bài (cv-b2-01…10), tuyến "Đọc – viết cho người đã nói được" cho người từ 13 tuổi (dv-01…10). Bài xếp bậc chuong-trinh/xep-bac/ (18 câu, chỉ gợi ý, không lưu câu trả lời; khoá vuihoc:xep-bac). Bậc 3–5 đủ bài (CVCEC duyệt 03-12-2026): tc-b01 và cv-b3-02…10, cv-b4-01…10, cv-b5-01…10; cv-b5-10 kết thúc lộ trình (tham chiếu, không phải chứng chỉ). Đoạn nghe dài dần theo bậc (tools/kiem-cv.js: Bậc 3 180–260, Bậc 4 220–320, Bậc 5 260–380 tiếng). Bản quyền: chỉ văn học dân gian, trích ngắn tác giả mất trước 1972, hoặc văn CVCEC tự viết.
- Tiếng Việt cơ bản (baihoc) = Bài 1–80; thơ Lên Sáu ở Bài 1–70 là tuỳ chọn, không tính sao; mỗi bài khoảng 4 trò chính theo vòng học, còn lại là "Chơi thêm".
- "Góc học tập của em" có hai loại: dưới 15 tuổi xem sao của Làng và Văn hoá Việt; 15+ xem tiến độ theo bậc và 4 kỹ năng của Lộ trình, kèm sao Văn hoá Việt. Chọn theo nhóm tuổi trong hồ sơ; nhóm 13–17 tự chọn trên trang (lưu trên máy).
- Nhóm người học dùng chung mã: "5-8", "9-14", "nguoi-lon".
- Bậc 0–2 có lời hướng dẫn tiếng Anh (nút VI/EN), Bậc 3 trở đi giảm dần: Bậc 3 dịch khá đủ; Bậc 4 nút EN chỉ dịch hướng dẫn, gợi ý, từ khó; Bậc 5 chỉ nút, phản hồi và câu hỏi phần nghe có tiếng Anh.
- Không đổi nội dung bài khi sắp xếp lại.

## Tài khoản và dữ liệu học
- Chỉ người học có tài khoản và xem thành tích của mình (Góc học tập của em). Không làm chế độ, bảng theo dõi hay tài khoản riêng cho giáo viên, phụ huynh. Người dưới 13 tuổi do cha mẹ đăng ký và đồng ý (đã có ở cổng), nhưng không có trang theo dõi riêng cho cha mẹ.
- Giáo viên chỉ có tab "Hoạt động" (gợi ý hoạt động trên lớp) của cổng; không làm thêm hướng dẫn giáo viên.
- Góc học không tự ghi vào Firebase. Khi người học chơi xong một trò, góc học gọi `TTV.ghiKetQua({bai, hoatDong, soTroChoi, diem, diemToiDa, sao, thoiGianGiay})`; cổng ghi vào tài khoản.
- Không thu họ tên, ngày sinh, địa chỉ, số điện thoại, ảnh, bản ghi giọng nói, vị trí. Không hiện tên thật. Tên gọi (không bắt buộc) chỉ chủ tài khoản đọc được; quản trị viên không đọc email, tên gọi.
- Đồng ý của cha mẹ theo nơi ở (Chính sách bảo mật 2026-12-03, js/dong-y.js canChaMeDongY của cổng): Canada dưới 14, EU/EEA/Anh dưới 16, nơi khác dưới 13. Tài khoản không dùng 24 tháng thì xoá. Bảng xếp hạng không bật sẵn, tắt với người cần cha mẹ đồng ý.
- Luyện nói (theo Chính sách bảo mật 2026-12-03): Luyện thanh, Bảng âm và Nghe phân biệt chạy hoàn toàn trên máy. Luyện từ, Luyện câu, Hội thoại dùng nhận dạng giọng nói của trình duyệt (trình duyệt gửi giọng tới Google/Apple để đổi thành chữ; CVCEC không nhận, không lưu âm thanh) và tắt micro với người cần cha mẹ đồng ý theo nơi ở (hồ sơ 13–17 chưa trả lời câu hỏi tuổi coi như cần); người không dùng micro có trò Nghe phân biệt và tự luyện (không ghi âm). Điểm Luyện nói được lưu, không lưu âm thanh. Đọc thơ (cuocsong, baihoc) dùng nhận dạng giọng nói của trình duyệt như Luyện từ/câu, cùng quy tắc tắt micro (CVCEC 07-12-2026); góc hỏi cổng qua TTV.choMicro() của bộ mẫu (ngoài cổng là không được). Không thêm chỗ nào gửi giọng nói đi mà chưa sửa Chính sách bảo mật.
- Chỉ dùng dữ liệu cho nghiên cứu khi Chính sách bảo mật đã ghi mục đích này và người học (hoặc cha mẹ) đã đồng ý.
- NGOẠI LỆ (CVCEC duyệt 29-11-2026): "Bảng theo dõi CVCEC" tại vietclass.cvcec.org/quan-tri/ chỉ mở cho tài khoản có trong admins/{uid}. Chỉ đọc; chỉ hiện số liệu tổng hợp, biệt danh và 6 ký tự đầu của mã tài khoản; KHÔNG hiện họ tên, email, tên gọi. Đây không phải bảng theo dõi cho giáo viên hay phụ huynh. Khi công bố, chỉ dùng số liệu gộp, bỏ nhóm dưới 10 người.

## Game bài học
HTML/CSS/JS thuần; dữ liệu bài trong const BAI_HOC đầu script; chạm/kéo bằng Pointer Events; phản hồi "Đúng rồi!" / "Thử lại nhé"; xong một trò thì gọi `TTV.ghiKetQua(...)`.
- Phản hồi thống nhất ở mọi góc (29-11-2026): nhãn chính "Đúng rồi!" / "Thử lại nhé" (EN "Correct!" / "Try again"); được thêm một câu gợi ý ngắn sau nhãn chính. 0 sao thì Trâu Con động viên, không khen.
- Song ngữ: chữ hướng dẫn, nút, phản hồi theo TTV.ngonNgu() và sự kiện "ttv-ngon-ngu" (ở EN là tiếng Anh); chữ bài học giữ tiếng Việt (lang="vi").

## Cách làm việc
- Trước khi sửa nhiều tệp, nêu kế hoạch ngắn và chờ tôi đồng ý.
- Làm từng trang một; không sửa nội dung bài học khi không được yêu cầu.
- Sau khi đẩy lên, liệt kê link để tôi kiểm tra trên iPad.
- Khi chép CLAUDE.md vào một kho đã có CLAUDE.md, giữ lại các dòng NGOẠI LỆ RIÊNG của kho đó.

## Riêng kho này (cuocsong.cvcec.org – Bài học cuộc sống)
- Hai bài thơ của Tản Đà: "Lên Sáu" (18 bài giảng, mỗi bài 2 khổ, khổ 1–36) và "Lên Tám" (mỗi bài 2 khổ; hiện có ghi âm bài 1–32, khổ 1–64).
- Nhãn hiển thị: "Bài N · Khổ a–b". Trang chủ: index.html (#lensau / #lentam chọn bài thơ).
- Trang bài dùng chung: kho.html#lensau-1 … #lensau-18 và kho.html#lentam-1 … #lentam-32.
- Dữ liệu: data/lensau/khoNN.js và data/lentam/baiNN.js (window.BAI_HOC; kho = số bài, khoTho = [khổ đầu, khổ cuối]).
  Danh sách cho trang chủ: data/lensau/danh-sach.js, data/lentam/danh-sach.js. Phần nào chưa có trong dữ liệu thì trang tự ghi "Sắp có".
- Âm thanh: audio/<bài thơ>/…-tho.mp3 (cô Hà đọc thơ, có mốc từng câu) và …-giang.mp3 (lời giảng).
  Bản ghi 16/11/2026: Lên Sáu kết bằng lời cảm ơn của cô Hà; Lên Tám không có câu "Nào giờ thì… hôm nay" nên lời giảng hiển thị cũng bỏ câu đó.
- Video: video/lensau/khoNN.mp4, video/lentam/baiNN.mp4 (+ .jpg ảnh bìa), gắn vào dữ liệu bài bằng trường "video". Cả 50 bài theo khung Bài 1: giọng Elio (AI Studio), cô Hà đọc thơ, Trâu Con kể lại, đọc theo từ khó, nhớ nhé; màu góc từ TTV_DANH_SACH.
- Công cụ căn ghi âm, ghép nội dung và dựng video: tools/ (xem tools/README.md).
- Khoá lưu: cuocsong:lensau:khoN (không đổi tên) và cuocsong:lentam:baiN; mức viết đã chọn: cuocsong:muc-viet.
- Nâng cao của "Thơ lễ nghĩa" (trò số 1 Bài 1–145 ở baihoc). data/noi-co-ban.js sinh từ CVCEC/truong-tieng-viet chung/tho-le-nghia.json: bài cơ bản đã học từng đoạn và câu hỏi "Em làm được".
- Màu góc tạm đặt trong css/bai.css (html:root); khi góc đã có trong TTV_DANH_SACH thì xoá khối đó.
- Ghi kết quả (17-11-2026): kho.html gọi TTV.ghiKetQua khi xong một hoạt động có sao (bai = "lensau-N"/"lentam-N", hoatDong = tho, video, tu, giang, hoi, viet, viec; soTroChoi = số hoạt động có sao của bài). "viec" chỉ gửi khi đủ 3 ngày. Mỗi hoạt động gửi một lần mỗi lần mở trang.
- Song ngữ (29-11-2026): js/song-ngu.js (window.CS) theo TTV.ngonNgu() và sự kiện "ttv-ngon-ngu"; chuỗi giao diện viết bằng CS.chu(el, vi, en) / CS.tt(el, thuộc tính, vi, en) hoặc data-en="…" trong HTML, đổi tại chỗ không vẽ lại. Ở English: phần giải thích tiếng Anh hiện sẵn, nút EN riêng (.bh-en) ẩn. Thơ, tên bài, câu hỏi, lời giảng, từ khó, việc tốt giữ tiếng Việt (lang="vi").
