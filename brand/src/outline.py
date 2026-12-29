"""Draws src/lib/logo.json: the word from the Unbounded font (OFL) and the 4U made of one bent line.

Run from the project root, needs: pip install fonttools brotli skia-pathops
"""
import json
import pathops
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.svgLib.path import parse_path
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

# In a 100 x 100 box. The line leaves the circle at the top, that is why it continues above 0.
LINE = 'M42.5 58.5H19C15 58.5 13.3 54.8 16 51.5L35 26.5C37.7 22.8 42.5 24.5 42.5 29.5V58.5C42.5 69.5 49.5 77 59.5 77S76.5 69.5 76.5 58.5V-80'
CIRCLE = 'M50 0A50 50 0 0 1 50 100A50 50 0 0 1 50 0Z'
WIDTH, WIDTH_TINY = 12.5, 13

number = lambda v: ('%.2f' % v).rstrip('0').rstrip('.')
def svg(path, s=1, x=0, y=0):
    pen = SVGPathPen(None, ntos=number)
    path.draw(TransformPen(pen, (s, 0, 0, s, x, y)))
    return pen.getCommands()
def path(d):
    p = pathops.Path()
    parse_path(d, p.getPen())
    return p
def line(width):
    p = path(LINE)
    p.stroke(width, pathops.LineCap.BUTT_CAP, pathops.LineJoin.ROUND_JOIN, 4)
    p.simplify(fix_winding=True)
    return p
def disc(width):
    """The circle with the line cut out of it."""
    return pathops.op(path(CIRCLE), line(width), pathops.PathOp.DIFFERENCE, fix_winding=True)

font = instantiateVariableFont(TTFont('node_modules/@fontsource-variable/unbounded/files/unbounded-latin-wght-normal.woff2'), {'wght': 600})
glyphs, cmap = font.getGlyphSet(), font.getBestCmap()
upm = font['head'].unitsPerEm
S = 100 / font['OS/2'].sCapHeight  # capital letters are 100 high
D = 180                            # circle next to them
base = D / 2 + 50
x, letters = 0, []
for i, ch in enumerate('Retro'):
    g = cmap[ord(ch)]
    b = BoundsPen(glyphs)
    glyphs[g].draw(b)
    if i == 0:
        x = -b.bounds[0] * S
    pen = SVGPathPen(glyphs, ntos=number)
    glyphs[g].draw(TransformPen(pen, (S, 0, 0, -S, x, base)))
    letters.append(pen.getCommands())
    end = x + b.bounds[2] * S
    x += (glyphs[g].width - .05 * upm) * S
left = end + 11
json.dump({
    'width': round(left + D, 2), 'height': D,
    'wordmark': ' '.join(letters) + svg(disc(WIDTH), D / 100, left, 0),
    'symbol': svg(disc(WIDTH)), 'tiny': svg(disc(WIDTH_TINY)),
    'line': svg(line(WIDTH)), 'lineTiny': svg(line(WIDTH_TINY)),
}, open('src/lib/logo.json', 'w'), indent=1)
