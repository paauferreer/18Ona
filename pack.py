from pathlib import Path
import json
folder=Path('dist/assets')
def split(src,name):
 with src.open('rb') as f:
  count=0
  while chunk:=f.read(524288):
   (folder/f'{name}-{count}.bin').write_bytes(chunk)
   count+=1
 return count
(folder/'reel.json').write_text(json.dumps({'count':split(Path('privado/recap.mp4'),'reel')}))
for clip in Path('privado/fotos').glob('20??-??/moment.mp4'):
 split(clip,clip.parent.name)
