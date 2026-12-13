#!/usr/bin/env python3
"""Robot giọng đọc VieNeu-TTS của Trường Tiếng Việt Của Em – bản dùng chung cho mọi kho. Chạy trên GitHub Actions.

CVCEC duyệt 13-12-2026: thay hết giọng AI cũ (Gemini/Google AI Studio: Kore, Elio…) bằng VieNeu-TTS v3 Turbo
(gói `vieneu` 3.8.7, Apache-2.0, chạy CPU/ONNX, không cần khoá API). Giọng tạm, dùng tới khi có giọng người thu.
  - LỜI TRÂU CON (Trâu Con nói, chào, hướng dẫn, khen, động viên…)  → giọng nam  "Hải Đăng"
  - còn lại (từ, câu, bài đọc, hội thoại, tên chữ cái, ví dụ…)       → giọng nữ  "Ngọc Huyền"

Đầu vào:
  giong-ai/can-doc.tsv   danh sách câu. Hai dạng cột:
                           tep  chu  nhom  cach [vung]   (đường dẫn tệp ở cột tep)
                           ma   giong chu  bai           (tệp = THU_MUC/<ma>.mp3; vuihoctiengviet, venhaem)
  giong-ai/giong.tsv     (tuỳ chọn) tep → giong (hai-dang | ngoc-huyen) và lý do; do tools/phan_giong.* của kho ghi.
                         Câu không có trong bảng: Ngọc Huyền.
  giong-ai/bo.txt        tệp không tạo, không ghi đè (bản thu người thật…), mỗi dòng một đường dẫn.
  GIU=a.tsv,b.tsv        (biến môi trường) thêm danh sách giữ, lấy cột đầu mỗi dòng.
Ghi ra:
  tệp mp3 đúng đường dẫn (mono, 24 kHz, 64 kb/s, chuẩn hoá độ to)
  giong-ai/vieneu.tsv         sổ tệp đã tạo: tep, giong, mã chữ (sha1 chữ đã chuẩn bị), giây, dB trung bình, số tiếng
  giong-ai/vieneu-kiem-tra.tsv  tệp cần nghe kỹ (quá ngắn/dài so với số tiếng, nhỏ tiếng)
  giong-ai/trang-thai.md, giong-ai/nhat-ky.txt

Khi nào tạo một câu: chưa có tệp; hoặc sổ ghi khác chữ/khác giọng (câu đã sửa). Tệp có sẵn mà sổ chưa ghi
(giọng AI cũ hoặc bản thu người thật thêm sau) thì GIỮ, trừ khi TAO_LAI=1 (lần thay giọng toàn bộ 13-12-2026).

Biến môi trường (đặt trong giong-ai/chay.txt):
  TAO_LAI      1 = ghi đè cả tệp có sẵn chưa có trong sổ (thay giọng AI cũ). Xong lần thay thì xoá dòng này.
  BO_CACH      cột cach không đọc bằng VieNeu, ví dụ "en" (câu tiếng Anh; VieNeu chỉ đọc tiếng Việt)
  THU_MUC      thư mục tệp cho dạng cột "ma giong chu bai" (ví dụ am-ai)
  CHI_NHOM     chỉ làm những nhóm này (cột nhom/bai), ví dụ "bai-01,bai-02"
  PHUT         thời gian chạy tối đa, phút (mặc định 320)
  LUU_PHUT     cứ bao nhiêu phút thì lưu (commit) một lần (mặc định 12)
  TEN_GOC      tên góc học, ghi trong lời nhắn lưu
  KHONG_LUU    1 = không commit (chạy thử trên máy)
"""
import csv, datetime, hashlib, json, os, pathlib, re, shutil, subprocess, sys, tempfile, time, unicodedata

ROOT = pathlib.Path(os.environ.get('GOC_KHO') or pathlib.Path(__file__).resolve().parent.parent)
OUT = ROOT / 'giong-ai'
TSV = OUT / 'can-doc.tsv'
GIONG_TSV = OUT / 'giong.tsv'
SO = OUT / 'vieneu.tsv'
KT = OUT / 'vieneu-kiem-tra.tsv'
TT = OUT / 'trang-thai.md'

