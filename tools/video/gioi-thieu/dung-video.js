#!/usr/bin/env node
/* Dựng video giới thiệu góc "Bài học cuộc sống" (Đợt 6, CVCEC 04-12-2026) – một lệnh:

     node tools/video/gioi-thieu/dung-video.js            # dựng lại video/gioi-thieu.mp4 (+ .jpg, .vi.vtt, .en.vtt)
     node tools/video/gioi-thieu/dung-video.js --kich-ban # in lời dẫn và mốc thời gian
     node tools/video/gioi-thieu/dung-video.js --tts      # ghi lại giong-ai/can-doc.tsv và in các câu Trâu Con còn thiếu giọng
     node tools/video/gioi-thieu/dung-video.js --can-dung # mã thoát 0 khi đã đủ giọng mà video chưa dựng với bộ giọng này (robot dùng)
     node tools/video/gioi-thieu/dung-video.js --anh-bia  # chỉ chụp lại ảnh bìa
     node tools/video/gioi-thieu/dung-video.js --phu-de   # chỉ ghi lại hai tệp phụ đề .vtt
     node tools/video/gioi-thieu/dung-video.js --chia lan.wav   # cắt một lượt đọc (đúng thứ tự --tts) thành giong/<so>.wav
     node tools/video/gioi-thieu/dung-video.js --khung 3 20 45 --ra /tmp/anh   # chụp thử vài khung hình (giây)

   Giọng Trâu Con (CVCEC 13-12-2026: giọng VieNeu-TTS Hải Đăng, thay giọng AI Kore): tools/video/gioi-thieu/giong/<so>.mp3, mỗi câu một tệp,
   số theo kich-ban.json. Robot giọng VieNeu (.github/workflows/giong-ai.yml → tools/giong_vieneu.py) đọc giong-ai/can-doc.tsv và ghi
   tệp vào đây; khi đủ giọng, cùng workflow đó (chỉ trên main) chạy lệnh này để dựng lại video. Có thể đặt tay tệp .mp3/.wav đúng tên.
   Chỉ khi ĐỦ tệp cho mọi câu Trâu Con thì video mới chèn giọng Trâu Con (tránh video nửa có giọng nửa không);
   chưa đủ thì video có nhạc, lời cô Hà đọc thơ và phụ đề. Thêm --giong-thieu để chèn cả khi còn thiếu (xem thử).
   Giọng cô Hà: cắt từ audio/<bài thơ>/…-tho.mp3 theo mốc trong data/.
   Nhạc nền: tự soạn bằng mã (ngũ cung Sol–La–Si–Rê–Mi; đàn tranh, sáo, mõ giả lập), không dùng mẫu nhạc ngoài.
   Không dùng giọng máy (speechSynthesis) trong video.

   Cần: Node, Playwright (Chromium), ffmpeg/ffprobe. Bộ mẫu: biến MAU_CHUNG (mặc định /home/user/mau-chung;
   cần v1/cvcec-chung.css, v1/cvcec-chung.js và phông v1/phong/). */
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const THU = __dirname, GOC = path.resolve(THU, "../../..");
const MAU = process.env.MAU_CHUNG || "/home/user/mau-chung";
const PW = process.env.PLAYWRIGHT || (() => { try { return require.resolve("playwright"); } catch (e) { return "/opt/node22/lib/node_modules/playwright"; } })();
const FPS = 24, W = 1280, H = 720, SR = 44100;
const RA = path.join(GOC, "video", "gioi-thieu");
const arg = process.argv.slice(2);
const co = (k) => arg.includes(k);
const sau = (k) => { const i = arg.indexOf(k); return i >= 0 ? arg[i + 1] : null; };

