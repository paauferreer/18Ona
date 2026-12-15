from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
import json,re,datetime,webbrowser,urllib.parse
root=Path(__file__).resolve().parent
private=root/'privado'
photos=private/'fotos'
def photo(m):
    return next((p for p in sorted((photos/m).glob('*')) if p.suffix.lower() in ['.jpg','.jpeg','.png','.webp','.gif'] and p.is_file()),None)
def now(): return max('2026-12',datetime.date.today().strftime('%Y-%m'))
gallery=json.loads((private/'dump.json').read_text(encoding='utf8'))
class Web(BaseHTTPRequestHandler):
    def reply(self,data,mime='text/plain',code=200):
        self.send_response(code)
        self.send_header('Content-Type',mime)
        self.send_header('Cache-Control','no-store')
        self.send_header('X-Content-Type-Options','nosniff')
        self.send_header('Content-Length',str(len(data)))
        self.end_headers()
        self.wfile.write(data)
    def do_GET(self):
        if self.headers.get('Host')!=host:return self.reply(b'',code=403)
        path=urllib.parse.urlsplit(self.path).path
        if path in ['/','/album']:return self.reply((root/'dist/index.html').read_bytes(),'text/html; charset=utf-8')
        if re.fullmatch(r'/assets/[a-zA-Z0-9._-]+',path):
            import mimetypes
            f=root/'dist'/path[1:]
            if f.is_file():return self.reply(f.read_bytes(),{'.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.woff':'font/woff'}.get(f.suffix,'application/octet-stream'))
        match=re.fullmatch(r'/gallery/(thumb|pic|clip)/(\d+)',path)
        if path=='/recap.mp4':
            kind,name='clip','privado/recap.mp4'
        elif match:
            kind,index=match.groups()
            if int(index)>=len(gallery):return self.reply(b'',code=404)
            name=gallery[int(index)].get(kind)
        if match or path=='/recap.mp4':
            if not name:return self.reply(b'',code=404)
            f=(root/name).resolve()
            if not f.is_relative_to(private) or not f.is_file():return self.reply(b'',code=404)
            if kind!='clip':return self.reply(f.read_bytes(),'image/png' if f.suffix.lower()=='.png' else 'image/jpeg')
            size=f.stat().st_size
            part=re.fullmatch(r'bytes=(\d+)-(\d*)',self.headers.get('Range',''))
            a,b=(int(part[1]),min(int(part[2] or size),size-1)) if part else (0,size-1)
            if a>b:return self.reply(b'',code=416)
            self.send_response(206 if part else 200)
            self.send_header('Content-Type','video/mp4' if path=='/recap.mp4' else 'video/quicktime')
            self.send_header('Accept-Ranges','bytes')
            if part:self.send_header('Content-Range',f'bytes {a}-{b}/{size}')
            self.send_header('Content-Length',str(b-a+1))
            self.send_header('Cache-Control','no-store')
            self.end_headers()
            with f.open('rb') as video:
                video.seek(a)
                while a<=b:
                    chunk=video.read(min(65536,b-a+1))
                    if not chunk:break
                    try:self.wfile.write(chunk)
                    except (ConnectionError,OSError):break
                    a+=len(chunk)
            return
        if path=='/data':
            data=dict(dump=[bool(r.get('clip')) for r in gallery],letter=(private/'dedicatoria.txt').read_text(encoding='utf-8-sig').strip(),end=now(),months=[d.name for d in photos.iterdir() if re.fullmatch(r'\d{4}-\d\d',d.name) and photo(d.name)])
            return self.reply(json.dumps(data).encode(),'application/json')
        if re.fullmatch(r'/\d{4}-\d\d',path):
            p=photo(path[1:])
            if p:return self.reply(p.read_bytes(),'image/'+p.suffix[1:].lower().replace('jpg','jpeg'))
        self.reply(b'',code=404)
    def do_POST(self):
        if self.headers.get('Origin')!='http://'+host or self.headers.get('Host')!=host:return self.reply(b'',code=403)
        m=self.path[1:]
        if not re.fullmatch(r'\d{4}-(0[1-9]|1[012])',m) or not '2026-12'<=m<=now():return self.reply(b'',code=400)
        n=int(self.headers.get('Content-Length','0'))
        if not 0<n<=25000000:return self.reply(b'',code=413)
        b=self.rfile.read(n)
        if not b.startswith(b'\xff\xd8\xff') or not b.endswith(b'\xff\xd9'):return self.reply(b'',code=400)
        (photos/m).mkdir(exist_ok=True)
        if photo(m):return self.reply(b'',code=409)
        try:
            with (photos/m/'record.jpg').open('xb') as f:f.write(b)
        except FileExistsError:return self.reply(b'',code=409)
        self.reply(b'ok')
if __name__=='__main__':
    try:
        server=ThreadingHTTPServer(('127.0.0.1',18123),Web)
    except OSError:
        server=ThreadingHTTPServer(('127.0.0.1',0),Web)
    host='127.0.0.1:'+str(server.server_port)
    print('http://'+host)
    webbrowser.open('http://'+host)
    server.serve_forever()

