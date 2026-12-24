"""Three stages of the data center. An original piece, late-Romantic, after Mahler: an evening, a waltz, a march, a night, a chorale.
Cues: 6 8.7 11.4 the three stages | 15.4 the first panel opens | 16.8 cloud | 28.2 the split | 31.8 campus | 43.8 the roof lifts (45-48) |
      54.8 inside a hall | 67.8 power | 77.8 grid | 83.8 batteries | 89.2 the split | 92.8 the planet | 106.8 orbit | 114.8 training campus |
      125.8 nuclear | 134.8 one megawatt | 148.8 machines | 167.8 close, with 168.8 171.4 174 the three columns.
Section I is written at the film's own times; from II on, AT brings the times as first written 7.7 s forward."""
LEN=183.3
def kt(lo):return lo[:-1]+('2' if m(lo[:-1]+'2')>=40 else '3')

# ---- I. Evening. D minor turning to F; a horn over the city, then three strokes ----
sec('cb','D2',0,6.1,.18,.36,k=1);sec('vc','D3',0,3.1,.18,.28);sec('vc','A2',3,3.1,.28,.42)
sec('va','F4',1.4,4.6,.12,.32,k=1);sec('vln','A4',2,4,.10,.32)
line(['hn'],.8,'A3:.75 D4:1.1 E4:.4 F4:1.2 E4:.35 D4:.35 A4:1.05',.46,.64);arp(3.5,6,.25,'D3 A3 D4 F4 A4 D5',.34)
swell('swell',6,2.0,.42)
for t,d,lo,tb,hn,va,vl,v in [(6,2.7,'Bb1','Bb2 F3 D4','D4 F4','F4 Bb4','D5 F5',.52),(8.7,2.7,'F1','F2 C3 A3','F4 A4','A4 C5','F5 A5',.64),(11.4,2.7,'E2','E3 B3 G#4','G#4 B4','B4 E5','G#5 B5',.74),(14.1,2.65,'C2','C3 G3 E4','G4 C5','C5 E5','G5 C6',.72)]:
    chord(t,d,v,v*.8,low=lo,tbn=tb,hn=hn,va=va,vln=vl);hit('bd',t,.7*v+.2);tm(kt(lo),t,v+.1);hit('soft',t,.5*v)
line(['vln','vln2~12'],6.6,'D5:.5 F5:.5 Bb5:1.1',.42,.5);line(['tp'],9.2,'A4:.4 C5:.4 F5:1.4',.52,.58);line(['vln+12','fl+12'],11.9,'B4:.45 E5:.45 G#5:1.3 G5:1.4 E5:1.1',.58,.42)
arp(11.4,14,.25,'E4 G#4 B4 E5 G#5 E5 B4 G#4',.30,'glk')

AT=-7.7
# ---- II. The cloud era. A slow country waltz in F, a little worn. Bar 1.5 s ----
b=1.5
for i,(lo,up) in enumerate([('F2','A3 C4 F4'),('C3','A3 C4 F4'),('D2','A3 D4 F4'),('A2','A3 D4 F4'),('G2','Bb3 D4 G4'),('D3','Bb3 D4 G4'),('C3','Bb3 E4 G4'),('G2','Bb3 C4 E4'),('Bb2','Bb3 D4 F4'),('A2','A3 C#4 G4')]):
    t=24.5+i*b;note('pzc',lo,t,.5,.62);sec('cb',lo,t,.4,.34,.2,k=1)
    for q in(1,2):
        for n in up.split():note('pzv' if m(n)>=55 else 'pzc',n,t+q*b/3,.35,.40);note('hn',n,t+q*b/3,.22,.22,hum=.006)
