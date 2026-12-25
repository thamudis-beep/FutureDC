"""Orbital compute. An original piece, late-Romantic, after Mahler.
Cues: 13 sunrise | 27.5 fly-by | 32 satellite | 44 compute | 60.3-62 casings dock | 65.5 solar | 92 laser |
      100 along the beam | 109 constellation | 129 the planet | 145.1 146.4 147.7 149 the four figures.
Bar times below are as first written; AT moves each part to the film's cut (sections I-VIII 11 s earlier, the end 5 s)."""
LEN=159.0

# ---- I. Night. C sharp minor; a lone trumpet over a pedal ----
AT=-11.
for t,d,a,b in [(11,5.4,.18,.32),(16,5.6,.32,.62)]:
    sec('cb','C#2',t,d,a,b,k=1);sec('vc','C#3',t,d,a*.9,b*.9);
sec('vln','G#4',11.6,5.4,.10,.20);sec('va','E4',12,5,.12,.24,k=1)
triplet(['tp'],'G#4',11.7,'C#5',2.1,.54);triplet(['tp'],'C#5',15.0,'G#5',1.9,.66)
for i,t in enumerate([11.2,12.6,14,15.5]):hit('bdp',t,.24+.04*i);tm('C#3',t,.32+.04*i)
chord(13.9,3.1,.26,.38,tbn='C#3 G#3',hn='E4 C#4');chord(17,2.5,.38,.52,low='A1',tbn='E3 A3',hn='C#4 E4');chord(19.5,2.0,.52,.68,low='F#2',tbn='F#3 A3',hn='C#4 F#4',va='A4')
chord(21.5,2.45,.66,.98,low='G#1',tbn='G#2 D#3 C4',hn='D#4 F#4 G#4',va='C5',tba='G#1')
for i,t in enumerate([20.2,21.5,22.3,23.1]):triplet(['hn','tp'] if i>1 else ['hn'],'G#4',t,'G#4' if i<3 else 'C5',.35 if i<3 else .22,.55+.11*i,sp=.17 if i<3 else .15)
note('troll','G#2',19.6,4.3,.2,.95);swell('swell',24.0,2.6,.75);swell('snr',24.0,3.2,.35)
for i,n in enumerate('G#4 A4 C5 C#5 D#5 E5 F#5 G#5'.split()):
    for q,o in(('vln',0),('vln2',0),('va',-12)):note(q,m(n)+o,22.8+i*.15,.16,.55+.05*i,leg=i>0,hum=.004)

# ---- II. Sunrise. A major, everyone ----
hit('crash',24,1.0);hit('bd',24,1.1);hit('bd',28,.7);hit('crash',30,.55)
for t,n in [(24,'A2'),(24.33,'E3'),(24.66,'A2'),(26,'A2'),(26.33,'E3'),(26.66,'E3'),(28,'F#2'),(29,'C#3'),(30,'D3'),(31,'A2'),(32,'B2'),(32.9,'B2'),(33.75,'E3'),(34.3,'E3'),(34.9,'E3')]:tm(n,t,.88 if t in(24,28,30) else .66)
for t,d,lo,tb,hn,va in [(24,4,'A1','A2 E3 C#4','E4 A4','C#5 A4'),(28,2,'F#1','F#2 C#3 A3','C#4 F#4','A4 C#5'),(30,2,'D2','D3 A3 F#4','D4 A4','F#4 A4'),(32,1.75,'B1','B2 F#3 D4','D4 F#4','F#4 B4'),(33.75,1.75,'E2','E3 B3 G#4','D4 E4','G#4 B4')]:
    chord(t,d*.97,.95,.88,low=lo,tbn=tb,hn=hn,va=va,tba=lo)
line(['vln+12','vln2','tp','fl+12'],24,'A4:2 B4:.5 C#5:.5 E5:1 C#5:1 A4:1 F#5:1.5 E5:.5 D5:.875 C#5:.44 B4:.435 E5:1.15 D5:.6',.95,.92)
line(['ob+12','cl+12'],24,'E4:2 G#4:.5 A4:.5 C#5:1 A4:1 F#4:1 A4:2 F#4:1.75 G#4:1.75',.75)
for t,a,b in [(26,'E4','A4'),(29,'C#4','F#4'),(31,'A4','D5')]:triplet(['hn'],a,t-.5,b,.8,.9,sp=.166)

