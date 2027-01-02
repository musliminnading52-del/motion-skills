# frasa yang mencetuskan setiap langkah klik; masa diambil daripada suara melalui stt.py
import os,json,re,sys,difflib
C={int(k):v for k,v in json.load(open('phrases.json')).items()}
N=lambda x:re.sub(r'\W','',x.lower())
def cues(i):
    T=' '.join(json.load(open('vo.json'))[str(i)]).split(); W=json.load(open(next(f for f in (f'vo/{i}.json',f'vo/{i}.stt') if os.path.exists(f)))); a=[N(x) for x in T]; b=[N(x[0]) for x in W]
    # jangkar: perkataan sama dalam skrip & rakaman; antara jangkar, interpolasi
    pts=[(-1,0.0)]+[(m.a+k,W[m.b+k][1]) for m in difflib.SequenceMatcher(None,a,b,False).get_matching_blocks() for k in range(m.size)]+[(len(T),W[-1][2])]
    out=[]; pos=0
    for c in C[i]:
        c=c.split(); j=next(j for j in range(pos,len(T)) if T[j:j+len(c)]==c or (T[j:j+len(c)-1]==c[:-1] and T[j+len(c)-1].startswith(c[-1]))); pos=j+1
        lo=max(p for p in pts if p[0]<=j); hi=min(p for p in pts if p[0]>=j)
        out.append(round(lo[1] if lo[0]==hi[0] else lo[1]+(hi[1]-lo[1])*(j-lo[0])/(hi[0]-lo[0]),2))
    assert out==sorted(out); return out
if __name__=='__main__':
    R={i:cues(i) for i in map(int,sys.argv[1:])}; print(json.dumps(R)); json.dump(R,open('cues.json','w'))
