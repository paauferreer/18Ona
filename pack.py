from pathlib import Path
import json, re, shutil, sys

pages = len(sys.argv) > 1 and sys.argv[1] == 'pages'
out = Path('docs' if pages else 'dist')
if (out / 'app.html').is_file():
    (out / 'app.html').replace(out / 'index.html')
folder = out / 'assets'
folder.mkdir(parents=True, exist_ok=True)


def split(src, name):
    with src.open('rb') as f:
        count = 0
        while chunk := f.read(524288):
            (folder / f'{name}-{count}.bin').write_bytes(chunk)
            count += 1
    return count


(folder / 'reel.json').write_text(
    json.dumps({'count': split(Path('privado/recap.mp4'), 'reel')}),
    encoding='utf8',
)
for clip in Path('privado/fotos').glob('20??-??/moment.mp4'):
    split(clip, clip.parent.name)

if pages:
    (out / '.nojekyll').write_text('', encoding='utf8')
    (out / '404.html').write_text(
        '<!doctype html><html lang="ca-ES"><head><meta charset="UTF-8">'
        '<script>var p=location.pathname.split("/").filter(Boolean),r=p[0]?"/"+p[0]+"/":"/";'
        'location.replace(r+(location.pathname.endsWith("/album")?"#album":location.hash))</script>'
        '</head><body style="margin:0;background:#09162d"></body></html>',
        encoding='utf8',
    )
    shutil.copy2('privado/recap.mp4', out / 'recap.mp4')

    private = Path('privado')
    photos = private / 'fotos'
    exts = {'.jpg', '.jpeg', '.png', '.webp', '.gif'}

    def find_photo(m):
        return next(
            (p for p in sorted((photos / m).glob('*')) if p.suffix.lower() in exts and p.is_file()),
            None,
        )

    months_dir = out / 'months'
    months_dir.mkdir(exist_ok=True)
    months = []
    month_files = {}
    for d in sorted(photos.iterdir()):
        if re.fullmatch(r'\d{4}-\d\d', d.name):
            p = find_photo(d.name)
            if p:
                months.append(d.name)
                rel = f'months/{d.name}{p.suffix.lower()}'
                shutil.copy2(p, out / rel)
                month_files[d.name] = rel

    gallery_raw = json.loads((private / 'dump.json').read_text(encoding='utf8'))
    for sub in ('thumb', 'pic', 'clip'):
        (out / 'gallery' / sub).mkdir(parents=True, exist_ok=True)

    gallery_out = []
    for i, row in enumerate(gallery_raw):
        entry = {}
        for kind in ('thumb', 'pic', 'clip'):
            src_str = row.get(kind)
            if not src_str:
                continue
            src = Path(src_str.replace('\\', '/'))
            if src.is_file():
                rel = f'gallery/{kind}/{i}{src.suffix}'
                shutil.copy2(src, out / rel)
                entry[kind] = rel
        gallery_out.append(entry)

    data = {
        'dump': [bool(r.get('clip')) for r in gallery_raw],
        'letter': (private / 'dedicatoria.txt').read_text(encoding='utf-8-sig').strip(),
        'months': months,
        'monthFiles': month_files,
        'gallery': gallery_out,
    }
    (out / 'data.json').write_text(json.dumps(data, ensure_ascii=False), encoding='utf8')
