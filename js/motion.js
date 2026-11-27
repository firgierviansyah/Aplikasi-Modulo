/* Gerak ringan: semua dihitung lewat rAF dan hanya memakai transform/opacity. */
(()=>{
const $$=s=>[...document.querySelectorAll(s)],H=document.documentElement,bg=document.getElementById('bg');
const coarse=matchMedia('(pointer:coarse)').matches,c=navigator.connection||{},
 low=(navigator.deviceMemory&&navigator.deviceMemory<=4)||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=4)||c.saveData;
if(coarse||low)H.classList.add('lite');
document.addEventListener('visibilitychange',()=>H.classList.toggle('idle',document.hidden));
let raf=0,ev=null;
if(!coarse)document.addEventListener('pointermove',e=>{ev=e;if(raf)return;raf=requestAnimationFrame(()=>{raf=0;
 const t=ev.target.closest&&ev.target.closest('.tile');if(t){const r=t.getBoundingClientRect();t.style.setProperty('--mx',ev.clientX-r.left+'px');t.style.setProperty('--my',ev.clientY-r.top+'px')}
 if(!low&&bg){bg.style.setProperty('--px',(ev.clientX/innerWidth-.5).toFixed(2));bg.style.setProperty('--py',(ev.clientY/innerHeight-.5).toFixed(2))}})},{passive:true});
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('.btn');if(!b)return;const r=b.getBoundingClientRect(),d=Math.max(r.width,r.height)*2,s=document.createElement('span');s.className='rip';s.style.cssText=`width:${d}px;height:${d}px;left:${e.clientX-r.left-d/2}px;top:${e.clientY-r.top-d/2}px`;b.appendChild(s);setTimeout(()=>s.remove(),650)},{passive:true});
function place(seg){const th=seg.querySelector('.thumb'),on=seg.querySelector('button.on');if(!th||!on||!on.offsetWidth)return;th.style.width=on.offsetWidth+'px';th.style.transform=`translateX(${on.offsetLeft}px)`}
$$('.seg').forEach(seg=>{const th=document.createElement('i');th.className='thumb';seg.prepend(th);
 new MutationObserver(()=>place(seg)).observe(seg,{attributes:true,attributeFilter:['class'],subtree:true});
 if(window.ResizeObserver)new ResizeObserver(()=>place(seg)).observe(seg);place(seg)});
})();
