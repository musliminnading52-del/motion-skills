import sys,json,subprocess,numpy as np
from faster_whisper import WhisperModel
m=WhisperModel('small',compute_type='int8',device='cpu',cpu_threads=2)
for f in sys.argv[1:]:
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ar','16000','-ac','1','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
    s,_=m.transcribe(a,language='ms',word_timestamps=True,beam_size=3); W=[[w.word.strip(),round(float(w.start),2),round(float(w.end),2)] for x in s for w in x.words]
    json.dump(W,open(f.rsplit('.',1)[0]+'.stt','w'),ensure_ascii=False); print(f,round(len(a)/16000,1),'s:',' '.join(w[0] for w in W),flush=True)
