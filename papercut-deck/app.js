// Kertas koyak: tepi atas/bawah bergerigi, seeded supaya setiap kali sama
const rnd=s=>()=>(s=(s*16807)%2147483647)/2147483647;
function torn(seed,amp=9,n=46){const r=rnd(seed*991+7),a=[],b=[];for(let i=0;i<=n;i++){const x=(i/n*100).toFixed(2);a.push(`${x}% ${(r()*amp).toFixed(1)}px`);b.unshift(`${x}% calc(100% - ${(r()*amp).toFixed(1)}px)`)}return`polygon(${a.concat(b)})`}
// helaian transition: koyak keempat-empat sisi
function sheet(seed,m=46,n=34){const r=rnd(seed*991+7),p=[];for(let k=0;k<4;k++)for(let i=0;i<n;i++){const a=(i/n*100).toFixed(1)+'%',z=100-i/n*100+'%',d=(r()*m).toFixed(1),q=`calc(100% - ${d}px)`;p.push([`${a} ${d}px`,`${q} ${a}`,`${z} ${q}`,`${d}px ${z}`][k])}return`polygon(${p})`}
const PAL={red:['#F3B9BF','#DE5866','#C40018','#A00014'],ink:['#F3B9BF','#C40018','#3A2A2E','#17161A'],soft:['#fff','#FBE4E6','#F3B9BF','#E68A95'],full:['#AE0015','#970012','#7F000F','#65000B']};
const slides=[...document.querySelectorAll('.slide')],$=q=>document.querySelector(q);
slides.forEach((s,k)=>{const r=rnd(k*37+11),pal=PAL[s.dataset.pal||'red'],x0=s.dataset.pal=='full'?1060:1330;
 const ph=r()*6;let g='';pal.forEach((c,i)=>{const x=x0+i*78;let d=`M1990 -30 L${x} -30`;
  for(let y=0;y<=1140;y+=20)d+=` L${(x+46*Math.sin(y/190+ph+i*.75)+20*Math.sin(y/83+i*1.9)).toFixed(1)} ${y}`;g+=`<path style="--d:${i}" fill="${c}" d="${d} L1990 1140Z"/>`});
 s.insertAdjacentHTML('afterbegin',`<svg class="layers" viewBox="0 0 1920 1080" aria-hidden="true">${g}</svg><div class="tex"></div>`);
 s.insertAdjacentHTML('beforeend',`<div class="foot" ${s.dataset.pal=='full'?'style="color:#fff"':''}><span>Muslimin · LG Subscribe | Pioneer Management</span><span>${s.dataset.src}</span><span>${k+1} / ${slides.length}</span></div>`);
 s.querySelectorAll('.ban').forEach((b,i)=>b.style.setProperty('--t',torn(k*9+i+3)))});
let cur=0,step=0,busy=false;const max=s=>Math.max(0,...[...s.querySelectorAll('[data-s]')].map(e=>+e.dataset.s));
function paint(){slides.forEach((s,i)=>s.classList.toggle('on',i==cur));slides[cur].querySelectorAll('[data-s]').forEach(e=>e.classList.toggle('in',+e.dataset.s<=step));
 $('#notes').innerHTML=`<b>Slide ${cur+1}: skrip Muslimin</b><br>`+slides[cur].querySelector('aside').innerHTML;history.replaceState(0,'','#'+(cur+1))}
const W={kiri:['100%','0','-100%','0'],kanan:['-100%','0','100%','0'],atas:['0','100%','0','-100%'],bawah:['0','-100%','0','100%']};
function go(n,st=0){if(n<0||n>=slides.length||busy)return;const [k,c]=(slides[n].dataset.wipe||'kiri red').split(' '),w=$('#wipe'),[a,b,x,y]=W[k];
 if(matchMedia('(prefers-reduced-motion:reduce)').matches){cur=n;step=st;return paint()}
 busy=true;w.className=c;w.firstElementChild.style.setProperty('--t',sheet(n+50));w.style.visibility='visible';
 w.animate([{transform:`translate(${a},${b})`},{transform:'none',offset:.45},{transform:'none',offset:.55},{transform:`translate(${x},${y})`}],{duration:900,easing:'cubic-bezier(.6,0,.3,1)'}).onfinish=()=>{w.style.visibility='hidden';busy=false};
 setTimeout(()=>{cur=n;step=st;paint()},440)}
function next(){if(busy)return;if(step<max(slides[cur])){step++;paint()}else go(cur+1)}
function prev(){if(busy)return;if(step>0){step--;paint()}else if(cur)go(cur-1,max(slides[cur-1]))}
const notes=()=>$('#notes').classList.toggle('on'),full=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
addEventListener('keydown',e=>{if(e.target.tagName=='BUTTON'&&(e.key==' '||e.key=='Enter'))return;const f={ArrowRight:next,PageDown:next,' ':next,ArrowLeft:prev,PageUp:prev,n:notes,N:notes,f:full,F:full}[e.key];if(f){e.preventDefault();f()}});
$('#stage').addEventListener('click',e=>e.clientX<innerWidth*.25?prev():next());
$('#bk').onclick=prev;$('#nx').onclick=next;$('#nt').onclick=notes;$('#fs').onclick=full;
const fit=()=>{const k=Math.min(innerWidth/1920,innerHeight/1080);$('#stage').style.transform=`scale(${k}) translate(-50%,-50%)`};addEventListener('resize',fit);fit();
cur=Math.min(slides.length-1,Math.max(0,(parseInt(location.hash.slice(1))||1)-1));paint();
