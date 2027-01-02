# raw1..4.png -> a/m1..4.webp (pelekat bersempadan putih) + a/tex.png; CROP/HOLES khusus untuk 4 foto asal
from PIL import Image; import numpy as np; from scipy import ndimage as n
CROP={'1':1255,'2':1024,'3':1255,'4':1225}; HOLES={'1':(480,1100,560,1200),'4':(440,985,560,1090)}
for i in '1234':
    im=Image.open(f'raw{i}.png'); im=im.crop((0,0,im.width,CROP[i])); a=np.array(im)
    if i in HOLES: x0,y0,x1,y1=HOLES[i]; a[y0:y1,x0:x1,3]=255
    al=n.gaussian_filter((a[...,3]>128).astype(float),.8); pad=16
    a=np.pad(a,((pad,0),(pad,pad),(0,0))); al=np.pad(al,((pad,0),(pad,pad)))
    ring=np.clip(n.gaussian_filter((n.distance_transform_edt(al<.5)<11).astype(float),1),0,1)
    rgb=a[...,:3]*al[...,None]+253*(1-al[...,None])
    o=Image.fromarray(np.dstack([rgb,ring*255]).astype('uint8')); o=o.crop(o.getbbox()); o.save(f'a/m{i}.webp',quality=92); print(i,o.size)
r=np.random.default_rng(7); g=r.normal(0,1,(320,320)); t=n.gaussian_filter(g,.7,mode='wrap')*1.3+n.gaussian_filter(r.normal(0,1,(320,320)),(.5,5),mode='wrap')*2+n.gaussian_filter(r.normal(0,1,(320,320)),14,mode='wrap')*9
t=(t-t.mean())/t.std(); al=np.clip(np.abs(t)*9,0,30); Image.fromarray(np.dstack([np.where(t>0,255,60)]*3+[al]).astype('uint8')).save('a/tex.png')
