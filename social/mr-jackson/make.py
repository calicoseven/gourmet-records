import glob
from PIL import Image, ImageFilter, ImageDraw
import numpy as np
D='/tmp/claude-tool-results/'
def o(s): return Image.open(glob.glob(D+'*/*'+s+'*')[0]).convert('RGB')
R=o('k1hhp0'),o('usn0p3'),o('6nn0q6'),o('48030a')
ph=Image.new('RGB',(2055,765))
for im,(x,y) in zip(R,[(0,0),(487,0),(0,98),(487,98)]):
    # feather joins
    m=Image.new('L',im.size,255); d=np.ones((667,1568),float)
    if x: d*=np.clip(np.arange(1568)/60,0,1)[None]
    if y: d*=np.clip(np.arange(667)/60,0,1)[:,None]
    ph.paste(im,(x,y),Image.fromarray((d*255).astype('uint8')))
ph.save('/tmp/w/photo.png')
art=Image.new('RGB',(1300,1300))
art.paste(o('xznfl9').crop((0,0,1300,667)),(0,0)); b=o('56xh7e').crop((0,0,1300,667))
d=np.repeat(np.clip(np.arange(667)/30,0,1)[:,None],1300,1); art.paste(b,(0,633),Image.fromarray((d*255).astype('uint8')))
icon=art.crop((101,53,1179,1131)).resize((1080,1080),Image.LANCZOS); icon.save('/tmp/w/Icon.png')
ph.crop((70,0,1982,765)).resize((1500,600),Image.LANCZOS).save('/tmp/w/Banner-X.png')  # X crops headers at 2.5:1
p=ph.resize((2560,953),Image.LANCZOS)
yt=np.asarray(p).astype(float); top,bot=138,1440-138-953
full=np.pad(yt,((top,bot),(0,0),(0,0)),mode='reflect')
im=Image.fromarray(full.astype('uint8')); bl=np.asarray(im.filter(ImageFilter.GaussianBlur(28))).astype(float)
y=np.arange(1440); a=np.clip(np.maximum((top+40-y)/90,(y-(top+953-60))/110),0,1)[:,None,None]
dark=1-0.55*np.clip(np.maximum((top-y)/top,(y-top-953)/bot),0,1)[:,None,None]
im=Image.fromarray(((full*(1-a)+bl*a)*dark).astype('uint8')); im.save('/tmp/w/Banner-YouTube.jpg',quality=94)
im.crop((0,509,2560,932)).save('/tmp/w/yt-desktop.png')
