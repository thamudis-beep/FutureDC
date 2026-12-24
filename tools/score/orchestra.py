#!/usr/bin/env python3
"""The orchestra behind both films. A piece is a list of notes written to its film's own cue times; this renders it
from CC0 samples (VSCO 2 Community Edition) seated on a stage, in a synthetic hall.

  npm pack @minicut/music-samples-1 @minicut/music-samples-2 tiny-orchestra   (all CC0-1.0; unpack as s1 s2 to)
  python3 orchestra.py <dir with s1 s2 to> space.py out.wav && ffmpeg -i out.wav -b:a 160k ../../public/films/space.mp3"""
import sys,glob,os,re,subprocess,numpy as np
from scipy.signal import fftconvolve,butter,sosfilt
SR=44100;root,piece,out=sys.argv[1:4];piece=open(piece).read();rng=np.random.default_rng(7);LEN=float(re.search(r'LEN=([\d.]+)',piece)[1])
N={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def m(n):
    q=re.match(r'([A-G])(#|b|s)?(-?\d)',n);return N[q[1]]+{'#':1,'s':1,'b':-1,None:0}[q[2]]+12*(int(q[3])+1)
def load(f):
    r=subprocess.run(['ffmpeg','-v','quiet','-i',f,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True).stdout
    a=np.frombuffer(r,np.float32).reshape(-1,2).copy();e=np.abs(a).max(1);p=e.max();on=max(0,int(np.argmax(e>p*.06))-int(.004*SR));return a[on:]
def norm(a,hit):
    if hit:return a/np.abs(a).max()*.5
    s=a[int(.25*SR):int(1.6*SR)];return a*(.1/np.sqrt((s**2).mean()+1e-9))
def pitch_at(a,guess):
    """measure a sustained sample's real pitch near the labelled one, in cents off"""
    s=a[int(.5*SR):int(1.7*SR)].mean(1)
    if len(s)<SR*.5:return 0.
    S=np.abs(np.fft.rfft(s*np.hanning(len(s)),1<<18));fr=np.fft.rfftfreq(1<<18,1/SR);f0=440*2**((guess-69)/12);best,bv=0,-1
    for c in np.arange(-70,71,2):
        v=sum(np.interp(f0*h*2**(c/1200),fr,S)/h**.5 for h in range(1,7))
        if v>bv:best,bv=c,v
    return float(best)
BANK={};job=[]
P='/package/VSCO-2-CE/'
for name,pat,o,hit in [('vln','s2'+P+'Strings/Violin Section/susVib/*.wav',1,0),('vc','s2'+P+'Strings/Cello Section/susvib/*.wav',1,0),('spic','s2'+P+'Strings/Cello Section/spic/*.wav',1,1),
  ('hn','s1'+P+'Brass/F Horn/sus/*.wav',1,0),('tbn','s1'+P+'Brass/Tenor Trombone/sus/*.wav',1,0),('tba','s1'+P+'Brass/Tuba/sus/*.wav',1,0)]:
    for f in sorted(glob.glob(os.path.join(root,pat))):
        q=re.search(r'_([A-G]#?)(\d)_v(\d)',f);job.append((name,m(q[1]+str(int(q[2])+o)),int(q[3]),f,hit))
for d,name,hit in [('violas','va',0),('basses','cb',0),('harp','harp',1),('flute','fl',0),('oboe','ob',0),('clarinet','cl',0),('bassoon','bn',0),('trumpet','tp',0),('glockenspiel','glk',1),('timpani','timp',1),('timpaniRoll','troll',0),('violinsPizz','pzv',1),('celliPizz','pzc',1)]:
    for f in sorted(glob.glob(os.path.join(root,'to/package/samples',d,'*.mp3'))):job.append((name,m(os.path.basename(f)[:-4]),1,f,hit))
from concurrent.futures import ThreadPoolExecutor
def prep(j):
    a=norm(load(j[3]),j[4]);c=0. if j[4] or j[0]=='troll' else pitch_at(a,j[1]);return j,a,c
with ThreadPoolExecutor(4) as ex:
    for (name,n,v,f,h),a,c in ex.map(prep,job):BANK.setdefault(name,[]).append((n,v,a,c))
if '-v' in sys.argv:
    for k,x in BANK.items():print(k,len(x),'cents',[int(c) for *_,c in x][:24])
one=lambda p:norm(load(os.path.join(root,p)),1)
PC={'crash':[one('to/package/samples/cymbal/crash1.mp3'),one('to/package/samples/cymbal/crash2.mp3')],'swell':[one('to/package/samples/cymbal/swell1.mp3')],'soft':[one('to/package/samples/cymbal/soft1.mp3')],
    'bd':[one(x[len(root)+1:]) for x in sorted(glob.glob(root+'/s2'+P+'VSCO 1 Percussion/drums/bass/bdrum_f*.wav'))],'bdp':[one(x[len(root)+1:]) for x in sorted(glob.glob(root+'/s2'+P+'VSCO 1 Percussion/drums/bass/bdrum_mp*.wav'))],
    'snr':[one('to/package/samples/snareRoll/roll1.mp3')],'tri':[one('to/package/samples/triangle/hit1.mp3')]}
# seat on the stage: pan (-1..1), distance (0 near .. 1 far), level
SEAT={'vln':(-.5,.25,1.),'vln2':(-.18,.32,.9),'va':(.2,.3,.85),'vc':(.42,.28,1.05),'spic':(.38,.22,.62),'cb':(.62,.4,1.15),'hn':(-.32,.62,1.),'tp':(.18,.6,.92),'tbn':(.36,.66,1.),'tba':(.5,.68,1.),
 'fl':(-.12,.45,.6),'ob':(.06,.45,.55),'cl':(-.06,.5,.62),'bn':(.12,.5,.6),'harp':(-.62,.35,.8),'glk':(-.4,.6,.34),'timp':(.05,.7,1.25),'troll':(.05,.7,1.),'pzv':(-.4,.3,.5),'pzc':(.4,.3,.6),'perc':(0.,.75,1.)}
AT=0.   # a piece may set this: everything after it sounds that many seconds later (or, negative, earlier) than written
T=int(LEN*SR);DRY=np.zeros((T,2),np.float32);WET=np.zeros((T,2),np.float32);cnt=0
def mix(a,t,g,seat):
    global cnt;cnt+=1
    pan,far,lv=SEAT[seat];i=int((t+AT)*SR)
    if i<0:a=a[-i:];i=0
    a=a[:max(0,T-i)]
    if not len(a):return
    l,r=np.cos((pan*.8+1)*np.pi/4)*1.414,np.sin((pan*.8+1)*np.pi/4)*1.414;mono=a.mean(1,keepdims=True);b=(a*.55+mono*.45)*np.array([l,r],np.float32)*g*lv
    DRY[i:i+len(b)]+=b*(1-.45*far);WET[i:i+len(b)]+=b*(.30+.75*far)
def note(inst,n,t,d,v=.6,v2=None,leg=False,rel=None,seat=None,hum=.012,alt=0):
    """v is dynamics 0..1 (it picks the sampled layer and the level); v2 a hairpin to the end of the note"""
    n=m(n) if isinstance(n,str) else n;bank=BANK['vln' if inst=='vln2' else inst];v2=v if v2 is None else v2;vm=max(v,v2)
    ds=sorted({abs(b[0]-n) for b in bank});near=[b for b in bank if abs(b[0]-n)==ds[min(alt,len(ds)-1)]];lay=sorted({b[1] for b in near});L=lay[min(len(lay)-1,int(vm*len(lay)*.999))];c=[b for b in near if b[1]==L];s=c[rng.integers(len(c))]
    r=2**((n-s[0]-s[3]/100)/12)*2**(rng.normal(0,1.6)/1200);hit=inst in('spic','harp','glk','timp','pzv','pzc');rel=rel or (.9 if inst in('harp','glk','timp') else .16 if hit else .22)
    skip=0 if (hit or not leg) else .07;L_=int((d+rel)*SR);x=skip*SR+np.arange(L_)*r;src=s[2];mx=len(src)-2
    if x[-1]>mx and not hit:   # longer than the recording: cross back into its steady middle, twice if need be
        a0,b0=int(mx*.30),int(mx*.80);k=x.copy();o=k>b0;k[o]=a0+np.abs(((k[o]-b0)+(b0-a0))%(2*(b0-a0))-(b0-a0));x=k
    x=np.minimum(x,mx);i=x.astype(int);f=(x-i)[:,None].astype(np.float32);a=src[i]*(1-f)+src[i+1]*f
    env=np.interp(np.arange(L_)/SR,[0,d],[v**1.55,v2**1.55]).astype(np.float32);at=int((.075 if leg else .012 if not hit else .001)*SR)+1;env[:at]*=np.linspace(0,1,at)**.7
    q=int(rel*SR);env[-q:]*=np.cos(np.linspace(0,np.pi/2,q))**2;mix(a*env[:,None],t-(.035 if leg else .02 if not hit else 0)+rng.normal(0,hum),1.,seat or inst)
def sec(inst,n,t,d,v=.6,v2=None,leg=False,k=2,**kw):
    """a section: the same line on neighbouring recordings, a few cents and milliseconds apart"""
    for i in range(k):note(inst,n,t,d,v,v2,leg,alt=i,hum=.018,**kw)
def line(insts,t,s,v=.6,v2=None,u=1.,tr=0,k=2,leg=True):
    """'E5:1.5 F#5:.5 -:1' — one melody, several instruments: name or name+transposition"""
    P_=s.split();tot=sum(float(p.split(':')[1]) for p in P_);x=0.;v2=v if v2 is None else v2;first=True
    for p in P_:
        n,d=p.split(':');d=float(d)
        if n!='-':
            for q in insts:
                nm,o=(q.split('+')+['0'])[:2] if '+' in q else (q.split('~')+['0'])[:2];o=int(o)*(1 if '+' in q else -1)
                a,b=v+(v2-v)*x/tot,v+(v2-v)*(x+d)/tot;sec(nm,m(n)+tr+o,t+x*u,d*u,a,b,leg and not first,k=k if nm not in('tp','ob','fl','cl','bn') else 1)
            first=False
        else:first=True
        x+=d
def chord(t,d,v,v2=None,low=None,**parts):
    for i,ns in parts.items():
        for n in ns.split():sec(i,n,t,d,v,v2,k=2 if i in('vln','vln2','vc') else 1)
    if low:
        sec('cb',low,t,d,v,v2,k=1);sec('vc',m(low)+12,t,d,v,v2)
def hit(k,t,g):s=PC[k][int(rng.integers(len(PC[k])))];mix(s*1.,t,g,'perc')
def swell(k,t1,d,g):
    s=PC[k][0][:int(d*1.1*SR)];e=np.linspace(0,1,int(d*SR))**2.2;e=np.concatenate([e,np.linspace(1,0,max(1,len(s)-len(e)))])[:len(s)];mix(s*e[:,None].astype(np.float32),t1-d,g,'perc')
def triplet(insts,n,t,to,d,v,sp=.21):
    for i in range(3):
        for q in insts:note(q,n,t+i*sp,sp*.72,v*(.86+.05*i),hum=.006)
    for q in insts:note(q,to,t+3*sp,d,v,v*.8,hum=.006)
def arp(t0,t1,step,ns,v,inst='harp'):
    ns=ns.split();i=0;t=t0
    while t<t1-.01:note(inst,ns[i%len(ns)],t,step*2.5,v*(1.08 if i%len(ns)==0 else .92),hum=.008);t+=step;i+=1
def ost(t0,t1,ns,v,v2=None,step=.125):
    ns=ns.split();i=0;t=t0;v2=v if v2 is None else v2
    while t<t1-.01:
        x=v+(v2-v)*(t-t0)/(t1-t0);a=1.14 if i%4==0 else .86;note('spic',ns[i%len(ns)],t,.11,min(1,x*a),hum=.006)
        if x>.5:note('spic',m(ns[i%len(ns)])+12,t,.11,min(1,x*a*.8),seat='va',hum=.006)
        t+=step;i+=1
def tm(n,t,v):note('timp',n,t,1.6,v,rel=1.6,hum=.004)

exec(compile(piece,'piece','exec'))

# ---- the hall ----
nI=int(3.4*SR);t=np.arange(nI)/SR;ir=np.zeros((nI,2))
for ch in range(2):
    w=rng.normal(0,1,nI)
    for lo,hi,rt in [(60,250,2.7),(250,1000,2.35),(1000,3500,1.85),(3500,9000,1.05)]:ir[:,ch]+=sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),w)*10**(-3*t/rt)
    for d,g in [(.019,.5),(.027,.42),(.036,.36),(.049,.3),(.063,.22)]:ir[int((d+rng.uniform(-.002,.002))*SR),ch]+=g*9
