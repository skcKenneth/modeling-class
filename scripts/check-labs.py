"""Re-run released student notebooks in clean temporary directories. Never save outputs."""
import asyncio
import hashlib
import json
import os
from pathlib import Path
import sys
import tempfile

import nbformat
from nbclient import NotebookClient

root = Path(__file__).resolve().parents[1]
labs = root / 'public' / 'foundation'

async def check(uid):
    path = labs / uid / ('guided-' + uid + '.ipynb')
    info = json.loads((path.parent / 'notebook.json').read_bytes())
    raw = path.read_bytes()
    assert hashlib.sha256(raw).hexdigest() == info['sha256'], uid
    doc = nbformat.reads(raw.decode('utf8'), as_version=4)
    nbformat.validate(doc)
    code = [c for c in doc.cells if c.cell_type == 'code']
    assert code and all(not c.outputs and c.execution_count is None for c in code), uid
    with tempfile.TemporaryDirectory(prefix='lab-') as tmp:
        client = NotebookClient(doc, timeout=100, kernel_name='python3', allow_errors=False,
                                resources={'metadata': {'path': tmp}}, record_timing=False)
        await client.async_execute()
    assert [c.execution_count for c in code] == list(range(1, len(code)+1)), uid
    assert not any(o.output_type == 'error' for c in code for o in c.outputs), uid
    images = [o for c in code for o in c.outputs if 'image/png' in o.get('data', {})]
    assert images, uid
    print(uid, len(code), 'code cells,', len(images), 'plots', flush=True)
    return len(code)

if __name__=='__main__':
    os.environ.setdefault('PYDEVD_DISABLE_FILE_VALIDATION','1')
    units = ['start'] + [l['id'] for p in sorted((root/'src/data/foundation').glob('??.json'))
                         for l in json.loads(p.read_bytes())]
    if sys.argv[1:]:
        assert set(sys.argv[1:]) <= set(units)
        units = sys.argv[1:]
    count = 0
    for uid in units:
        with asyncio.Runner(loop_factory=asyncio.SelectorEventLoop if os.name=='nt' else None) as loop:
            count += loop.run(check(uid))
    print(len(units), 'notebooks,', count, 'code cells verified')
