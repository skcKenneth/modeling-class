"""Build the student-only download from the public files served by Pages."""
from pathlib import Path
import hashlib
import json
from zipfile import ZipFile, ZIP_DEFLATED

root = Path('dist/handouts')
books = json.loads(Path('src/data/handouts.json').read_text(encoding='utf8'))
files = {'index.html': Path('scripts/handouts-offline.html')}
for b in books:
    name = f"{b['group']}/{b['id']}.pdf"
    path = root / name
    if name in files or hashlib.sha256(path.read_bytes()).hexdigest() != b['sha256']:
        raise ValueError(name)
    files[name] = path
    for key, page, title in b['lessons']:
        if not 1 <= page <= b['pages']:
            raise ValueError(key)
assert len(books) == 143 and sum(b['pages'] for b in books) == 1984
for folder in ('Data', 'Practice'):
    for path in (root/folder).rglob('*'):
        if path.is_file():
            files[path.relative_to(root).as_posix()] = path
names = set(files)
source = Path('public/handouts')
assert names == {p.relative_to(source).as_posix() for p in source.rglob('*') if p.is_file()} | {'index.html'}
assert not any(any(word in n.lower() for word in ('teacher', 'slides', 'source.zip', 'questions.json', 'solution')) for n in names)
bank = files['Practice/student.html'].read_text(encoding='utf8')
assert bank.count('<article ') == 975 and bank.count('<section>') == 1638 and '<aside>' not in bank
with ZipFile(root/'Student.zip', 'w', compression=ZIP_DEFLATED, compresslevel=5) as package:
    for name in sorted(files):
        package.write(files[name],name)
print('Student handouts checked:', len(books), 'PDFs,', len(files), 'files')
