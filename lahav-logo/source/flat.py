import sys; from geo import *
INK='#0D1A2D'; EMB='#D9622B'; STEEL='#8FA0B5'; 
TH={'light':dict(bg='#F6F4F0',a='#0D1A2D',b='#33486A',r=EMB,t='#0D1A2D',s='#0D1A2D'),
    'dark':dict(bg='#0B1626',a='#FFFFFF',b='#A9B8CB',r='#EC7437',t='#FFFFFF',s='#D5DDE8')}
def symbol(t,s,cx,base):
    r=poly_d([R],s,cx,base)+poly_d([p[::-1] for p in P],s,cx,base)
    return (f'<path fill="{t["b"]}" d="{edge_d(EDGE,s,cx,base)}L{cx-G*s:.2f} {base:.2f}Z"/><path fill="{t["a"]}" d="{inner_d(s,cx,base)}"/>'
            f'<path fill="{t["r"]}" fill-rule="evenodd" d="{r}"/>')
def stacked(t,bg=True,W_=1000,H_=1000):
    w,ww=word(); s=1.62; x0=500-ww*s/2
    o=symbol(t,2.55,500,520)+f'<path fill="{t["t"]}" d="{poly_d(w,s,x0,835)}"/>'
    d,tot=text_d('נדל״ן',62,500,915,26)
    e=ww*s/2; g=tot/2+24
    o+=f'<path fill="{t["r"]}" d="{d}"/>'
    for a in (500-e,500+g): o+=f'<rect x="{a:.1f}" y="889" width="{e-g:.1f}" height="5" fill="{t["s"]}"/>'
    return svg(o,t,bg,W_,H_)
def horizontal(t,bg=True):
    w,ww=word(); s=1.72; o=symbol(t,2.28,978,452)
    x0=818-ww*s
    o+=f'<path fill="{t["t"]}" d="{poly_d(w,s,x0,350)}"/>'
    d,tot=text_d('תיווך נדל״ן',70,x0+ww*s/2,452,width=ww*s-6)
    o+=f'<path fill="{t["r"]}" d="{d}"/>'
    return svg(f'<g transform="translate(-91 -4)">{o}</g>',t,bg,1200,520)
ICONS=[('אמון','<circle cx="32" cy="32" r="25"/><path d="M50 50L94 94M69 69L84 54M85 85L98 72"/>','<circle class="f" cx="32" cy="32" r="9"/>'),
('ביטחון','<path d="M50 7L87 20V48C87 71 70 86 50 95C30 86 13 71 13 48V20Z"/>','<path d="M33 50L46 63L69 38"/>'),
('שקט נפשי','<path d="M6 50L50 10L94 50M19 40V92H81V40"/>','<path class="f" d="M55 45A17 17 0 1 0 67 71A15 15 0 0 1 55 45Z"/>'),
('עסקה בטוחה','<path d="M19 6H59L82 29V94H19ZM58 7V30H81M34 45H66"/>','<path d="M34 68L46 79L68 57"/>')]
def full(t,bg=True):
    base=stacked(t,False); inner=base[base.index('>')+1:-6]
    o=f'<g transform="translate(100 -10)">{inner}</g>'
    for i,(name,p,q) in enumerate(ICONS):
        cx=1200-(195+i*270); 
        o+=f'<g transform="translate({cx-48} 1010) scale(.96)" fill="none" stroke-width="7" stroke-miterlimit="8"><g stroke="{t["t"]}">{p}</g><g stroke="{t["r"]}">{q.replace('class="f"','stroke="none" fill="'+t["r"]+'"')}</g></g>'
        d,_=text_d(name,40,cx,1170); o+=f'<path fill="{t["t"]}" d="{d}"/>'
    return svg(o,t,bg,1200,1250)
def icon(t,bg=True): return svg(symbol(t,4.6,500,886),t,bg,1000,1000)
def svg(o,t,bg,w,h):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">'+(f'<rect width="{w}" height="{h}" fill="{t["bg"]}"/>' if bg else '')+o+'</svg>'
if __name__=='__main__':
    for n,t in TH.items():
        for k,f in (('stacked',stacked),('horizontal',horizontal),('icon',icon),('full',full)):
            open(f'{k}-{n}.svg','w').write(f(t)); open(f'{k}-{n}-clear.svg','w').write(f(t,False))
