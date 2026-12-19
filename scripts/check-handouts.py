"""Check the editable handouts against current lessons and figure sources, without TeX Live."""
from pathlib import Path
import json
import runpy
from zipfile import ZipFile

templates = runpy.run_path(str(Path(__file__).with_name('teaching-packs.py')))


def check(lesson):
    uid = lesson['id']
    fields = templates['identity'](lesson)
    fields['SHARED'] = templates['template']('common', fields)
    expected = {uid + '.py': lesson['code'].strip() + '\n'}
    for kind, build in [('beamer', 'slides'), ('lecture-notes', 'notes')]:
        context = {**fields, 'BODY': templates[build](lesson)}
        expected[f'{kind}-{uid}.tex'] = templates['template'](kind, context)
    archive = templates['EXPORT'] / uid / f'latex-{uid}.zip'
    with ZipFile(archive) as package:
        if sorted(package.namelist()) != sorted([*expected, 'README.txt']):
            raise ValueError(f'{archive.name} contains unexpected or missing files')
        for key, content in expected.items():
            actual = package.read(key).decode('utf-8').replace('\r\n', '\n')
            if actual != content.replace('\r\n', '\n'):
                raise ValueError(f'{key} differs from current sources. Run python scripts/teaching-packs.py {uid}')


if __name__ == '__main__':
    units = [lesson for path in sorted((templates['SOURCE'] / 'foundation').glob('??.json'))
             for lesson in json.loads(path.read_bytes())]
    if not units:
        raise ValueError('No foundation lessons found')
    for lesson in units:
        check(lesson)
    print(f'Checked {len(units)} Python examples and {2*len(units)} editable XeLaTeX sources')