# Phiên bản cố định (CVCEC 13-12-2026): gói vieneu==3.8.7 (cài ở workflow) và bản mô hình dưới đây.
VIENEU_PHIEN_BAN = '3.8.7'
GHIM_MO_HINH = {
    'pnnbao-ump/VieNeu-TTS-v3-Turbo': 'b5daee790bf7f94da74232259b4d8388dd2b80a7',
    'OpenMOSS-Team/MOSS-Audio-Tokenizer-Nano': '6aa02b01e445cc585582cf0ba480bc3ea6c8dd68',
    'OpenMOSS-Team/MOSS-Audio-Tokenizer-Nano-ONNX': os.environ.get('GHIM_CODEC_ONNX') or 'ceff0d0749bfb3fa2d61149794ec6feef0d1e1ae',
}
GIONG = {'hai-dang': 'Hải Đăng', 'ngoc-huyen': 'Ngọc Huyền'}

TAO_LAI = (os.environ.get('TAO_LAI') or '').strip() in ('1', 'co', 'true', 'yes')
BO_CACH = {x.strip() for x in (os.environ.get('BO_CACH') or '').split(',') if x.strip()}
THU_MUC = (os.environ.get('THU_MUC') or '').strip().strip('/')
CHI = {x.strip() for x in (os.environ.get('CHI_NHOM') or '').split(',') if x.strip()}
HAN = time.time() + 60 * float(os.environ.get('PHUT') or 320)
LUU_GIAY = 60 * float(os.environ.get('LUU_PHUT') or 12)
TEN = (os.environ.get('TEN_GOC') or 'góc học').strip()
KHONG_LUU = (os.environ.get('KHONG_LUU') or '').strip() == '1'

NK = []


def ghi(*a):
    l = ' '.join(str(x) for x in a)
    print(l, flush=True)
    NK.append(l)


def nfc(s):
    return unicodedata.normalize('NFC', s or '')


# ---------- chuẩn bị chữ cho máy đọc ----------
TEN_CHU_CAI = {  # như TV.giong.tenChuCai của bộ mẫu (mau-chung v1/cvcec-chung.js)
    'ă': 'á', 'â': 'ớ', 'b': 'bờ', 'c': 'cờ', 'd': 'dờ', 'đ': 'đờ', 'g': 'gờ', 'h': 'hờ', 'k': 'ca', 'l': 'lờ',
    'm': 'mờ', 'n': 'nờ', 'p': 'pờ', 'q': 'quờ', 'r': 'rờ', 's': 'sờ', 't': 'tờ', 'v': 'vờ', 'x': 'xờ', 'y': 'i dài',
    'ch': 'chờ', 'gh': 'gờ', 'gi': 'di', 'kh': 'khờ', 'ng': 'ngờ', 'ngh': 'ngờ', 'nh': 'nhờ', 'ph': 'phờ',
    'qu': 'quờ', 'th': 'thờ', 'tr': 'trờ'}
NGUYEN_AM = 'aăâeêioôơuưy'
SAC = {'a': 'á', 'ă': 'ắ', 'â': 'ấ', 'e': 'é', 'ê': 'ế', 'i': 'í', 'o': 'ó', 'ô': 'ố', 'ơ': 'ớ', 'u': 'ú', 'ư': 'ứ', 'y': 'ý'}
CO_DAU_THANH = re.compile('[̣̀́̃̉]')


def them_sac(van):
    """Vần tắc không dấu (ap, ach, oac, iêt…) không đọc được ở thanh ngang: đọc theo thanh sắc (áp, ách…) như cô giáo đọc."""
    m = re.fullmatch(r'([^aăâeêioôơuưy]*)([aăâeêioôơuưy]+)(p|t|c|ch)', van)
    if not m or CO_DAU_THANH.search(unicodedata.normalize('NFD', van)):
        return van
    dau, nguyen, cuoi = m.groups()
    vt = next((i for i, ch in enumerate(nguyen) if ch in 'ăâêôơư'), None)
    if 'ươ' in nguyen:
        vt = nguyen.index('ươ') + 1
    if vt is None:
        vt = len(nguyen) - 1
    return dau + nguyen[:vt] + SAC[nguyen[vt]] + nguyen[vt + 1:] + cuoi