# ---- III. The dive ----
ost(35.5,37.5,'F#2 F#2 C#3 F#2 A2 F#2 C#3 F#2',.62,.74);ost(37.5,38.5,'D2 D3 A2 D3',.74,.85);ost(38.5,40,'B2 F#3 D3 F#3',.86);ost(40,41.5,'G2 D3 B2 D3',.72,.82);ost(41.5,43,'A2 E3 C#3 E3',.80,1.)
for t,lo,tb,v in [(35.5,'F#1','F#2 C#3 A3',.82),(37.5,'D2','D3 A3 F#4',.76),(38.5,'B1','B2 F#3 D4 F#4',1.),(40,'G1','G2 D3 B3',.78)]:chord(t,.55,v,v*.7,low=lo,tbn=tb,hn=tb.split()[-1],tba=lo);hit('bd',t,.75*v);tm(lo[:-1]+('2' if m(lo[:-1]+'2')>=40 else '3'),t,v*.85)
hit('crash',38.5,.85);line(['hn','tp'],35.9,'C#4:.17 C#4:.17 C#4:.17 F#4:1.1 A4:.5 D5:.5 F#5:1.6 E5:.4 D5:.8',.78,.9);line(['vln','vln2~12'],38.5,'F#6:1.4 E6:.35 D6:.35 B5:.9',.85,.7)
chord(41.5,1.45,.62,.95,low='A1',tbn='E3 G3 C#4',hn='A4 E4',va='G4 C#5');note('troll','A2',41.2,1.8,.35,.85);swell('swell',43,1.6,.55)
for i,n in enumerate('A4 B4 C#5 D5 E5 F#5 G5 A5'.split()):note('vln',n,42.0+i*.125,.14,.6+.04*i,leg=i>0,hum=.004)

# ---- IV. The satellite. D major, horns ----
hit('soft',43,.6);hit('bd',43,.55);tm('D3',43,.75);tm('A2',46,.4);tm('D3',50,.4)
line(['hn','hn','tbn~12'],43,'D4:2 E4:.5 F#4:.5 A4:2 B4:1.5 A4:.5 F#4:2 G4:1 E4:1 D4:.7 C#4:.5',.80,.62)
for t,d,lo,vl,va in [(43,3,'D2','F#5 A5','D5 A4'),(46,2.5,'F#2','F#5 A5','C#5 A4'),(48.5,2,'G2','G5 B5','D5 B4'),(50.5,2,'B1','F#5 B5','D5 F#4'),(52.5,1.3,'E2','G5 B5','E5 B4'),(53.8,1.25,'A1','E5 G5','C#5 A4')]:chord(t,d,.50,.44,low=lo,vln=vl,va=va)
line(['vln'],46.5,'A5:1.5 F#5:.5 G5:1 B5:1 A5:2 G5:1 F#5:1 E5:.8',.36,.44)
arp(43,48.5,.25,'D3 A3 D4 F#4 A4 D5 A4 F#4',.48);arp(48.5,52.5,.25,'G2 D3 G3 B3 D4 G4 D4 B3',.44);arp(52.5,55,.25,'E3 B3 E4 G4 A3 C#4 E4 G4 A4 C#5',.42)