const nfc = (s) => String(s).normalize("NFC");
const amTiet = (s) => (nfc(s).match(/[^\s,.!?:;–\-“”"()]+/g) || []).length;
const thoiLuong = (f) => parseFloat(cp.execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString());
function tepGiong(so) { for (const d of [".mp3", ".wav"]) { const f = path.join(THU, "giong", so + d); if (fs.existsSync(f)) return f; } return null; }
function docData(bai, so) {
  const f = path.join(GOC, "data", bai, (bai === "lensau" ? "kho" : "bai") + String(so).padStart(2, "0") + ".js");
  const s = fs.readFileSync(f, "utf8"); return JSON.parse(s.slice(s.indexOf("{"), s.lastIndexOf("}") + 1));
}

/* ---------- kịch bản → dòng thời gian ---------- */
function lapKichBan() {
  const KB0 = JSON.parse(fs.readFileSync(path.join(THU, "kich-ban.json"), "utf8"));
  const trau = KB0.cau.filter((c) => c.ai === "trau");
  const thieu = trau.filter((c) => !tepGiong(c.so));
  const du = thieu.length === 0, coGiong = du || co("--giong-thieu");
  const cues = []; let t = 1.6, canhTruoc = null;
  for (const c of KB0.cau) {
    if (canhTruoc && c.canh !== canhTruoc) t += 0.7;
    canhTruoc = c.canh;
    const x = { ai: c.ai, so: c.so, canh: c.canh, tt: c.tt, vi: c.vi, en: c.en };
    if (c.ai === "trau") {
      const f = coGiong ? tepGiong(c.so) : null;
      const doc = c.doc || c.vi;
      x.d = f ? thoiLuong(f) : Math.max(2.2, amTiet(doc) / 2.9 + 0.3);
      x.tep = f; x.t = t;
      if (c.moc) { // mốc từ khoá: tỉ lệ âm tiết đứng trước từ khoá
        const thap = nfc(doc).toLowerCase(), tong = amTiet(doc);
        x.moc = c.moc.map((tu) => { const i = thap.indexOf(nfc(tu).toLowerCase()); const truoc = i < 0 ? 0 : amTiet(doc.slice(0, i));
          return { tu, t: +(t + x.d * (truoc / tong) * 0.92).toFixed(2) }; });
      }
      t += x.d + 0.55;
    } else { // cô Hà đọc thơ
      const B = docData(c.bai, c.soBai); const dong = B.tho.flat().slice(c.dong[0], c.dong[1]);
      const a = Math.max(0, dong[0][1] - 0.12), b = dong[dong.length - 1][2] + 0.3;
      x.am = path.join(GOC, B.amThanh.tho); x.cat = [a, b]; x.t = t; x.d = b - a; x.nhan = c.nhan; x.nhanEn = c.nhanEn;
      x.dong = dong.map((d, i) => ({ chu: d[0], en: c.en[i], t: +(t + d[1] - a).toFixed(2), d: +(d[2] - d[1]).toFixed(2) }));
      x.vi = dong.map((d) => d[0]).join(" / ");
      t += x.d + 0.7;
    }
    x.t = +x.t.toFixed(2); x.d = +x.d.toFixed(2);
    cues.push(x);
  }
  const canh = [];
  for (const x of cues) {
    const c = canh[canh.length - 1];
    if (!c || c.id !== x.canh) canh.push({ id: x.canh, bd: +(x.t - 0.6).toFixed(2), kt: +(x.t + x.d + 0.5).toFixed(2) });
    else c.kt = +(x.t + x.d + 0.5).toFixed(2);
  }
  canh[0].bd = 0;
  const theCuoi = +(t + 0.3).toFixed(2), tong = +(theCuoi + 5.5).toFixed(2);
  canh[canh.length - 1].kt = tong + 1;
  return { cues, canh, theCuoi, tong, coGiong, du, thieu };
}

function mauVaBieuTuong() {
  const s = fs.readFileSync(path.join(MAU, "v1", "cvcec-chung.js"), "utf8");
  const m = s.match(/id: "cuocsong"[\s\S]*?mau: "(#\w+)", mau_dam: "(#\w+)", mau_nhat: "(#\w+)"/);
  const bt = {}; const khoi = s.slice(s.indexOf("var BIEU_TUONG = {"), s.indexOf("function bieuTuong"));
  for (const r of khoi.matchAll(/"([a-z-]+)": '([^']*)'/g)) bt[r[1]] = r[2];
  return { mau: { goc: m[1], dam: m[2], nhat: m[3] }, bt };
}

/* ---------- phụ đề .vtt ---------- */
function gio(s) { const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = (s % 60).toFixed(3).padStart(6, "0"); return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${x}`; }
function ghiVtt(kb, nn) {
  const ds = ["WEBVTT", ""]; let n = 1;
  // phụ đề tiếng Anh đặt ở trên khung hình, không che phụ đề tiếng Việt nằm sẵn ở dưới
  const vt = nn === "en" ? " line:3% align:center" : "";
  for (const c of kb.cues) {
    if (c.ai === "trau") { ds.push(String(n++), `${gio(c.t)} --> ${gio(c.t + c.d + 0.3)}${vt}`, nn === "vi" ? c.vi : c.en, ""); }
    else c.dong.forEach((d, i) => { const kt = i + 1 < c.dong.length ? c.dong[i + 1].t - 0.05 : d.t + d.d + 0.4;
      ds.push(String(n++), `${gio(d.t)} --> ${gio(kt)}${vt}`, nn === "vi" ? d.chu : d.en, ""); });
  }
  ds.push(String(n), `${gio(kb.theCuoi)} --> ${gio(kb.tong)}${vt}`, nn === "vi" ? "Trường Tiếng Việt Của Em · Nhạc: CVCEC tự soạn" : "Trường Tiếng Việt Của Em · Music: composed by CVCEC", "");
  fs.writeFileSync(RA + "." + nn + ".vtt", ds.join("\n"));
}

/* ---------- nhạc tự soạn: ngũ cung G A B D E ---------- */
function soanNhac(kb) {
  const N = Math.ceil(kb.tong * SR), y = new Float32Array(N);
  const hz = (ten) => { const ds = { G3: 196, A3: 220, B3: 246.94, D4: 293.66, E4: 329.63, G4: 392, A4: 440, B4: 493.88, D5: 587.33, E5: 659.25, G5: 783.99, D3: 146.83, B3: 246.94 }; return ds[ten]; };
  let hat = 12345; const ngau = () => ((hat = (hat * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff) * 2 - 1;
  function tranh(t0, f, am, dai = 1.6) { // đàn tranh: Karplus–Strong
    const p = Math.round(SR / f), buf = new Float32Array(p); for (let i = 0; i < p; i++) buf[i] = ngau();
    const n0 = Math.round(t0 * SR), n = Math.round(dai * SR); let k = 0;
    for (let i = 0; i < n && n0 + i < N; i++) { const a = buf[k], b = buf[(k + 1) % p]; buf[k] = 0.4985 * (a + b); y[n0 + i] += a * am * (1 - i / n); k = (k + 1) % p; }
  }
  function sao(t0, f, am, dai) { // sáo trúc: sin + bồi âm, rung nhẹ, hơi thở
    const n0 = Math.round(t0 * SR), n = Math.round(dai * SR); let ph = 0;
    for (let i = 0; i < n && n0 + i < N; i++) { const tt = i / SR; const rung = 1 + 0.006 * Math.sin(2 * Math.PI * 5.2 * tt) * Math.min(1, tt / 0.4);
      ph += 2 * Math.PI * f * rung / SR; const env = Math.min(1, tt / 0.12) * Math.min(1, (dai - tt) / 0.25);
      y[n0 + i] += am * env * (Math.sin(ph) + 0.25 * Math.sin(2 * ph) + 0.08 * Math.sin(3 * ph) + 0.03 * ngau()); }
  }
  function mo(t0, am) { // mõ: tiếng gỗ ngắn
    const n0 = Math.round(t0 * SR), n = Math.round(0.09 * SR);
    for (let i = 0; i < n && n0 + i < N; i++) { const tt = i / SR; y[n0 + i] += am * Math.exp(-tt * 55) * (Math.sin(2 * Math.PI * 880 * tt) + 0.5 * Math.sin(2 * Math.PI * 1320 * tt)); }
  }
  const nhip = 60 / 80; // 80 nhịp/phút
  // 4 câu nhạc, mỗi câu 2 ô nhịp 4/4: [nốt, số phách]
  const CAU = [
    [["D5", 1], ["E5", .5], ["D5", .5], ["B4", 1], ["A4", 1], ["B4", 1], ["A4", .5], ["G4", .5], ["G4", 2]],
    [["G4", 1], ["A4", .5], ["B4", .5], ["D5", 1], ["E5", 1], ["D5", 1], ["B4", .5], ["A4", .5], ["B4", 2]],
    [["E5", 1], ["G5", .5], ["E5", .5], ["D5", 1], ["B4", 1], ["A4", 1], ["B4", .5], ["D5", .5], ["E5", 2]],
    [["D5", 1], ["B4", .5], ["A4", .5], ["G4", 1], ["A4", 1], ["B4", 1.5], ["A4", .5], ["G4", 2]]];
  const TRAM = ["G3", "D3", "E4", "G3"]; // nốt trầm mỗi câu
  const hetNhac = kb.tong - 2.5; let t = 0.4, lan = 0;
  while (t < hetNhac) {
    const cau = CAU[lan % 4], dungSao = lan % 8 >= 4; // nửa sau mỗi vòng có sáo đi cùng
    let tt = t;
    for (const [ten, ph] of cau) {
      if (tt >= hetNhac) break;
      tranh(tt, hzN(ten), 0.22, Math.min(1.8, ph * nhip + 0.8));
      if (dungSao && ph >= 1) sao(tt, hzN(ten), 0.07, ph * nhip * 0.95);
      tt += ph * nhip;
    }
    for (let o = 0; o < 2; o++) { const tb = t + o * 4 * nhip; if (tb < hetNhac) { tranh(tb, hzN(TRAM[lan % 4]), 0.16, 2.6); tranh(tb + 2 * nhip, hzN(lan % 2 ? "D4" : "B3"), 0.1, 2); } }
    for (let b = 0; b < 8; b++) { const tb = t + b * nhip; if (tb < hetNhac && b % 2 === 0) mo(tb, b % 4 === 0 ? 0.12 : 0.07); }
    t += 8 * nhip; lan++;
  }
  // hợp âm kết: G – B – D – G rải
  const tk = Math.min(t, hetNhac); ["G3", "B3", "D4", "G4", "B4", "D5"].forEach((n, i) => tranh(tk + i * 0.09, hzN(n), 0.16, 3.2));
  function hzN(ten) { return hz(ten) || { B3: 246.94 / 1 }[ten] || 246.94; }
  // nhỏ dần khi có lời (giảm ~17 dB), mở đầu và kết thúc êm
  const loi = [];
  for (const c of kb.cues) if (c.ai === "coha" || (c.ai === "trau" && c.tep)) loi.push([c.t - 0.25, c.t + c.d + 0.2]);
  const thap = Math.pow(10, -17 / 20);
  let g = 1;
  for (let i = 0; i < N; i++) {
    const s = i / SR; let muc = 1;
    for (const [a, b] of loi) if (s >= a && s <= b) { muc = thap; break; }
    g += (muc - g) * (muc < g ? 0.0009 : 0.00012); // xuống nhanh (~25 ms), lên chậm
    const vao = Math.min(1, s / 1.2), ra = Math.min(1, Math.max(0, (kb.tong - s) / 2.5));
    y[i] *= g * vao * ra;
  }
  // chuẩn hoá đỉnh ~ -6 dBFS
  let dinh = 0; for (let i = 0; i < N; i++) dinh = Math.max(dinh, Math.abs(y[i]));
  const k = dinh ? 0.5 / dinh : 1;
  const b = Buffer.alloc(44 + N * 2);
  b.write("RIFF", 0); b.writeUInt32LE(36 + N * 2, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(N * 2, 40);
  for (let i = 0; i < N; i++) b.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(y[i] * k * 32767))), 44 + i * 2);
  return b;
}

function tronTieng(kb, nhac, ra) {
  const vao = ["-i", nhac], loc = [], nhan = ["[0:a]"]; let k = 1;
  for (const c of kb.cues) {
    if (c.ai === "trau" && c.tep) { vao.push("-i", c.tep); loc.push(`[${k}:a]aresample=${SR},aformat=channel_layouts=mono,adelay=${Math.round(c.t * 1000)}:all=1[a${k}]`); }
    else if (c.ai === "coha") { vao.push("-ss", String(c.cat[0]), "-t", String(c.d), "-i", c.am);
      loc.push(`[${k}:a]aresample=${SR},aformat=channel_layouts=mono,afade=t=in:d=0.05,adelay=${Math.round(c.t * 1000)}:all=1[a${k}]`); }
    else continue;
    nhan.push(`[a${k}]`); k++;
  }
  loc.push(nhan.join("") + `amix=inputs=${nhan.length}:normalize=0,alimiter=limit=0.95,atrim=0:${kb.tong}[ra]`);
  cp.execFileSync("ffmpeg", ["-loglevel", "error", "-y", ...vao, "-filter_complex", loc.join(";"), "-map", "[ra]", "-c:a", "pcm_s16le", ra]);
}

/* ---------- trang dựng hình ---------- */
async function moTrang(kb) {
  const { chromium } = require(PW);
  const tb = await chromium.launch(fs.existsSync("/usr/bin/google-chrome") ? { executablePath: "/usr/bin/google-chrome" } : {});
  const pg = await tb.newPage({ viewport: { width: W, height: H } });
  const loi = []; pg.on("pageerror", (e) => loi.push(String(e)));
  const MIME = { ".html": "text/html", ".js": "application/javascript", ".css": "text/css", ".png": "image/png", ".woff2": "font/woff2", ".svg": "image/svg+xml" };
  await pg.route("**/*", (r) => {
    const u = new URL(r.request().url());
    if (u.hostname === "fonts.googleapis.com" || u.hostname === "fonts.gstatic.com") return r.continue();
    const goc = u.hostname === "dung.local" ? GOC : u.hostname === "mau.cvcec.org" ? MAU : null;
    if (u.hostname === "dung.local" && u.pathname.endsWith("/kb.js")) return r.fulfill({ contentType: MIME[".js"], body: "window.KB = " + JSON.stringify(kb) + ";" });
    const f = goc && path.join(goc, decodeURIComponent(u.pathname));
    if (!f || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.fulfill({ status: 404, body: "" });
    r.fulfill({ contentType: MIME[path.extname(f)] || "application/octet-stream", body: fs.readFileSync(f) });
  });
  await pg.goto("http://dung.local/tools/video/gioi-thieu/canh.html");
  await pg.waitForFunction("window.SAN_SANG === true");
  await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(500);
  return { tb, pg, loi };
}

async function chupKhung(kb, cacGiay, ra) {
  const { tb, pg, loi } = await moTrang(kb); fs.mkdirSync(ra, { recursive: true });
  for (const g of cacGiay) { await pg.evaluate((g) => ve(g), g); await pg.screenshot({ path: path.join(ra, `khung-${String(g).replace(".", "_")}.png`) }); }
  await tb.close(); if (loi.length) console.log("LỖI TRANG:", loi);
}

async function veVideo(kb, ra, anhBia) {
  const { tb, pg, loi } = await moTrang(kb);
  const n = Math.round(kb.tong * FPS);
  const ff = cp.spawn("ffmpeg", ["-loglevel", "error", "-y", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-",
    "-c:v", "libx264", "-preset", "medium", "-crf", "27", "-pix_fmt", "yuv420p", "-r", String(FPS), ra], { stdio: ["pipe", "inherit", "inherit"] });
  for (let k = 0; k < n; k++) {
    await pg.evaluate((g) => ve(g), k / FPS);
    const anh = await pg.screenshot({ type: "jpeg", quality: 92 });
    if (!ff.stdin.write(anh)) await new Promise((r) => ff.stdin.once("drain", r));
    if (k % (FPS * 10) === 0) process.stdout.write(`  khung ${k}/${n}\r`);
  }
  ff.stdin.end(); await new Promise((r) => ff.on("close", r));
  await chupBia(kb, pg, anhBia);
  await tb.close(); if (loi.length) console.log("LỖI TRANG:", loi);
}
// ảnh bìa: cảnh mở đầu khi thẻ tên góc đã hiện, không có phụ đề
async function chupBia(kb, pg, anhBia) {
  await pg.evaluate((g) => { ve(g); document.getElementById("phu-de").style.opacity = 0; }, kb.cues[1] ? kb.cues[1].t + 0.6 : 3);
  await pg.screenshot({ path: anhBia, type: "jpeg", quality: 85 });
}

/* ---------- giọng còn thiếu ---------- */
// mọi câu Trâu Con, tệp .mp3 (robot giong-ai bỏ qua câu đã có tệp, không ghi đè)
function capNhatCanDoc() {
  const KB0 = JSON.parse(fs.readFileSync(path.join(THU, "kich-ban.json"), "utf8"));
  const dong = ["tep\tchu\tnhom\tcach"];
  for (const c of KB0.cau) if (c.ai === "trau") dong.push(`tools/video/gioi-thieu/giong/${c.so}.mp3\t${c.doc || c.vi}\tgioi-thieu\t`);
  fs.mkdirSync(path.join(GOC, "giong-ai"), { recursive: true });
  fs.writeFileSync(path.join(GOC, "giong-ai", "can-doc.tsv"), dong.join("\n") + "\n");
}

/* dấu bộ giọng: video đã dựng với đúng các tệp giọng này chưa (để robot không dựng lại vô ích) */
const TEP_DAU = path.join(THU, "dau-giong.txt");
function dauGiong(kb) {
  const h = require("crypto").createHash("sha1");
  h.update(fs.readFileSync(path.join(THU, "kich-ban.json")));
  for (const c of kb.cues) if (c.ai === "trau") h.update(c.so + ":" + (c.tep ? fs.readFileSync(c.tep).length + ":" + require("crypto").createHash("sha1").update(fs.readFileSync(c.tep)).digest("hex") : "-"));
  return h.digest("hex");
}

function chiaLuot(tep, kb) {
  const can = kb.thieu; if (!can.length) { console.log("Đã đủ giọng."); return; }
  fs.mkdirSync(path.join(THU, "giong"), { recursive: true });
  const out = cp.spawnSync("ffmpeg", ["-i", tep, "-af", "silencedetect=n=-40dB:d=0.45", "-f", "null", "-"], { encoding: "utf8" }).stderr;
  const lang = [...out.matchAll(/silence_start: ([\d.]+)[\s\S]*?silence_end: ([\d.]+)/g)].map((m) => [+m[1], +m[2]]);
  const dai = thoiLuong(tep);
  // khoảng lặng dài nhất làm ranh giới giữa các câu
  const ranh = lang.filter(([a, b]) => a > 0.05 && b < dai - 0.05).sort((x, y) => (y[1] - y[0]) - (x[1] - x[0])).slice(0, can.length - 1).sort((x, y) => x[0] - y[0]);
  if (ranh.length !== can.length - 1) { console.log(`Chỉ thấy ${ranh.length + 1} đoạn, cần ${can.length}. Cắt tay rồi đặt vào giong/.`); return; }
  let dau = 0;
  can.forEach((c, i) => {
    const het = i < ranh.length ? ranh[i][0] + 0.12 : dai; const bd = Math.max(0, i ? ranh[i - 1][1] - 0.1 : 0);
    cp.execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-ss", String(bd), "-to", String(het), "-i", tep, "-ac", "1", "-ar", "24000",
      "-af", "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse", path.join(THU, "giong", c.so + ".wav")]);
    console.log(c.so, (c.doc || c.vi));
    dau = het;
  });
  console.log("Nghe lại từng tệp trong giong/, rồi chạy lại lệnh không tham số để dựng video.");
}

(async () => {
  const kb = lapKichBan(); Object.assign(kb, mauVaBieuTuong());
  if (co("--kich-ban")) {
    for (const c of kb.cues) console.log(`${c.t.toFixed(1).padStart(6)}s  ${c.ai === "trau" ? "Trâu Con" : "Cô Hà  "}  ${c.tep ? "🔊" : c.ai === "trau" ? "··" : "🔊"}  ${c.vi}`);
    console.log("tổng", kb.tong, "giây · giọng Trâu Con:", kb.coGiong ? "có" : `chờ ${kb.thieu.length} câu`); return;
  }
  if (co("--can-dung")) {
    if (!kb.du) { console.log(`Chưa đủ giọng Trâu Con: còn ${kb.thieu.length} câu.`); process.exit(1); }
    const cu = fs.existsSync(TEP_DAU) ? fs.readFileSync(TEP_DAU, "utf8").trim() : "";
    if (cu === dauGiong(kb)) { console.log("Video đã dựng với bộ giọng này."); process.exit(1); }
    console.log("Đủ giọng, cần dựng lại video."); return;
  }
  if (co("--tts")) { capNhatCanDoc(); console.log(kb.thieu.map((c) => c.doc || c.vi).join("\n")); return; }
  if (co("--phu-de")) { ghiVtt(kb, "vi"); ghiVtt(kb, "en"); console.log("đã ghi video/gioi-thieu.vi.vtt, .en.vtt"); return; }
  if (co("--anh-bia")) { const { tb, pg } = await moTrang(kb); await chupBia(kb, pg, RA + ".jpg"); await tb.close(); console.log("đã ghi video/gioi-thieu.jpg"); return; }
  if (sau("--chia")) { chiaLuot(path.resolve(sau("--chia")), kb); return; }
  if (co("--khung")) { const g = arg.slice(arg.indexOf("--khung") + 1).filter((x) => /^[\d.]+$/.test(x)).map(Number); await chupKhung(kb, g, sau("--ra") || path.join(THU, "_khung")); return; }
  // dựng đầy đủ
  capNhatCanDoc();
  const tam = fs.mkdtempSync(path.join(require("os").tmpdir(), "gt-cs-"));
  const nhac = path.join(tam, "nhac.wav"), am = path.join(tam, "tieng.wav"), hinh = path.join(tam, "hinh.mp4");
  fs.writeFileSync(nhac, soanNhac(kb)); tronTieng(kb, nhac, am);
  ghiVtt(kb, "vi"); ghiVtt(kb, "en");
  console.log(`Dựng ${kb.tong} giây, ${Math.round(kb.tong * FPS)} khung…`);
  await veVideo(kb, hinh, RA + ".jpg");
  cp.execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", hinh, "-i", am, "-c:v", "copy", "-c:a", "aac", "-b:a", "112k", "-ac", "1",
    "-movflags", "+faststart", "-shortest", RA + ".mp4"]);
  fs.rmSync(tam, { recursive: true, force: true });
  const mb = fs.statSync(RA + ".mp4").size / 1e6;
  console.log(`xong: video/gioi-thieu.mp4 ${mb.toFixed(1)} MB · giọng Trâu Con: ${kb.coGiong ? "có" : "CHỜ " + kb.thieu.length + " câu (giong-ai/can-doc.tsv)"}`);
  if (mb >= 25) console.log("CẢNH BÁO: tệp từ 25 MB trở lên (quy tắc 10) – tăng crf.");
  if (kb.du) fs.writeFileSync(TEP_DAU, dauGiong(kb) + "\n");
})();