def chu_cho_may(chu, cach=''):
    t = nfc(chu).replace('\\n', '\n')
    t = re.sub(r'^\s*[a-eđ]\)\s*', '', t)                 # nhãn a) b) c) đầu câu
    t = re.sub(r'[*_#`|<>\[\]{}]', ' ', t)                 # dấu định dạng; [..] là thẻ cảm xúc của VieNeu: bỏ
    t = re.sub(r'([^.,!?;:…\s])[ \t]*\n', r'\1, ', t)       # xuống dòng → dấu phẩy
    t = re.sub(r'\s*\n\s*', ' ', t)
    t = re.sub(r'(?<=[^\d\s])\s*/\s*(?=[^\d\s])', ', ', t)  # "một bạn / các bạn": máy đọc "/" là "trên" → ngắt hơi
    if cach == 'van':
        # đánh vần: "bờ – a – ba" → "bờ, a, ba"; chữ cái đứng riêng đọc theo âm; vần tắc thêm thanh sắc
        phan = [p.strip() for p in re.split(r'\s*[–—-]\s*|\s*,\s*|\s+/\s+', t) if p.strip()]
        ra = []
        for p in phan:
            k = p.lower().strip('.!?')
            if k in TEN_CHU_CAI:
                ra.append(TEN_CHU_CAI[k])
            elif ' ' not in k:
                ra.append(them_sac(k))
            else:
                ra.append(p)
        t = ', '.join(ra)
    t = re.sub(r'\s+', ' ', t).strip()
    return t


def so_tieng(t):
    return len(re.findall(r'\w+', t))


def ma_chu(t, giong):
    return hashlib.sha1((giong + '|' + t).encode('utf-8')).hexdigest()[:12]


# ---------- đọc danh sách ----------
def doc_ds():
    dong = TSV.read_text(encoding='utf-8').splitlines()
    dau = dong[0].split('\t')
    rows = []
    if dau[:2] == ['ma', 'giong']:
        if not THU_MUC:
            sys.exit('can-doc.tsv dạng "ma giong chu bai" cần THU_MUC (đặt trong giong-ai/chay.txt).')
        for l in dong[1:]:
            f = (l.split('\t') + [''] * 4)[:4]
            if f[0] and f[2]:
                rows.append({'tep': f'{THU_MUC}/{f[0]}.mp3', 'chu': f[2], 'nhom': f[3], 'cach': ''})
    else:
        for l in dong[1:]:
            f = (l.split('\t') + [''] * 4)[:4]
            if f[0] and f[1]:
                rows.append({'tep': f[0], 'chu': f[1], 'nhom': f[2], 'cach': f[3].strip()})
    gap, kq = set(), []
    for r in rows:                      # một tệp chỉ tạo một lần
        if r['tep'] not in gap:
            gap.add(r['tep']); kq.append(r)
    return kq


def doc_bang(p, n):
    d = {}
    if p.exists():
        for l in p.read_text(encoding='utf-8').splitlines()[1:]:
            f = l.split('\t')
            if f and f[0]:
                d[f[0]] = (f + [''] * n)[1:n + 1]
    return d


def ghi_bang(p, dau, d):
    p.write_text(dau + '\n' + ''.join('\t'.join([k] + [str(x) for x in v]) + '\n' for k, v in sorted(d.items())),
                 encoding='utf-8')


# ---------- âm thanh ----------
def tim_ffmpeg():
    if shutil.which('ffmpeg'):
        return 'ffmpeg'
    import imageio_ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()


FF = None


def ff(*a, bat=False):
    p = subprocess.run([FF, '-hide_banner', '-nostats', '-y', *a], capture_output=True, text=True)
    if p.returncode:
        raise RuntimeError(p.stderr[-400:])
    return p.stderr


def xuat_mp3(wav, out):
    ff('-loglevel', 'error', '-i', str(wav), '-af',
       'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,areverse,'
       'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.15,areverse,'
       'afade=t=in:d=0.02,loudnorm=I=-18:TP=-1.5:LRA=11',
       '-ar', '24000', '-ac', '1', '-codec:a', 'libmp3lame', '-b:a', '64k', str(out))


