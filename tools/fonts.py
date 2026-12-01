# Облегчённые шрифты: только нужные буквы, одна острота засечек, узкий диапазон толщин.
# Запуск: pip install fonttools brotli; python tools/fonts.py
from io import BytesIO
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = Path(__file__).resolve().parent.parent
NM = ROOT / 'node_modules/@fontsource-variable'
OUT = ROOT / 'src/fonts'
OUT.mkdir(exist_ok=True)

LATIN = ''.join(chr(c) for c in range(0x20, 0x7F)) + ' «»©·×−–—‘’“”„…№₸£€→←↗°ç'
CYR = ''.join(chr(c) for c in range(0x410, 0x450)) + 'Ёё№'
KAZ = 'ӘәҒғҚқҢңӨөҰұҮүҺһІі₸'
JOBS = [
    ('geologica/files/geologica-{}-shrp-normal.woff2', 'geologica', {'wght': (500, 800), 'SHRP': 100}),
    ('golos-text/files/golos-text-{}-wght-normal.woff2', 'golos', {'wght': (400, 600)}),
]
for tpl, name, axes in JOBS:
    for part, chars in (('latin', LATIN), ('cyrillic', CYR), ('cyrillic-ext', KAZ)):
        f = TTFont(NM / tpl.format(part))
        o = subset.Options()
        o.layout_features = ['kern', 'liga', 'calt', 'ccmp', 'locl', 'mark', 'mkmk', 'tnum']
        o.hinting = False
        s = subset.Subsetter(o)
        s.populate(text=chars)
        s.subset(f)
        f.flavor = None
        buf = BytesIO()
        f.save(buf)
        f = TTFont(BytesIO(buf.getvalue()))
        have = {a.axisTag for a in f['fvar'].axes}
        f = instancer.instantiateVariableFont(f, {k: v for k, v in axes.items() if k in have})
        f.flavor = 'woff2'
        p = OUT / f'{name}-{part}.woff2'
        f.save(p)
        print(p.name, p.stat().st_size)