# ---- V. Compute. B minor, small wheels ----
for t0,t1,p in [(55,59,'B2 F#3 B3 F#3 D3 F#3 B3 F#3'),(59,63,'G2 D3 B3 D3 G3 D3 B3 D3'),(63,67,'E3 B3 E4 B3 G3 B3 E4 B3'),(67,71.2,'F#2 C#3 F#3 C#3 A#2 C#3 F#3 C#3')]:ost(t0,t1,p,.30,.40 if t0>60 else .34)
for t,d,lo,va,vl in [(55,4,'B1','D4 F#4','B4 F#5'),(59,4,'G1','D4 G4','B4 D5'),(63,4,'E2','E4 G4','B4 E5'),(67,2.2,'F#1','F#4 A#4','C#5 F#5'),(69.2,2.0,'F#1','F#4 A#4','C#5 F#5')]:chord(t,d,.22,.28,low=lo,va=va,vln=vl)
for i in range(32):
    t=55.25+i*.5;h=[('F#5','B5'),('D5','G5'),('E5','B5'),('C#5','F#5')][min(3,i//8)];note('pzv',h[i%2],t,.3,.42,hum=.006)
    if i%4==0:note('glk',h[1],t+.0,.8,.30)
line(['cl'],57,'F#4:.5 B4:.5 C#5:.5 D5:1.5 C#5:.5 B4:.5 D5:.5 B4:1.5',.46,.5);line(['ob'],63.2,'B4:.5 E5:.5 F#5:.5 G5:1.5 F#5:.5 E5:.5 C#5:.5 A#4:1.2',.44,.52);line(['fl'],60,'-:1.5 D6:.25 B5:.25 G5:.25 D6:.75 -:2.5 G6:.25 E6:.25 B5:.25 G6:.75',.42);line(['bn'],67,'F#3:1 A#3:.5 C#4:.5 E4:1.5',.42)
for t,lo,tb,v in [(71.3,'B1','B2 F#3 D4',.66),(71.85,'G1','G2 D3 B3',.70),(72.4,'E2','E3 B3 G3',.76),(72.95,'F#1','F#2 C#3 A#3',.84)]:chord(t,.34,v,v*.6,low=lo,tbn=tb,tba=lo,hn=tb.split()[-1]);hit('bd',t,.62*v);tm({'B1':'B2','G1':'G2','E2':'E3','F#1':'F#2'}[lo],t,v)
chord(73.5,1.6,.30,.44,low='C2',va='G4 E4',vln='C5 G5');chord(75.1,1.45,.44,.40,low='D2',va='F#4 C5',vln='A4 F#5');line(['vln'],75.2,'D5:.45 E5:.45 F#5:.45',.40,.48)

# ---- VI. Adagietto. G major: strings and harp ----
u=1.104;B=[76.5+4*u*i for i in range(7)]
line(['vln','vln2','vc~12'],B[0],'G5:2 F#5:.5 E5:.5 D5:1  F#5:1.5 E5:.5 B4:1 E5:1  G5:1.5 A5:.5 E5:1 C6:1  B5:1.5 A5:.5 F#5:1 D6:1  D6:1.5 E6:.5 D6:.5 B5:.5 G5:1  C6:1 A5:1 G5:1 F#5:1',.46,.62,u=u)
for i,d,lo,va,v2_,a,b in [(0,4,'G2','D4 B4','B4 D5',.34,.38),(4,4,'E2','B3 G4','G4 B4',.36,.38),(8,4,'C2','E4 G4','G4 C5',.38,.44),(12,2,'A1','E4 C5','C5 E5',.44,.48),(14,2,'D2','F#4 C5','A4 C5',.48,.54),(16,2,'B1','D4 G4','G4 D5',.62,.60),(18,2,'E2','E4 G4','B4 E5',.56,.50),(20,2,'A1','E4 G4','C5 E5',.46,.42),(22,2,'D2','D4 A4','A4 C5',.42,.32)]:chord(B[0]+i*u,d*u*1.01,a*.8,b*.8,low=lo,va=va,vln2=v2_)
for i,d,p in [(0,4,'G2 D3 G3 B3 D4 B3 G3 D3'),(4,4,'E2 B2 E3 G3 B3 G3 E3 B2'),(8,4,'C2 G2 C3 E3 G3 E3 C3 G2'),(12,2,'A1 E2 A2 C3'),(14,2,'D2 A2 C3 F#3'),(16,2,'B1 G2 B2 D3'),(18,2,'E2 B2 E3 G3'),(20,2,'A1 E2 G2 C3'),(22,2,'D2 A2 D3 F#3')]:arp(B[0]+i*u,B[0]+(i+d)*u,u/2,' '.join(x[:-1]+str(int(x[-1])+1) for x in p.split()),.50)
chord(B[4],2*u,.42,.40,hn='D4 G4 B4');chord(B[4]+2*u,2*u,.40,.30,hn='E4 G4 B4');tm('B2',B[4],.42);hit('soft',B[4],.5)

# ---- VII. Light between machines. E minor ----
arp(103,111,.25,'E5 B5 G5 E6 B5 G5',.36);arp(103,111,.5,'E6 B6 G6 B6',.26,'glk')
for t,d,lo,vl,va in [(103,4,'E2','B5 E6','G4 B4'),(107,4,'C2','C6 E6','G4 E4')]:chord(t,d,.22,.30,low=lo,vln=vl,va=va)
triplet(['tp'],'B4',104.4,'E5',1.9,.44);triplet(['hn'],'B3',107.3,'G4',1.8,.50);triplet(['tp'],'E5',109.2,'G5',1.3,.52)
ost(111,113.5,'A2 E3 C3 E3 A3 E3 C3 E3',.42,.56);ost(113.5,116,'F2 C3 A3 C3 F3 C3 A3 C3',.56,.68);ost(116,118,'D3 A3 F#3 A3',.68,.78);ost(118,120,'B2 F#3 D#3 F#3',.78,.96)
for t,d,lo,tb,hn,va,a,b in [(111,2.5,'A1','E3','C4 E4','C5 E5',.34,.46),(113.5,2.5,'F1','F3 C4','A4 C4','C5 F5',.46,.58),(116,2,'D2','D3 A3','F#4 A4','D5 F#5',.58,.70),(118,1.95,'B1','B2 F#3 D#4','A4 F#4','D#5 A5',.70,.95)]:chord(t,d,a,b,low=lo,tbn=tb,hn=hn,va=va)
line(['vln','vln2~12'],111,'E5:1 A5:1.5 G5:.5 F5:1 A5:1 G5:.5 F#5:1 D5:.5 E5:.25 F#5:.25 A5:.75 B5:.4 C6:.2 D#6:.15',.48,.9);line(['hn'],111.5,'A3:.5 C4:.5 E4:1 C4:.5 F4:1.5 A4:.5 F#4:2 B4:1.9',.55,.9);note('troll','B2',117.6,2.4,.2,.8);swell('swell',120,1.8,.55)

# ---- VIII. The constellation, and out to the whole planet. C major ----
hit('crash',120,.7);hit('bd',120,.8);hit('bd',130,.6);hit('crash',140,1.);hit('bd',140,1.1);hit('bd',143,.6);hit('bd',147,.5);hit('bd',149,.7)
H=[(120,3,'C2','G2 E3 C4','G4 E4','E5 C5',.74),(123,2,'B1','G2 D3 B3','G4 D4','D5 B4',.68),(125,3,'A1','A2 E3 C4','E4 A4','E5 C5',.70),(128,2,'F1','F2 C3 A3','F4 C4','C5 F5',.72),(130,2,'F1','F2 C3 A3','F4 A4','F5 C5',.70),(132,2,'G1','G2 D3 B3','G4 B4','D5 G5',.76),(134,2,'A1','A2 E3 C4','A4 C5','E5 A5',.82),(136,2,'A1','F2 C3 A3','A4 C5','F5 A5',.88),(138,2,'Bb1','Bb2 F3 D4','Bb4 D5','F5 Bb5',.95),
   (140,3,'C2','C3 G3 E4','E4 G4 C5','G5 E5',1.),(143,2,'E2','C3 G3 E4','E4 G4 C5','G5 C5',.96),(145,2,'F1','F2 C3 A3','F4 A4','F5 C5',.86),(147,2,'G1','G2 D3 B3','G4 B4','D5 G5',.91),(149,2,'A1','A2 E3 C4','A4 C5','E5 A5',.95),
   (151,1,'F2','F2 C3 A3','F4 A4','F5 C5',.90),(152,1,'D2','D3 A3 F4','D4 F4','F5 A4',.82),(153,1,'E2','E3 B3 E4','E4 A4','E5 B4',.72)]
for t,d,lo,tb,hn,va,v in H:chord(t,d*.985,v,v*.94,low=lo,tbn=tb,hn=hn,va=va,tba=lo)
line(['vln+12','vln2','tp'],120,'G4:2 E4:1 D4:1 G4:1 C5:2 B4:1 A4:1 C5:1 A4:1 C5:1 B4:1 D5:1 C5:1 E5:1 C5:1 F5:1 D5:1 F5:1',.76,.96)
line(['vln+12','vln2+12','tp','fl+12'],140,'C5:2 D5:.5 E5:.5 G5:2 A4:1 C5:.5 F5:.5 D5:1 G5:1 E5:1 A5:1 F5:.5 E5:.5 D5:1 B4:.95',1.,.80)
for t,a,b in [(121.6,'C4','G4'),(126.6,'E4','C5'),(131.0,'C4','F4'),(133.0,'D4','G4'),(135.0,'E4','A4'),(137.0,'F4','C5'),(139.0,'F4','Bb4'),(141.4,'G4','C5'),(143.9,'G4','E5'),(146.58,'F4','G4'),(148.58,'G4','C5')]:triplet(['hn'],a,t,b,.55,.80 if t<130 else .92,sp=.14)
for t,n in [(120,'C3'),(123,'B2'),(125,'A2'),(128,'F2'),(130,'F2'),(132,'G2'),(134,'A2'),(136,'A2'),(138,'Bb2'),(140,'C3'),(140.33,'G2'),(140.66,'C3'),(141.5,'G2'),(143,'E3'),(145,'F2'),(147,'G2'),(148.5,'G2'),(149,'A2'),(151,'F2')]:tm(n,t,.62 if t<136 else .92)
note('troll','C3',137.6,2.4,.3,.98);swell('swell',140,2.4,.7)
arp(120,130,.25,'C3 G3 C4 E4 G4 C5 G4 E4',.42)

# ---- IX. The arithmetic: three steps and the arrival. A major ----
AT=-5.
chord(148,2.05,.26,.42,low='E2',va='G#4 D5',vln='B4 E5');note('troll','E3',148,6.0,.12,.92)
for t,d,lo,tb,hn,va,vl,v in [(150.1,1.28,'F#1','F#2 C#3 A3','C#4 F#4','A4 C#5','F#5 A5',.60),(151.4,1.28,'D2','D3 A3 F#4','D4 A4','A4 D5','F#5 D6',.74),(152.7,1.27,'E2','E3 B3 G#4','E4 B4','B4 E5','G#5 E6',.90)]:chord(t,d,v,v*1.04 if v<.9 else 1.,low=lo,tbn=tb,hn=hn,va=va,vln=vl,tba=lo);hit('bd',t,.55*v);tm({'F#1':'F#2','D2':'D3','E2':'E3'}[lo],t,v)
swell('swell',154,2.6,.8);swell('snr',154,2.6,.35);hit('crash',154,1.1);hit('bd',154,1.2)
chord(154,5.3,1.,.92,low='A1',tbn='A2 E3 A3 C#4',hn='E4 A4 C#5 E5',va='C#5 A4 E5',vln='A5 C#6',vln2='E5 A5',tba='A1');note('troll','A2',154.1,5.1,.7,.98)
line(['vln+12','tp'],154,'A4:1.2',1.);triplet(['tp'],'E5',155.2,'A5',3.2,.98,sp=.19);triplet(['hn'],'E4',155.2,'A4',3.2,.98,sp=.19);line(['vln+12'],155.7,'C#5:.6 E5:2.9',.95,1.);line(['fl+12','ob+12'],155.2,'C#5:1 E5:3.1',.85)
for t,n in [(154,'A2'),(154.4,'E3'),(154.8,'A2'),(159.3,'A2')]:tm(n,t,1.)
hit('bd',159.3,.9)

