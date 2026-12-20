"""Build the main-chapter-only download from the same checked notebook collection."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED, ZipInfo
import json, re, sys

base = Path(__file__).resolve().parents[1] / 'public' / 'foundation'
source = base / 'modeling-notebooks.zip'
dest = base / 'foundation-notebooks.zip'
if not __debug__:
    raise RuntimeError('Keep verification enabled')

with ZipFile(source) as archive:
    entries = {
        n: archive.read(n) for n in archive.namelist()
        if n.endswith('.ipynb') and not re.search(r'/G5-[A-Z]', n)
    }
    guide = archive.read('00-START.md').decode()
    guide = '\n'.join(line for line in guide.splitlines() if not re.search(r'/G5-[A-Z]', line)) + '\n'
    assert set(re.findall(r'\]\(([^)\n]+)\)', guide)) == set(entries)
    assert len(entries) == 253
    for name, raw in entries.items():
        unit, fname = name.split('/')
        path = base / (unit if fname.startswith('guided-') else 'practice') / fname
        assert raw == path.read_bytes()
        assert all(not c.get('outputs') and c.get('execution_count') is None for c in json.loads(raw)['cells'])
    entries['00-START.md'] = guide.encode()
if sys.argv[1:] == ['--write']:
    with ZipFile(dest, 'w') as out:
        for key, data in sorted(entries.items()):
            out.writestr(ZipInfo(key), data, compress_type=ZIP_DEFLATED)
elif sys.argv[1:]:
    raise SystemExit('Use --write to rebuild, or no arguments to verify')
with ZipFile(dest) as out:
    assert sorted(out.namelist()) == sorted(entries)
    assert all(out.read(key) == data for key, data in entries.items())
print(len(entries)-1, 'main-chapter notebooks including the starter')
