# foto presenter 1.webp..4.webp -> raw1..4.png:  python cut.py <folder>
import sys
from rembg import new_session, remove
from PIL import Image
import numpy as np
from scipy import ndimage
s=new_session('isnet-general-use')
for i in '1234':
    im=Image.open(f'{sys.argv[1]}/{i}.webp').convert('RGB'); print(i,im.size)
    m=remove(im,session=s,only_mask=True,post_process_mask=False)
    a=np.array(m).astype(float); lab,n=ndimage.label(a>40);
    big=1+np.argmax(ndimage.sum(np.ones_like(a),lab,range(1,n+1))); a[(lab!=big)]=0
    out=im.convert('RGBA'); out.putalpha(Image.fromarray(a.astype('uint8'))); out.save('raw%s.png'%i)