ir*=np.minimum(1,t/.03)[:,None]*.35+.65;ir/=np.sqrt((ir**2).sum(0))
pre=int(.022*SR);wet=np.stack([fftconvolve(WET[:,c],ir[:,c])[:T] for c in range(2)],1);wet=np.concatenate([np.zeros((pre,2)),wet])[:T]
x=DRY+wet*.80;x=sosfilt(butter(2,28,'high',fs=SR,output='sos'),x,axis=0);x+=.16*sosfilt(butter(1,5200,'high',fs=SR,output='sos'),x,axis=0)
# level: a slow, gentle lift of the quiet passages, then a soft ceiling
e=np.sqrt(fftconvolve((x**2).mean(1),np.hanning(SR*3)/np.hanning(SR*3).sum(),'same').clip(1e-9));g=(e/np.percentile(e,90))**-.28;x*=np.clip(g,.8,2.3)[:,None]
x*=.92/np.percentile(np.abs(x),99.93);x=np.where(np.abs(x)>.7,np.sign(x)*(.7+.28*np.tanh((np.abs(x)-.7)/.28)),x)
f=int(1.4*SR);x[-f:]*=np.linspace(1,0,f)[:,None]**1.5
p=subprocess.Popen(['ffmpeg','-y','-v','error','-f','f32le','-ac','2','-ar',str(SR),'-i','-','-c:a','pcm_s16le',out],stdin=subprocess.PIPE);p.communicate(x.astype(np.float32).tobytes());print(cnt,'notes',len(x)/SR,'s')
