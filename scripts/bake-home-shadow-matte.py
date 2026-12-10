"""Build the small opacity mask for the prerecorded Tan 685 poses (Pillow)."""
from pathlib import Path
from PIL import Image

size = 512

def smooth(t):
    t = max(0, min(1, t))
    return t * t * (3 - 2 * t)

def width(at, stops):
    for (a, v), (b, w) in zip(stops, stops[1:]):
        if at <= b:
            return v + (w - v) * smooth((at - a) / (b - a))
    return stops[-1][1]

# Fraction of frame available for the fade. Leave the claw's two arcs on
# the right and the lowest point of the treads opaque throughout the loop.
right = [(0,.035),(.46,.018),(.57,.008),(.62,.003),(.66,.008),(.71,.065),(.77,.115),(.84,.155),(1,.155)]
bottom = [(0,.115),(.26,.095),(.38,.052),(.445,.023),(.555,.023),(.62,.048),(.73,.052),(.84,.122),(1,.145)]
left = [(0,.032),(.44,.032),(.53,.002),(.61,.002),(.70,.046),(1,.066)]
xy = [i / (size - 1) for i in range(size)]
bottoms = [width(x,bottom) for x in xy]
alpha = bytearray()
for y in xy:
    l, r = width(y,left), width(y,right)
    for x,b in zip(xy,bottoms):
        a = smooth(x/l) * smooth((1-x)/r) * smooth(y/.038) * smooth((1-y)/b)
        alpha.append(round(255*a))

out = Path(__file__).resolve().parents[1] / 'src/styles/tan685-edge.png'
mask = Image.new('LA',(size,size),(255,0))
mask.putalpha(Image.frombytes('L',mask.size,bytes(alpha)))
mask.save(out,optimize=True)
