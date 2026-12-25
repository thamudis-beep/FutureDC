"""Mixes the narrator over the film's score.
  python3 narrate.py <takes dir from voice.py> <score.wav> <script.py> <out.wav>
Of the takes of each paragraph, the slowest that still fits its place is used. The score is lowered only while someone is
speaking; the timing of both is film time."""
import sys,glob,hashlib,runpy,numpy as np,soundfile as sf
from scipy.ndimage import maximum_filter1d
from scipy.signal import butter,sosfilt,sosfiltfilt,resample_poly,fftconvolve
takes,score,script,out=sys.argv[1:5];SR=44100
music,sr=sf.read(score);assert sr==SR;n=len(music)
def trim(a):
    i=np.flatnonzero(np.abs(a)>.012*np.abs(a).max());return a[max(0,i[0]-600):i[-1]+3000]
voc=np.zeros(n);talk=np.zeros(n);late=0
for t0,t1,text in runpy.run_path(script)['LINES']:
    c=[]
    for f in sorted(glob.glob(f'{takes}/{hashlib.sha1(text.encode()).hexdigest()[:10]}-*.wav')):
        a,r=sf.read(f);c.append((trim(resample_poly(a,SR//300,r//300)),f))
    fit=[x for x in c if t0+len(x[0])/SR<=t1];a,f=max(fit,key=lambda x:len(x[0])) if fit else min(c,key=lambda x:len(x[0]))
    q=int(.008*SR);a=a.copy();a[:q]*=np.linspace(0,1,q);a[-q*4:]*=np.linspace(1,0,q*4)
    a*=.09/np.sqrt(np.mean(a[np.abs(a)>.02*np.abs(a).max()]**2));d=len(a)/SR;b=int(t0*SR);e=min(n,b+len(a));voc[b:e]+=a[:e-b]
    talk[max(0,b-int(.30*SR)):min(n,e+int(.25*SR))]=1;over=t0+d-t1;late+=over>0
    print(f'{t0:6.1f} {t0+d:6.1f} {"LATE %.1f"%over if over>0 else "":9s}{len(text.split())/d*60:4.0f} wpm  take {f[-5]} of {len(c)}  {text[:60]}')
# the voice: rumble out, a little chest, gentle compression, a breath of room
voc=sosfilt(butter(2,72,'high',fs=SR,output='sos'),voc);voc=voc+.22*sosfiltfilt(butter(1,[110,240],'band',fs=SR,output='sos'),voc)+.18*sosfiltfilt(butter(1,[2800,6500],'band',fs=SR,output='sos'),voc)
env=np.sqrt(sosfiltfilt(butter(1,9,fs=SR,output='sos'),voc**2).clip(1e-12));voc*=np.where(env>.07,(env/.07)**-.45,1)
g=np.random.default_rng(3);L=int(.7*SR);ir=g.standard_normal((L,2))*np.exp(-np.arange(L)/(.13*SR))[:,None];ir[:int(.018*SR)]=0;ir=sosfilt(butter(1,[250,4200],'band',fs=SR,output='sos'),ir,axis=0);ir/=np.sqrt((ir**2).sum(0))
wet=np.stack([fftconvolve(voc,ir[:,c])[:n] for c in(0,1)],1);v=voc[:,None]*1.8+wet*.10
# the score steps back 14 dB under the voice, a further 4 dB where speech lives, and swells again in the gaps
duck=np.zeros(n);x=0.;ka,kr=1-np.exp(-1/(.12*SR/64)),1-np.exp(-1/(.55*SR/64));c=[]
for q in talk[::64]:x+=(q-x)*(ka if q>x else kr);c.append(x)
duck=np.interp(np.arange(n),np.arange(len(c))*64,c)[:,None]
mid=sosfiltfilt(butter(1,[900,4500],'band',fs=SR,output='sos'),music,axis=0)
m=(music-mid*duck*.37)*10**(-14*duck/20);mix=m+v
# a look-ahead limiter, so nothing clips
pk=np.abs(mix).max(1);w=int(.005*SR);gain=np.minimum(1,.93/maximum_filter1d(pk,2*w+1).clip(1e-9));gain=sosfiltfilt(butter(1,30,fs=SR,output='sos'),gain).clip(0,1);mix=np.clip(mix*np.minimum(gain,1)[:,None],-.97,.97)
sf.write(out,mix,SR,subtype='PCM_24');sf.write(out.replace('.wav','-voice.wav'),v,SR)
db=lambda a:10*np.log10((a**2).mean()+1e-12);on=talk>0
print('late lines',late,'| voice over music while speaking %.1f dB'%(db(v[on])-db(m[on])),'| music gaps %.1f, under voice %.1f dB'%(db(m[~on]),db(m[on])))