line(['cl','vln'],24.5,'C5:1 A4:.33 C5:.17 F5:1.5 E5:1 D5:.33 C5:.17 A5:1.5  Bb5:1 G5:.33 D5:.17 G5:1.5 E5:.75 F5:.25 G5:.5 Bb4:1.5  D5:.5 F5:.5 Bb5:.5 A5:.75 G5:.25 E5:.5',.44,.60);line(['ob'],27.5,'F4:.5 A4:.5 D5:.5 C5:1.5',.34);line(['bn','vc'],30.5,'Bb3:1 D4:.5 G3:1.5 C4:1.5 E4:1.5 F4:1.5 C#4:1.45',.36,.52)
note('troll','A2',37.6,1.9,.2,.85);swell('swell',39.5,1.8,.6)

# ---- III. Today. A march in D minor, and it means it ----
def march(t0,t1,lo,v,step=.5):
    t=t0;i=0
    while t<t1-.01:tm(kt(lo) if i%2==0 else 'A2',t,v*(1. if i%4==0 else .8));note('spic',m(lo)+12,t,.16,v);note('spic',m(lo)+12,t+step*.5,.1,v*.7);note('spic',m(lo)+12,t+step*.75,.1,v*.75);t+=step;i+=1
hit('crash',39.5,.9);hit('bd',39.5,1.)
for t,d,lo,tb,hn,va,vl,v in [(39.5,2,'D2','D3 A3 F4','F4 A4','A4 D5','D5 F5',.88),(41.5,2,'Bb1','Bb2 F3 D4','D4 F4','F4 Bb4','D5 F5',.80),(43.5,2,'G1','G2 D3 Bb3','D4 G4','G4 Bb4','D5 G5',.82),(45.5,2,'A1','A2 E3 C#4','E4 A4','A4 C#5','E5 A5',.86),(47.5,2,'F1','F2 C3 A3','F4 A4','A4 C5','F5 A5',.84),(49.5,2,'A1','A2 E3 G3 C#4','E4 G4','G4 C#5','E5 G5',.70)]:chord(t,d*.93,v*.86,v*.66,low=lo,tbn=tb,hn=hn,va=va,tba=lo);march(t,t+d,lo,v*.78)
line(['hn','hn','tp'],39.5,'D4:.75 E4:.25 F4:1 A4:1.5 G4:.25 F4:.25 D5:1.5 C5:.5 Bb4:1 A4:1  G4:.75 A4:.25 Bb4:1',.86,.80);line(['vln+12','vln2'],45.5,'A4:.75 C#5:.25 E5:1 F5:1.5 E5:.5 D5:1 C#5:.95',.80,.62)
# the roof comes away: an opening, all strings, rising
swell('swell',52.7,1.2,.4);ost(51.5,55.7,'D3 A3 F#3 A3',.34,.62);ost(55.7,62.4,'G2 D3 B2 D3 G2 D3 B2 D3',.52,.36);note('troll','D3',52.4,3.2,.12,.6)
for i,(t,n,q) in enumerate([(52.7,'D4 F#4','A4'),(53.45,'E4 A4','C#5'),(54.2,'F#4 A4','D5'),(54.95,'A4 D5','F#5')]):chord(t,.8,.40+.09*i,.46+.09*i,low='D2',va=n,vln=q)
hit('soft',55.7,.6);hit('bd',55.7,.6);tm('D3',55.7,.7)
for t,d,lo,hn,va,vl,v in [(55.7,2.3,'G1','D4 G4','G4 B4','B5 D5',.66),(58,2,'D2','D4 F#4','A4 D5','A5 F#5',.58),(60,2.4,'E2','E4 G4','G4 B4','G5 E5',.48)]:chord(t,d,v,v*.8,low=lo,hn=hn,va=va,vln=vl)
line(['tp'],56.6,'B4:.5 D5:.5 G5:1.5 F#5:.5 E5:.5 D5:1.6',.56,.42)
# inside a hall: small wheels in B minor
for t0,t1,p in [(62.5,66.5,'B2 F#3 B3 F#3 D3 F#3 B3 F#3'),(66.5,70.5,'G2 D3 B3 D3 G3 D3 B3 D3'),(70.5,73,'E3 B3 E4 B3 G3 B3 E4 B3'),(73,75.4,'A2 E3 A3 E3 C#3 E3 A3 E3')]:ost(t0,t1,p,.32,.38 if t0<70 else .56)
for t,d,lo,va,vl in [(62.5,4,'B1','D4 F#4','B4 F#5'),(66.5,4,'G1','D4 G4','B4 D5'),(70.5,2.5,'E2','E4 G4','B4 E5'),(73,2.4,'A1','E4 A4','C#5 E5')]:chord(t,d,.24,.34,low=lo,va=va,vln=vl)
for i in range(25):
    t=62.75+i*.5;h=[('F#5','B5'),('D5','G5'),('E5','B5'),('C#5','E5')][min(3,i//8)];note('pzv',h[i%2],t,.3,.42,hum=.006)
    if i%4==0:note('glk',h[1],t,.8,.30)
line(['cl'],64.5,'F#4:.5 B4:.5 C#5:.5 D5:1.5 C#5:.5 B4:.5 D5:1.5',.44,.5);line(['ob'],70.5,'E5:.5 G5:.5 F#5:1 E5:.5 C#5:1.5',.46,.54);line(['bn'],67.5,'G3:.5 B3:.5 D4:1.5 B3:.5 G3:.5',.40)
note('troll','A2',73.6,1.9,.2,.9);swell('snr',75.5,1.9,.3);swell('swell',75.5,1.7,.6)
# power: the march again, in the major, full brass
hit('crash',75.5,1.);hit('bd',75.5,1.1);hit('crash',85.5,.7);hit('bd',85.5,.8)
for t,d,lo,tb,hn,va,vl,v in [(75.5,2,'D2','D3 A3 F#4','F#4 A4','A4 D5','F#5 A5',.96),(77.5,2,'B1','B2 F#3 D4','D4 F#4','F#4 B4','D5 F#5',.90),(79.5,2,'G1','G2 D3 B3','D4 G4','G4 B4','D5 G5',.92),(81.5,2,'E2','E3 B3 G4','E4 G4','G4 B4','E5 B5',.90),(83.5,2,'A1','A2 E3 C#4','E4 A4','A4 C#5','E5 A5',.98),(85.5,2,'F#1','F#2 C#3 A3','C#4 F#4','F#4 A4','C#5 F#5',.82),(87.5,2,'G1','G2 D3 B3','D4 G4','G4 B4','D5 G5',.76),(89.5,2,'A1','A2 E3 C#4','E4 A4','A4 C#5','E5 G5',.66)]:chord(t,d*.95,v*.9,v*.76,low=lo,tbn=tb,hn=hn,va=va,tba=lo);march(t,t+d,lo,v*.72)
line(['tp','hn','vln+12','vln2'],75.5,'D4:.75 E4:.25 F#4:1 A4:1.5 G4:.25 F#4:.25 D5:1.5 C#5:.5 B4:1 A4:1  B4:1 E5:.5 D5:.5 C#5:.75 D5:.25 E5:1',.96,.92);line(['vln+12','vln2'],85.5,'C#5:1 A4:.5 F#4:.5 B4:1.5 D5:.5 C#5:1 A4:.95',.74,.52)
for t,a,c in [(78.8,'A4','D5'),(82.8,'E4','A4'),(86.4,'C#4','F#4')]:triplet(['tp'],a,t,c,.6,.8,sp=.15)
# batteries: it breathes out
for t,d,lo,va,vl,a,c in [(91.5,3,'D2','F#4 A4','D5 F#5',.44,.40),(94.5,3,'B1','D4 F#4','B4 D5',.36,.32),(97.5,3.1,'G#1','D4 F4','B4 F5',.30,.46)]:chord(t,d,a,c,low=lo,va=va,vln=vl)
line(['hn'],92,'F#4:1 A4:.5 D5:1.5 C#5:.5 B4:1.5 A4:.5 F#4:2',.50,.36);arp(91.5,100.3,.25,'D3 A3 D4 F#4 A4 F#4 D4 A3',.32);swell('swell',100.5,1.6,.3)

# ---- IV. The planet. Adagietto in E major: strings and harp ----
u=1.0;B0=100.5
line(['vln','vln2','vc~12'],B0,'G#5:2 F#5:.5 E5:.5 B4:1  C#5:1.5 E5:.5 G#5:1 F#5:1  A5:1.5 B5:.5 C#6:1 E6:1  D#6:1 B5:.9',.46,.64,u=u)
for i,d,lo,va,v2_,a,c in [(0,4,'E2','G#4 B4','B4 E5',.34,.38),(4,2,'C#2','E4 G#4','G#4 C#5',.38,.40),(6,2,'A1','E4 A4','C#5 E5',.40,.44),(8,2,'F#1','E4 A4','C#5 F#5',.48,.54),(10,2,'A1','E4 C#5','E5 A5',.54,.58),(12,2,'B1','D#4 A4','B4 F#5',.54,.40)]:chord(B0+i,d*1.01,a*.8,c*.8,low=lo,va=va,vln2=v2_)
for i,d,p in [(0,4,'E3 B3 E4 G#4 B4 G#4 E4 B3'),(4,2,'C#3 G#3 C#4 E4'),(6,2,'A2 E3 A3 C#4'),(8,2,'F#2 C#3 F#3 A3'),(10,2,'A2 E3 A3 C#4'),(12,2,'B2 F#3 B3 D#4')]:arp(B0+i,B0+i+d,.5,p,.48)
chord(B0+8,4,.36,.34,hn='E4 A4 C#5')
# orbit: high and far away
arp(114.5,122.4,.25,'E5 B5 G#5 E6 B5 G#5',.34);arp(114.5,122.4,.5,'E6 B6 G#6 B6',.25,'glk')
for t,d,lo,vl,va in [(114.5,4,'E2','B5 E6','G#4 B4'),(118.5,4,'C2','C6 E6','G4 E4')]:chord(t,d,.24,.34,low=lo,vln=vl,va=va)
triplet(['tp'],'B4',115.4,'E5',1.8,.46);triplet(['hn'],'B3',118.0,'G4',1.6,.50);triplet(['tp'],'E5',119.9,'G5',1.6,.54);note('troll','G2',120.2,2.4,.15,.8);swell('swell',122.5,1.9,.5)

# ---- V. The training campus and the plant. C minor: a chorale in the low brass, then the hammer ----
hit('bd',122.5,.9);hit('soft',122.5,.6)
for t,d,lo,tb,hn,va,v in [(122.5,2.2,'C2','C3 G3 Eb4','Eb4 G4','G4 C5',.62),(124.7,2.2,'Ab1','Ab2 Eb3 C4','C4 Eb4','Eb4 Ab4',.62),(126.9,2.2,'F1','F2 C3 Ab3','C4 F4','F4 Ab4',.66),(129.1,2.2,'G1','G2 D3 B3','D4 G4','G4 B4',.72),(131.3,2.15,'G1','G2 F3 B3 D4','F4 G4','B4 D5',.86)]:chord(t,d*.98,v*.86,v,low=lo,tbn=tb,hn=hn,va=va,tba=lo);tm(kt(lo),t,v);tm(kt(lo),t+1.1,v*.6)
line(['vln','vln2~12'],123.6,'G5:1.1 Ab5:1.1 G5:.55 Eb5:.55 C6:2.2 B5:.55 C6:.55 D6:1.1 F6:1.1',.50,.86);note('troll','G2',131,2.5,.3,.98);swell('snr',133.5,2.2,.35);swell('swell',133.5,2.2,.75)
hit('crash',133.5,1.05);hit('bd',133.5,1.2);hit('bd',137.5,.7)
for t,d,lo,tb,hn,va,vl,v in [(133.5,2,'Eb2','Eb3 Bb3 G4','Eb4 G4 Bb4','Bb4 Eb5','G5 Bb5',1.),(135.5,2,'C2','C3 G3 Eb4','Eb4 G4','G4 C5','Eb5 G5',.92),(137.5,2,'Ab1','Ab2 Eb3 C4','C4 Eb4','Ab4 C5','Eb5 Ab5',.90),(139.5,1.5,'F1','F2 C3 Ab3','C4 F4','F4 C5','F5 Ab5',.78),(141,1.45,'F#1','F#2 C#3 A#3','C#4 F#4','F#4 A#4','C#5 F#5',.66)]:chord(t,d*.98,v,v*.86,low=lo,tbn=tb,hn=hn,va=va,tba=lo)
line(['tp','vln+12','vln2'],133.5,'Bb4:1.5 G4:.5 Eb5:1.5 D5:.5 C5:1 Eb5:.5 Ab5:.5 G5:.75 F5:.75 E5:1.4',1.,.66)
for t,n in [(133.5,'Eb3'),(133.83,'Bb2'),(134.16,'Eb3'),(135.5,'C3'),(137.5,'Ab2'),(137.83,'Eb3'),(139.5,'F2'),(141,'F#2')]:tm(n,t,.9)
for t,a,c in [(134.9,'Bb3','Eb4'),(136.9,'G3','C4')]:triplet(['hn'],a,t,c,.6,.85,sp=.15)

# ---- VI. One megawatt. The wheels again, larger ----
for t0,t1,p,a,c in [(142.5,146,'B2 F#3 B3 F#3 D3 F#3 B3 F#3',.42,.48),(146,149.5,'G2 D3 B3 D3 G3 D3 B3 D3',.48,.52),(149.5,153,'E3 B3 E4 B3 G3 B3 E4 B3',.52,.62),(153,156.4,'F#2 C#3 F#3 C#3 A#2 C#3 F#3 C#3',.62,.84)]:ost(t0,t1,p,a,c)
for t,d,lo,tb,va,vl,v in [(142.5,3.5,'B1','B2 F#3','D4 F#4','B4 F#5',.36),(146,3.5,'G1','G2 D3','D4 G4','B4 D5',.40),(149.5,3.5,'E2','E3 B3','E4 G4','B4 E5',.46),(153,3.4,'F#1','F#2 C#3 A#3','F#4 A#4','C#5 F#5',.56)]:chord(t,d,v*.8,v,low=lo,tbn=tb,va=va,vln=vl);hit('bd',t,.4+v*.4);tm(kt(lo),t,v+.15)
line(['hn'],144,'B3:.5 D4:.5 F#4:1.5 E4:.5 D4:.5 B3:.5 G4:1.5 F#4:.5 E4:1 G4:1 B4:1.5 A#4:.5 C#5:2',.50,.74);note('troll','F#2',154.6,1.9,.2,.8);swell('swell',156.5,1.4,.45)

# ---- VII. The machines. A scherzo in G, quick on its feet. Bar .75 s ----
S=[('G2','B3 D4 G4'),('D3','B3 D4 G4'),('E2','B3 E4 G4'),('B2','B3 E4 G4'),('C3','C4 E4 G4'),('G2','C4 E4 G4'),('D3','C4 D4 F#4'),('A2','C4 D4 F#4')]
for i in range(25):
    t=156.5+i*.75;lo,up=S[i%8];g=.50+.012*i;note('pzc',lo,t,.4,g+.1);sec('cb',lo,t,.22,g*.6,.2,k=1)
    for q in(1,2):
        for n in up.split():note('pzv' if m(n)>=55 else 'pzc',n,t+q*.25,.25,g*.72)
    if i%8==0:hit('tri',t,.35)
line(['fl+12','cl'],156.5,'D5:.25 B4:.25 D5:.25 G5:.5 F#5:.25 E5:.25 D5:.25 E5:.25 B5:.75 A5:.25 G5:.25 E5:.25 G5:.5 E5:.25 F#5:.25 G5:.25 A5:.25 D5:.75',.50,.54,leg=False);line(['ob','vln'],162.5,'B4:.25 D5:.25 G5:.25 B5:.5 A5:.25 G5:.25 F#5:.25 E5:.25 G5:.75 C6:.25 B5:.25 A5:.25 G5:.5 E5:.25 D5:.25 E5:.25 F#5:.25 A5:.75',.50,.60,leg=False)
line(['vln+12','vln2','fl+12'],168.5,'D5:.5 G5:.25 B5:.5 A5:.25 G5:.5 E5:.25 B5:.75 C6:.5 B5:.25 A5:.5 G5:.25 F#5:.5 A5:.25 D6:.7',.60,.78);line(['hn'],168.5,'G4:1.5 B4:1.5 C5:1.5 A4:1.45',.46,.68)
note('troll','A2',173.4,2.2,.15,.9);swell('swell',175.5,1.8,.6);swell('snr',175.5,1.8,.3)
for i,n in enumerate('D5 E5 F#5 G5 A5 B5 C#6 D6'.split()):note('vln',n,174.5+i*.125,.14,.55+.04*i,leg=i>0,hum=.004);note('va',m(n)-12,174.5+i*.125,.14,.5+.04*i,leg=i>0,hum=.004)

# ---- VIII. Three columns. D major, a chorale: each one a step up, and home ----
hit('bd',175.5,.8);chord(175.5,.98,.74,.66,low='D2',tbn='D3 A3 F#4',hn='F#4 A4',va='A4 D5',tba='D2')
for t,d,lo,tb,hn,va,vl,v in [(176.5,1.3,'G1','G2 D3 B3','D4 G4','G4 B4','D5 G5',.72),(177.8,1.28,'E2','E3 B3 G4','E4 B4','G4 B4','E5 G5',.72),(179.1,1.3,'F#1','F#2 C#3 A3','C#4 F#4 A4','A4 C#5','F#5 A5',.84),(180.4,1.28,'B1','B2 F#3 D4','D4 F#4 B4','B4 D5','F#5 B5',.86)]:chord(t,d,v,v*1.02,low=lo,tbn=tb,hn=hn,va=va,vln=vl,tba=lo)
for t,n,v in [(176.5,'G2',.75),(179.1,'F#2',.86)]:hit('bd',t,v*.8);tm(n,t,v)
line(['tp','vln+12'],176.5,'B4:1.3 G4:.65 B4:.63 C#5:1.3 D5:.65 F#5:.63',.76,.94);note('troll','A2',179.6,2.1,.3,.98);swell('swell',181.7,2.2,.8)
hit('crash',181.7,1.1);hit('bd',181.7,1.2);chord(181.7,2.55,1.,.94,low='A1',tbn='A2 E3 C#4',hn='E4 A4 C#5',va='A4 C#5',vln='E5 A5',vln2='C#5 E5',tba='A1')
hit('crash',184.3,1.1);hit('bd',184.3,1.2);chord(184.3,4.6,1.,.84,low='D2',tbn='D3 A3 D4 F#4',hn='F#4 A4 D5',va='F#4 A4 D5',vln='D6 F#6',vln2='A5 D5',tba='D2');note('troll','D3',184.4,4.2,.7,.95)
line(['tp','vln+12'],181.7,'E5:1.3 G5:.65 E5:.6 F#5:1.2 A5:3.2',1.,.95);triplet(['hn','hn'],'A4',184.9,'D5',3.2,.95,sp=.19)
for t,n in [(181.7,'A2'),(182.1,'E3'),(182.5,'A2'),(184.3,'D3'),(184.7,'A2'),(185.1,'D3'),(188.9,'D3')]:tm(n,t,1.)
hit('bd',188.9,.9)
