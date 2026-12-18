"""Create an installable XPI from extension/ with no build dependencies."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED, ZipInfo
import json
root=Path(__file__).resolve().parent
ext=root/'extension'
version=json.loads((ext/'manifest.json').read_text())['version']
output=root/'dist'/f'thunderbird-ux-v{version}.xpi'
output.parent.mkdir(exist_ok=True)
with ZipFile(output,'w',compression=ZIP_DEFLATED) as z:
    for p in sorted(ext.rglob('*')):
        if p.is_file():
            info=ZipInfo(p.relative_to(ext).as_posix(),date_time=(2026,12,18,0,0,0))
            info.compress_type=ZIP_DEFLATED
            z.writestr(info,p.read_bytes())
with ZipFile(output) as z:
    assert z.testzip() is None and 'manifest.json' in z.namelist()
print(output)
