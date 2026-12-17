# Original synthesized soundtrack, 30s, 124 BPM (matches the camera beat-pulse in reel.html).
# SFX are placed from events.json = real gameplay events exported from the game (pickups, hits, game over).
import json, os, numpy as np, wave
SR=44100; D=30.0; n=int(SR*D); t=np.arange(n)/SR; bpm=124; beat=60/bpm; out=np.zeros(n); rs=np.random.RandomState(5)
here=os.path.dirname(os.path.abspath(__file__)); ev=json.load(open(os.path.join(here,'events.json')))['events']
def add(sig,start,g=1.0):
    i=int(start*SR)
    if i<0 or i>=n: return
    j=min(n,i+len(sig)); out[i:j]+=sig[:j-i]*g
def kick():
    x=np.arange(int(.3*SR))/SR; f=125*np.exp(-x*24)+46; return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-x*9)*.9
def clap():
    x=np.arange(int(.18*SR))/SR; return rs.randn(len(x))*np.exp(-x*26)*.2
def hat():
    x=np.arange(int(.04*SR))/SR; return rs.randn(len(x))*np.exp(-x*90)*.08
def pluck(fr):
    x=np.arange(int(.3*SR))/SR; return (2*((fr*x)%1)-1)*np.exp(-x*8)*.1+np.sin(2*np.pi*fr*2*x)*np.exp(-x*10)*.05
def ping(fr):
    x=np.arange(int(.16*SR))/SR; return np.sin(2*np.pi*fr*x)*np.exp(-x*22)*.22+np.sin(2*np.pi*fr*2*x)*np.exp(-x*30)*.08
def thud():
    x=np.arange(int(.45*SR))/SR; return np.sin(2*np.pi*np.cumsum(90*np.exp(-x*10)+38)/SR)*np.exp(-x*7)*.9+rs.randn(len(x))*np.exp(-x*18)*.25
def over():
    x=np.arange(int(1.4*SR))/SR; f=440*np.exp(-x*1.6)+60; return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-x*2.2)*.6
def whoosh(d=.7):
    x=np.arange(int(d*SR))/SR; return rs.randn(len(x))*np.sin(np.pi*x/d)**2*.12
chords=[[110,130.8,164.8],[87.3,110,130.8],[130.8,164.8,196],[98,123.5,146.8]]   # Am F C G
bar=4*beat
for b in range(int(D/bar)+1):
    s=b*bar
    if s>=D: break
    c=chords[b%4]; x=np.arange(int(min(bar,D-s)*SR))/SR; env=np.minimum(1,x/.2)*np.minimum(1,(bar-x)/.3)
    add(sum(np.sin(2*np.pi*f*2*x)+.4*np.sin(2*np.pi*f*2*1.005*x) for f in c)*.035*env,s); add(np.sin(2*np.pi*c[0]*x)*.25*env,s)
DEATH=max([e['t'] for e in ev if e['type']=='over']+[22.6])
for k in range(int(D/beat)):
    s=k*beat; c=chords[(k//4)%4]
    if s<DEATH-.05 and s>=2.8: add(kick(),s); add(hat(),s+beat/2)
    if s<DEATH-.05 and s>=2.8 and k%4 in(1,3): add(clap(),s)
    if 7<=s<DEATH-.05: add(pluck(c[k%3]*4),s); add(pluck(c[(k+1)%3]*8),s+beat/2,.6)
# real gameplay SFX
stars=[e for e in ev if e['type']=='star']; 
for i,e in enumerate(stars): add(ping([660,784,880,988,1175][i%5]),e['t'],.9)
def chime():
    x=np.arange(int(.5*SR))/SR; return (np.sin(2*np.pi*784*x)+np.sin(2*np.pi*1175*x)*.7+np.sin(2*np.pi*1568*x)*.4)*np.exp(-x*7)*.16
def sweep():
    x=np.arange(int(.7*SR))/SR; f=300+900*(x/.7)**2; return np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*x/.7)*.2
for e in ev:
    if e['type'].startswith('pup') or e['type']=='shield': add(chime(),e['t'])
    if e['type']=='level': add(sweep(),e['t'])
    if e['type']=='hit': add(thud(),e['t'])
    if e['type']=='over': add(over(),e['t']+.02,1.0)
for tt in (2.8,7.0,13.0,18.1,26.5): add(whoosh(),tt-.35)
x=np.arange(int(2.8*SR))/SR; add(rs.randn(len(x))*(x/2.8)**2*.07,0)
add(kick()*1.1,2.8); 
# comeback beat for the CTA after game over
for k in range(int(DEATH/beat)+1,int(D/beat)):
    s=k*beat
    if s>=26.5: add(kick(),s); add(hat(),s+beat/2)
out/=np.max(np.abs(out))*1.1; out*=np.minimum(1,(D-t)/1.2)
w=wave.open('music.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype(np.int16).tobytes()); w.close()