def do_tep(mp3):
    """(giây, dB trung bình, dB lớn nhất) của tệp mp3."""
    e = ff('-i', str(mp3), '-af', 'volumedetect', '-f', 'null', '-')
    d = re.search(r'Duration: (\d+):(\d+):([\d.]+)', e)
    giay = int(d.group(1)) * 3600 + int(d.group(2)) * 60 + float(d.group(3)) if d else 0.0
    tb = re.search(r'mean_volume: (-?[\d.]+) dB', e)
    ln = re.search(r'max_volume: (-?[\d.]+) dB', e)
    return giay, float(tb.group(1)) if tb else -99.0, float(ln.group(1)) if ln else -99.0


def danh_gia(giay, tb, ln, n):
    """Trả về lý do cần nghe kỹ ('' nếu ổn)."""
    if ln < -20 or tb < -40:
        return 'nhỏ tiếng/câm'
    if giay < 0.18 + 0.10 * n:
        return 'ngắn so với số tiếng'
    if giay > 1.6 + 0.75 * n:
        return 'dài so với số tiếng'
    return ''


# ---------- mô hình ----------
def ghim_phien_ban():
    """Gọi hf_hub_download của gói vieneu với đúng bản mô hình đã ghim."""
    import huggingface_hub
    goc = huggingface_hub.hf_hub_download

    def co_ghim(repo_id, filename, *a, **kw):
        rev = GHIM_MO_HINH.get(repo_id)
        if rev and not kw.get('revision'):
            kw['revision'] = rev
        return goc(repo_id, filename, *a, **kw)
    huggingface_hub.hf_hub_download = co_ghim
    try:
        import huggingface_hub.file_download as fd
        fd.hf_hub_download = co_ghim
    except Exception:
        pass


def nap_mo_hinh():
    ghim_phien_ban()
    from importlib.metadata import version
    v = version('vieneu')
    if v != VIENEU_PHIEN_BAN:
        sys.exit(f'Cần vieneu=={VIENEU_PHIEN_BAN}, đang có {v}.')
    from vieneu import Vieneu
    t = time.time()
    tts = Vieneu()
    ghi(f'Nạp VieNeu {v}: {time.time() - t:.1f} giây; backend={getattr(tts, "backend", "?")}')
    try:
        from huggingface_hub import HfApi
        api = HfApi()
        for repo in GHIM_MO_HINH:
            try:
                ghi(f'  {repo}: bản đang có trên Hugging Face {api.model_info(repo).sha} · ghim {GHIM_MO_HINH[repo] or "(chưa ghim)"}')
            except Exception as e:
                ghi(f'  {repo}: {e}')
    except Exception:
        pass
    return tts


# ---------- lưu ----------
def luu(tom_tat, cuoi=False):
    TT.write_text(tom_tat, encoding='utf-8')
    (OUT / 'nhat-ky.txt').write_text('\n'.join(NK[-800:]) + '\n', encoding='utf-8')
    for hook in ('tools/gan_giong.py', 'tools/gan_am.py'):
        if (ROOT / hook).exists():
            subprocess.run([sys.executable, hook], cwd=ROOT, check=True)
    if KHONG_LUU:
        return
    subprocess.run(['git', 'add', '-A'], cwd=ROOT, check=True)
    if subprocess.run(['git', 'diff', '--cached', '--quiet'], cwd=ROOT).returncode == 0:
        return
    msg = f'Giọng VieNeu-TTS: {"xong lượt tạo" if cuoi else "thêm/thay tệp"} cho {TEN} (Hải Đăng cho Trâu Con, Ngọc Huyền cho bài)'
    subprocess.run(['git', 'commit', '-q', '-m', msg], cwd=ROOT, check=True)
    nhanh = os.environ.get('GITHUB_REF_NAME') or subprocess.run(['git', 'branch', '--show-current'], cwd=ROOT,
                                                               capture_output=True, text=True).stdout.strip()
    for i in range(6):
        if subprocess.run(['git', 'pull', '-q', '--rebase', 'origin', nhanh], cwd=ROOT).returncode == 0 and \
           subprocess.run(['git', 'push', '-q', 'origin', f'HEAD:{nhanh}'], cwd=ROOT).returncode == 0:
            return
        time.sleep(5 + 3 * i)
    raise RuntimeError('không đẩy lên được')


