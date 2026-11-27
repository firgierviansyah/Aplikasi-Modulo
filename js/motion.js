/* Sentuhan gerak: sorotan kursor pada kartu menu, riak tombol, indikator geser pada tombol segmen. */
(()=>{
const $$=s=>[...document.querySelectorAll(s)];
document.addEventListener('pointermove',e=>{const t=e.target.closest&&e.target.closest('.tile');if(!t)return;const r=t.getBoundingClientRect();t.style.setProperty('--mx',e.clientX-r.left+'px');t.style.setProperty('--my',e.clientY-r.top+'px')});
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('.btn');if(!b)return;const r=b.getBoundingClientRect(),d=Math.max(r.width,r.height)*2,s=document.createElement('span');s.className='rip';s.style.cssText=`width:${d}px;height:${d}px;left:${e.clientX-r.left-d/2}px;top:${e.clientY-r.top-d/2}px`;b.appendChild(s);setTimeout(()=>s.remove(),650)});
function place(seg){const th=seg.querySelector('.thumb'),on=seg.querySelector('button.on');if(!th||!on)return;th.style.left=on.offsetLeft+'px';th.style.width=on.offsetWidth+'px'}
function init(seg){if(seg.querySelector('.thumb'))return;const th=document.createElement('i');th.className='thumb';seg.prepend(th);seg.addEventListener('click',()=>requestAnimationFrame(()=>place(seg)));place(seg)}
const refresh=()=>$$('.seg').forEach(s=>{init(s);place(s)});
new MutationObserver(refresh).observe(document.body,{attributes:true,attributeFilter:['hidden','class'],subtree:true});
addEventListener('resize',refresh);addEventListener('load',refresh);refresh();
})();
