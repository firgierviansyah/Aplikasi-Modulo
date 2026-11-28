/* Profil, riwayat, statistik. Selalu disimpan lokal dulu (cepat dan tahan offline). Untuk akun online, disinkronkan
   ke tabel public.profiles (satu baris per pengguna). Tamu hanya lokal. Perubahan yang belum terkirim ditandai 'dirty'
   dan dikirim ulang saat berikutnya (otomatis saat kembali online). */
const Store=(()=>{
const g=(k,d)=>{try{return JSON.parse(localStorage.getItem('mlens:'+k))??d}catch{return d}},
 s=(k,v)=>{try{localStorage.setItem('mlens:'+k,JSON.stringify(v))}catch{window.dispatchEvent(new Event('mlens:quota'))}},
 rm=k=>{try{localStorage.removeItem('mlens:'+k)}catch{}};
const cl=id=>id&&id!=='guest'&&Auth.client();let tm,cur=null,state='local',who={};
const set=x=>{state=x;window.dispatchEvent(new Event('mlens:sync'))};
const est=sc=>{let n=0,c=0;while(c<sc&&n<5000){c+=10*(1+Math.floor(n/3));n++}return n};
const def=(id,name)=>({name,avatar:'c0',theme:localStorage.getItem('mlens:theme')||'batik',mode:document.documentElement.dataset.mode||'dark',stats:{score:0,solved:0}});
const toRow=id=>{const p=g('p:'+id,null)||{},h=g('h:'+id,[]),sc=(p.stats&&p.stats.score)||0;
 return{id,email:who.email||null,display_name:p.name||who.name||null,avatar_url:p.avatar||null,theme_color:p.theme||'batik',
  color_mode:p.mode||document.documentElement.dataset.mode||'dark',rank_title:window.mlensRank?mlensRank(sc):null,challenge_score:sc,
  history:{v:1,solved:(p.stats&&p.stats.solved)||0,items:h},updated_at:new Date().toISOString()}};
const fromRow=(r,name)=>{const h=r.history,items=Array.isArray(h)?h:(h&&h.items)||[],sc=r.challenge_score||0,
 sv=(h&&!Array.isArray(h)&&h.solved!=null)?h.solved:est(sc);
 return{p:{name:r.display_name||name,avatar:r.avatar_url||'c0',theme:r.theme_color||'batik',mode:r.color_mode||undefined,stats:{score:sc,solved:sv}},h:items.slice(0,100)}};
async function flush(id){const c=cl(id);if(!c||!g('dirty:'+id,false))return;
 try{const{error}=await c.from('profiles').upsert(toRow(id));if(error)throw error;rm('dirty:'+id);set('synced')}
 catch(e){set(navigator.onLine===false?'offline':'error:'+((e&&e.message)||'gagal'))}}
function push(id){if(!cl(id))return;s('dirty:'+id,true);clearTimeout(tm);tm=setTimeout(()=>flush(id),800)}
addEventListener('online',()=>cur&&flush(cur));
return{
 async pull(id,u){who=u||{};cur=id;const c=cl(id);if(!c)return;set('syncing');
  try{if(g('dirty:'+id,false)){await flush(id);return}
   const{data,error}=await c.from('profiles').select('*').eq('id',id).maybeSingle();if(error)throw error;
   if(data){const x=fromRow(data,who.name);s('p:'+id,x.p);s('h:'+id,x.h);set('synced')}
   else{if(!g('p:'+id,null))s('p:'+id,def(id,who.name));s('dirty:'+id,true);await flush(id)}}
  catch(e){set(navigator.onLine===false?'offline':'error:'+((e&&e.message)||'gagal'))}},
 profile:(id,name)=>g('p:'+id,null)||def(id,name),
 saveProfile(id,p){s('p:'+id,p);push(id)},
 history:id=>g('h:'+id,[]),
 addHistory(id,h){const a=g('h:'+id,[]);a.unshift(h);s('h:'+id,a.slice(0,100));push(id)},
 clearHistory(id){s('h:'+id,[]);push(id)},
 forget(id){if(id&&id!=='guest'&&!g('dirty:'+id,false)){rm('p:'+id);rm('h:'+id)}state='local'},
 label(){if(state==='synced')return'Tersinkron ke akun Anda. Data tersedia di semua perangkat.';if(state==='syncing')return'Menyinkronkan data akun…';
  if(state==='offline')return'Sedang offline. Perubahan disimpan di perangkat dan dikirim saat online.';
  if(state.startsWith('error'))return'Belum bisa menyinkronkan ('+state.slice(6)+'). Data tetap aman di perangkat. Cek kebijakan RLS di README.';
  return'Data tersimpan di perangkat ini.'},
 theme:t=>t?localStorage.setItem('mlens:theme',t):localStorage.getItem('mlens:theme')||'batik'};
})();
