"""Draws src/lib/logo.json from the Unbounded font (OFL). Run from the project root, needs: pip install fonttools brotli"""
import json
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
F='node_modules/@fontsource-variable/unbounded/files/unbounded-latin-wght-normal.woff2'
def font(w): return instantiateVariableFont(TTFont(F),{'wght':w})
f=font(600);gs=f.getGlyphSet();cm=f.getBestCmap();upm=f['head'].unitsPerEm
cap=f['OS/2'].sCapHeight;print('upm',upm,'cap',cap)
S=100/cap                      # cap height = 100
def bounds(gs,g):
    b=BoundsPen(gs);gs[g].draw(b);return b.bounds
def draw(gs,g,s,x,y,k=1):
    p=SVGPathPen(gs,ntos=lambda v:('%.2f'%v).rstrip('0').rstrip('.'));gs[g].draw(TransformPen(p,(s*k,0,0,-s,x,y)));return p.getCommands()

f7=font(820);g7=f7.getGlyphSet();G=[cm[ord('4')],cm[ord('U')]];B=[bounds(g7,g) for g in G]
K=.83 # heavier weight, narrowed: taller letters fit the circle and keep the stroke of the wordmark
def mark(h,cx,cy,space=.07):
    """White 4U, centred as one shape. h = cap height."""
    s=h/(B[0][3]-B[0][1]);w=[(b[2]-b[0])*s*K for b in B];x=cx-(w[0]+w[1]+space*h)/2
    return draw(g7,G[0],s,x-B[0][0]*s*K,cy+h/2+B[0][1]*s,K)+draw(g7,G[1],s,x+w[0]+space*h-B[1][0]*s*K,cy+h/2,K),round(w[0]+w[1]+space*h,1)
D=172;R=D/2;cy=R;base=cy+50;track=-.05*upm
x=0;letters=[]
for i,ch in enumerate('Retro'):
    g=cm[ord(ch)];b=bounds(gs,g)
    if i==0: x=-b[0]*S
    letters.append(draw(gs,g,S,x,base));end=x+b[2]*S
    x+=(gs[g].width+track)*S
cx=end+10+R
four,w=mark(69,cx,cy);sym,w2=mark(40,50,50);tiny,w3=mark(43.5,50,50,.1)
print(w/D,w2,w3)
json.dump(dict(width=round(cx+R,2),height=D,letters=' '.join(letters),cx=round(cx,2),cy=cy,r=R,four=four,symbol=sym,tiny=tiny),open('src/lib/logo.json','w'),indent=1)
