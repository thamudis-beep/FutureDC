import sys
from PIL import Image
out,cols,*f=sys.argv[1:];cols=int(cols);ims=[Image.open(x).convert('RGB') for x in f];w,h=ims[0].size
W=Image.new('RGB',(cols*(w+8),((len(ims)+cols-1)//cols)*(h+8)))
for i,m in enumerate(ims):W.paste(m.resize((w,h)),((i%cols)*(w+8),(i//cols)*(h+8)))
if W.width>2600:W=W.resize((2600,int(W.height*2600/W.width)))
W.save(out)
