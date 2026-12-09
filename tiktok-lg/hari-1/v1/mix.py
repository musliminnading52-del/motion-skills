import numpy as np, wave, subprocess, os
SR=44100; DUR=53.0; N=int(SR*DUR)
rng=np.random.default_rng(7)
def t(n): return np.arange(n)/SR
def env(n,a=.005,d=.2):
    x=t(n); return np.minimum(x/a,1)*np.exp(-x/d)
def add(buf,sig,at,g=1.0):
    i=int(at*SR); j=min(i+len(sig),len(buf))
    if i<len(buf): buf[i:j]+=sig[:j-i]*g
mus=np.zeros(N); sfx=np.zeros(N)
# lo-fi bed: 84 bpm, Am - F - C - G pads + soft kick/hat + bass
bpm=84; beat=60/bpm
chords=[(57,60,64),(53,57,60),(48,52,55),(55,59,62)]
f=lambda m:440*2**((m-69)/12)
bars=int(DUR/(beat*4))+1
for b in range(bars):
    c=chords[b%4]; at=b*beat*4; n=int(beat*4*SR); x=t(n)
    pad=sum(np.sin(2*np.pi*f(m)*x)+0.4*np.sin(2*np.pi*f(m)*2*x+0.3) for m in c)
    pe=np.minimum(x/.4,1)*np.minimum((beat*4-x)/.5,1)
    add(mus,pad*pe*0.05,at)
    bass=np.sin(2*np.pi*f(c[0]-12)*x)*env(n,.01,1.2)
    add(mus,bass*0.18,at)
    for k in range(4):
        a=at+k*beat; n2=int(.25*SR); x2=t(n2)
        kick=np.sin(2*np.pi*(55+90*np.exp(-x2*30))*x2)*env(n2,.001,.12)
        if k in(0,2): add(mus,kick*0.35,a)
        h=rng.standard_normal(int(.05*SR))*env(int(.05*SR),.001,.02)
        add(mus,h*0.05,a+beat/2)
        if k in(1,3): add(mus,rng.standard_normal(int(.15*SR))*env(int(.15*SR),.001,.05)*0.07,a)
# simple lowpass for lo-fi warmth
k=np.ones(6)/6; mus=np.convolve(mus,k,'same')
def knock(at):
    n=int(.18*SR); x=t(n); add(sfx,(np.sin(2*np.pi*150*x)+0.5*np.sin(2*np.pi*310*x))*env(n,.001,.04)*0.9,at)
for a in (18.55,19.0,39.5,39.95,44.0,44.45): knock(a)
def whoosh(at,d=.45):
    n=int(d*SR); x=t(n); nz=rng.standard_normal(n)
    nz=np.convolve(nz,np.ones(40)/40,'same'); e=np.sin(np.pi*x/d)**2
    add(sfx,nz*e*3.0,at-d*.5)
for a in (5.0,15.4,28.2,34.2,43.4): whoosh(a)
def thud(at): 
    n=int(.35*SR); x=t(n); add(sfx,np.sin(2*np.pi*(70-30*x)*x)*env(n,.002,.12)*0.8,at)
thud(15.0)
def shimmer(at):
    n=int(1.0*SR); x=t(n)
    s=sum(np.sin(2*np.pi*f(m)*x) for m in (84,88,91,96))*env(n,.01,.5)
    add(sfx,s*0.08,at)
shimmer(21.2); shimmer(44.75)
def pop(at):
    n=int(.2*SR); add(sfx,rng.standard_normal(n)*env(n,.001,.03)*0.6,at)
    n=int(.6*SR); x=t(n); add(sfx,sum(np.sin(2*np.pi*f(m)*x) for m in(72,76,79,84))*env(n,.01,.25)*0.07,at)
pop(46.4)
def blip(at,m):
    n=int(.2*SR); x=t(n); add(sfx,np.sin(2*np.pi*f(m)*x)*env(n,.002,.1)*0.25,at)
blip(37.0,76); blip(39.3,79)
# cold-air hiss s2
n=int(10*SR); h=np.convolve(rng.standard_normal(n),np.ones(8)/8,'same')*0.025
h*=np.minimum(t(n)/1,1)*np.minimum((10-t(n))/1,1); add(sfx,h,5.5)
# fridge hum
x=t(N); hum=np.sin(2*np.pi*60*x)*0.012; sfx+=hum
# duck music under VO
vo=np.zeros(N); segs=[('vo1_hook',.3),('vo2_masalah',5.3),('vo3_reveal',15.7),('vo4b',28.4),('vo6_outro',46.4),('vo5_kuiz',34.6)]
for nm,at in segs:
    out=f'audio/{nm}.wav'
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'audio/{nm}.mp3','-ar',str(SR),'-ac','1',out],check=True)
    w=wave.open(out); d=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768; add(vo,d,at)
duck=np.ones(N); m=np.abs(vo)>0.01; m=np.convolve(m,np.ones(int(.3*SR))/(.3*SR),'same')>0.05
duck=np.where(m,0.45,1.0); duck=np.convolve(duck,np.ones(2000)/2000,'same')
mix=vo*1.0+mus*duck*0.9+sfx*0.9
mix/= max(1,np.abs(mix).max()*1.05)
pcm=(mix*32767).astype(np.int16)
w=wave.open('audio/mix_raw.wav','w'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes()); w.close()
