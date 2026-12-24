import os
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
H=os.path.dirname(os.path.abspath(__file__))+'/'
# ---- symbol, y up. Two blades meet: tall one = tower, short one = home
K=1.12; G=3.2; W=46
tall=dict(peak=150); short=dict(peak=104)
def blade(sign,peak):
    xi,xo=sign*G,sign*W; return [(xo,0),(xi,0),(xi,peak),(xo,peak-(W-G)*K)]
def y_at(peak,x): return peak-(abs(x)-G)*K
TIP=(-G,168)
# each edge: start point, straight top, then a cubic to the tip
EDGE=dict(p0=(-48,0),p1=(-48,62),c1=(-48,112),c2=(-27,146))   # cutting edge
GRIND=dict(p0=(-24,0),p1=(-24,74),c1=(-24,118),c2=(-15,148))  # grind line
def sample(e,n=48):
    B=lambda t:tuple((1-t)**3*e['p1'][i]+3*(1-t)**2*t*e['c1'][i]+3*(1-t)*t*t*e['c2'][i]+t**3*TIP[i] for i in (0,1))
    return [e['p0']]+[B(k/n) for k in range(n+1)]
def edge_d(e,s,dx,dy,rev=False):
    q=lambda p:f'{dx+s*p[0]:.2f} {dy-s*p[1]:.2f}'
    if rev: return f'L{q(TIP)}C{q(e["c2"])} {q(e["c1"])} {q(e["p1"])}L{q(e["p0"])}'
    return f'M{q(e["p0"])}L{q(e["p1"])}C{q(e["c1"])} {q(e["c2"])} {q(TIP)}'
def outer_d(s,dx,dy): return edge_d(EDGE,s,dx,dy)+edge_d(GRIND,s,dx,dy,True)+'Z'
def inner_d(s,dx,dy): return edge_d(GRIND,s,dx,dy)+f'L{dx-G*s:.2f} {dy:.2f}Z'
R=blade(1,100)
# four panes, the upper pair cut at the roof angle
def panes():
    out=[]; a,b,w=13.2,26.2,9.6
    for x in (a,b):
        out.append([(x,18),(x+w,18),(x+w,30),(x,30)])
        t=48
        out.append([(x,35),(x+w,35),(x+w,t-(x+w-a)*0+0-(w*K if 0 else 0)),(x,t)])
    return out
P=panes()
# ---- custom letters (x to the right, baseline 0, height 100)
T=23; c=9
HE=[[(0,100-T),(c,100),(88,100),(88,0),(88-T,0),(88-T,100-T)],[(7,0),(7+T,0),(7+T,62),(7,62-T*.5)]]
BET=[[(4,100-T),(4+c,100),(82,100),(82,T),(97,T),(97,0),(0,0),(c,T),(82-T,T),(82-T,100-T)]]
LAM=[[(0,100-T),(0,162),(T,162-T*K),(T,100),(84,100),(84,50),(52,0),(24,0),(84-T,57),(84-T,100-T)]]
def word(gap=17):
    x=0; out=[]
    for g,w in ((BET,97),(HE,88),(LAM,84)):
        out+=[[(px+x,py) for px,py in poly] for poly in g]; x+=w+gap
    return out,x-gap
def poly_d(ps,s=1,dx=0,dy=0): # flips y for svg
    return ''.join('M'+'L'.join(f'{dx+s*x:.2f} {dy-s*y:.2f}' for x,y in p)+'Z' for p in ps)
def text_d(s,size,cx,base,track=0,font='heebo500.ttf',width=None):
    f=TTFont(H+font); gs=f.getGlyphSet(); cm=f.getBestCmap(); u=f['head'].unitsPerEm; k=size/u
    names=[cm[ord(ch)] for ch in s[::-1]]
    adv=[gs[n].width*k for n in names]
    if width: track=(width-sum(adv))/(len(adv)-1)
    tot=sum(adv)+track*(len(adv)-1); x=cx-tot/2; pen=SVGPathPen(gs)
    for n,a in zip(names,adv):
        gs[n].draw(TransformPen(pen,(k,0,0,-k,x,base))); x+=a+track
    return pen.getCommands(),tot
