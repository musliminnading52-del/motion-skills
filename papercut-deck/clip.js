// node clip.js <slide...>  -> clips/NN.mp4 ; bingkai dicipta sekali sahaja bila slide diam, kemudian diulang
const {chromium}=require('playwright'),{spawn,execFileSync:x}=require('child_process'),fs=require('fs');const FPS=30,LEAD=.6,D=__dirname;
const cue=JSON.parse(fs.readFileSync(D+'/'+'cues.json'));
const N=Object.keys(cue).length;
(async()=>{const b=await chromium.launch();for(const i of process.argv.slice(2).map(Number)){
 const f=`${D}/vo/${i}.mp3`,pcm=x('ffmpeg',['-v','error','-i',f,'-ar','15000','-ac','1','-f','s16le','-'],{maxBuffer:1e9}),n=pcm.length/2,dur=n/15000;
 const rms=[];for(let k=0;k<n;k+=2000){let s=0,c=0;for(let j=k;j<Math.min(n,k+2000);j++){s+=pcm.readInt16LE(j*2)**2;c++}rms.push(Math.sqrt(s/c))} // satu nilai setiap 4 bingkai
 const srt=[...rms].sort((a,b)=>a-b),q=p=>srt[Math.floor(srt.length*p)],lo=q(.3),hi=q(.72);
 const total=Math.ceil((LEAD+dur+(i==N?2.2:.9))*FPS),out=total-12;
 const p=await b.newPage({viewport:{width:1920,height:1080}});p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto(`file://${D}/deck.html#${i}`);await p.evaluate(()=>document.fonts.ready);
 await p.evaluate(({i,LEAD,cue,N})=>{document.getElementById('bar').remove();const w=$('#wipe');w.style.zIndex=9;const sty=k=>(slides[k].dataset.wipe||'kiri red').split(' ');const ez=t=>t*t*(3-2*t);
  const L=[['1 1','0deg'],['1 1.007','.25deg'],['1 1.015','-.3deg']],img=slides[cur].querySelector('.who');img.style.transformOrigin='50% 100%';
  window.at=(t,lv,end)=>{const s=cue.filter(c=>t>=c+LEAD-.12).length;if(s!=step){step=s;paint()}
   let busy=false;for(const a of slides[cur].getAnimations({subtree:true})){a._0??=t;a.pause();const e=a.effect.getComputedTiming().endTime,c=(t-a._0)*1000;a.currentTime=Math.min(c,e);if(c<e)busy=true}
   img.style.scale=L[lv][0];img.style.rotate=L[lv][1];
   let k=null,u;if(i>1&&t<.5){k=i-1;u=ez(t/.5);const[d,c]=sty(k),v=W[d];w.className=c;w.style.transform=`translate(${parseInt(v[2])*u}%,${parseInt(v[3])*u}%)`}
   else if(end>=0&&i<N){k=i;u=1-ez(end);const[d,c]=sty(k),v=W[d];w.className=c;w.style.transform=`translate(${parseInt(v[0])*u}%,${parseInt(v[1])*u}%)`}
   w.style.visibility=k===null?'hidden':'visible';if(k!==null){w.firstElementChild.style.setProperty('--t',sheet(k+50));busy=true}
   return [busy,step]}},{i,LEAD,cue:cue[i],N});
 const o=`${D}/clips/${String(i).padStart(2,'0')}.mp4`,ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r',FPS,'-i','-','-i',f,'-filter_complex',`[1]adelay=${LEAD*1000}:all=1,loudnorm=I=-16:TP=-1.5,aresample=48000,apad[a]`,'-map','0:v','-map','[a]','-shortest','-c:v','libx264','-preset','veryfast','-crf','19','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-ac','2','-movflags','+faststart',o],{stdio:['pipe','inherit','inherit']});
 const cache={};let shots=0;for(let k=0;k<total;k++){const t=k/FPS,r=rms[Math.floor((t-LEAD)*FPS/4)]||0,lv=r>hi?2:r>lo?1:0;const [busy,st]=await p.evaluate(([t,l,e])=>at(t,l,e),[t,lv,k>=out?(k-out+1)/12:-1]);
  const key=st+'_'+lv;let buf=busy?null:cache[key];if(!buf){buf=await p.screenshot({type:'jpeg',quality:92});shots++;if(!busy)cache[key]=buf}
  if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r))}
 ff.stdin.end();await new Promise(r=>ff.on('close',r));await p.close();console.log(i,(total/FPS).toFixed(1)+'s',shots,'bingkai')}
await b.close()})()