def main():
    global FF
    FF = tim_ffmpeg()
    rows = doc_ds()
    gt = doc_bang(GIONG_TSV, 2)
    bo = set((OUT / 'bo.txt').read_text(encoding='utf-8').split()) if (OUT / 'bo.txt').exists() else set()
    # GIU: thêm danh sách tệp phải giữ (bản thu người thật…), cột đầu mỗi dòng, cách nhau bằng dấu phẩy
    for ten in (x.strip() for x in (os.environ.get('GIU') or '').split(',') if x.strip()):
        pg = ROOT / ten
        if pg.exists():
            for dong in pg.read_text(encoding='utf-8').splitlines():
                c = dong.split('\t')[0].strip()
                if c and not c.startswith('#') and c != 'tep':
                    bo.add(c if '/' in c or not THU_MUC else f'{THU_MUC}/{c}')
    so = doc_bang(SO, 5)
    kt = doc_bang(KT, 4)

    for r in rows:
        r['giong'] = (gt.get(r['tep']) or ['ngoc-huyen'])[0] or 'ngoc-huyen'
        if r['giong'] not in GIONG:
            r['giong'] = 'ngoc-huyen'
        r['doc'] = chu_cho_may(r['chu'], r['cach'])
        r['ma'] = ma_chu(r['doc'], r['giong'])

    def can_tao(r):
        if r['tep'] in bo or r['cach'] in BO_CACH or not r['doc']:
            return False
        p = ROOT / r['tep']
        if not p.exists():
            return True
        s = so.get(r['tep'])
        if s:
            return s[1] != r['ma']
        return TAO_LAI

    viec = [r for r in rows if can_tao(r) and (not CHI or r['nhom'] in CHI)]
    giu = [r for r in rows if r['tep'] not in so and (ROOT / r['tep']).exists() and not can_tao(r) and r['tep'] not in bo]
    tong = len(rows)
    ghi(f'{TEN}: {tong} câu · cần tạo {len(viec)} · bỏ qua (bo.txt) {sum(1 for r in rows if r["tep"] in bo)} · '
        f'bỏ cách đọc {sorted(BO_CACH)} {sum(1 for r in rows if r["cach"] in BO_CACH)} · tệp có sẵn chưa ghi sổ giữ nguyên {len(giu)}')

    moi, ghi_chu = 0, ''
    dem = {'hai-dang': 0, 'ngoc-huyen': 0}

    def tom_tat():
        co_so = [r for r in rows if r['tep'] in so and (ROOT / r['tep']).exists() and so[r['tep']][1] == r['ma']]
        hd = sum(1 for r in co_so if r['giong'] == 'hai-dang')
        can = sum(1 for k in kt if k in so)
        return (f"# Giọng đọc – trạng thái ({TEN})\n\n"
                f"- Giọng: VieNeu-TTS v3 Turbo (gói vieneu {VIENEU_PHIEN_BAN}, CPU/ONNX) · CVCEC duyệt 13-12-2026 · "
                f"Hải Đăng cho lời Trâu Con, Ngọc Huyền cho bài; tạm dùng tới khi có giọng người thu\n"
                f"- Lần chạy gần nhất: {datetime.datetime.utcnow():%Y-%m-%d %H:%M} UTC\n"
                f"- Đã có tiếng VieNeu: **{len(co_so)} / {tong}** câu (Hải Đăng {hd}, Ngọc Huyền {len(co_so) - hd}); lần này thêm/thay {moi}\n"
                f"- Câu không đọc bằng VieNeu: bo.txt {sum(1 for r in rows if r['tep'] in bo)}"
                + (f", cách đọc {', '.join(sorted(BO_CACH))} {sum(1 for r in rows if r['cach'] in BO_CACH)}" if BO_CACH else '') + "\n"
                f"- Tệp có sẵn chưa ghi sổ (giữ nguyên, không ghi đè): {len(giu)}\n"
                f"- Tệp cần nghe kỹ (vieneu-kiem-tra.tsv): {can}\n"
                + (f"- Ghi chú: {ghi_chu}\n" if ghi_chu else ''))

    if not viec:
        ghi('Không còn câu nào cần tạo.')
        luu(tom_tat(), cuoi=True)
        return

    tts = nap_mo_hinh()
    import numpy as np
    tmp = pathlib.Path(tempfile.mkdtemp())
    lan_luu = time.time()
    loi_lien = 0
    try:
        for i, r in enumerate(viec):
            if time.time() > HAN:
                ghi_chu = 'Dừng vì hết thời gian của lần chạy này – lần sau làm tiếp.'
                break
            n = max(1, so_tieng(r['doc']))
            tot = None
            try:
                for lan in range(3):
                    am = tts.infer(r['doc'], voice=GIONG[r['giong']])
                    am = np.asarray(am, dtype=np.float32).reshape(-1)
                    wav = tmp / 'a.wav'
                    tts.save(am, str(wav))
                    out = tmp / 'a.mp3'
                    xuat_mp3(wav, out)
                    giay, tb, ln = do_tep(out)
                    ly_do = danh_gia(giay, tb, ln, n)
                    if tot is None or (tot[4] and not ly_do):
                        shutil.copy(out, tmp / 'tot.mp3')
                        tot = (giay, tb, ln, lan, ly_do)
                    if not ly_do:
                        break
            except Exception as e:
                loi_lien += 1
                ghi(f"{i + 1}/{len(viec)} LỖI {type(e).__name__}: {str(e)[:160]} | {r['doc'][:90]}")
                kt[r['tep']] = [r['giong'], 'lỗi khi tạo: ' + str(e)[:80].replace('\t', ' ').replace('\n', ' '), '', r['doc'].replace('\t', ' ')]
                if loi_lien >= 20:
                    raise RuntimeError('20 câu lỗi liên tiếp – dừng')
                continue
            loi_lien = 0
            giay, tb, ln, lan, ly_do = tot
            dich = ROOT / r['tep']
            dich.parent.mkdir(parents=True, exist_ok=True)
            shutil.move(str(tmp / 'tot.mp3'), str(dich))
            so[r['tep']] = [r['giong'], r['ma'], f'{giay:.2f}', f'{tb:.1f}', str(n)]
            if ly_do:
                kt[r['tep']] = [r['giong'], ly_do, f'{giay:.2f}s/{n} tiếng', r['doc'].replace('\t', ' ')]
            else:
                kt.pop(r['tep'], None)
            moi += 1
            dem[r['giong']] += 1
            ghi(f"{i + 1}/{len(viec)} {GIONG[r['giong']]} {giay:.2f}s {tb:.0f}dB{' ⚠ ' + ly_do if ly_do else ''}{' (lần ' + str(lan + 1) + ')' if lan else ''} | {r['doc'][:90]}")
            if time.time() - lan_luu > LUU_GIAY:
                ghi_bang(SO, 'tep\tgiong\tma_chu\tgiay\tdb_tb\tso_tieng', so)
                ghi_bang(KT, 'tep\tgiong\tly_do\tdo_dai\tchu', kt)
                luu(tom_tat())
                lan_luu = time.time()
    except Exception as e:
        import traceback
        traceback.print_exc()
        ghi_chu = 'Lỗi khi chạy: ' + repr(e)[:400].replace('\n', ' ')
    finally:
        ghi_bang(SO, 'tep\tgiong\tma_chu\tgiay\tdb_tb\tso_tieng', so)
        ghi_bang(KT, 'tep\tgiong\tly_do\tdo_dai\tchu', kt)
        if not ghi_chu and not [r for r in rows if can_tao(r)]:
            ghi_chu = 'Đã tạo xong mọi câu.'
        ghi(f'Lần này: Hải Đăng {dem["hai-dang"]}, Ngọc Huyền {dem["ngoc-huyen"]}.')
        luu(tom_tat(), cuoi=True)
        print(tom_tat())
        if ghi_chu.startswith('Lỗi'):
            sys.exit(1)


if __name__ == '__main__':
    main()
