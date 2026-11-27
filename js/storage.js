/* Profil, riwayat, statistik. Lokal selalu; bila akun cloud, disinkronkan ke tabel user_data (lihat README). */
const Store=(()=>{
const g=(k,d)=>{try{return JSON.parse(localStorage.getItem('mlens:'+k))??d}catch{return d}},s=(k,v)=>{try{localStorage.setItem('mlens:'+k,JSON.stringify(v))}catch{window.dispatchEvent(new Event('mlens:quota'))}};
const cl=id=>id!=='guest'&&Auth.client();let tm;
function push(id){const c=cl(id);if(!c)return;clearTimeout(tm);
 tm=setTimeout(()=>c.from('user_data').upsert({id,profile:g('p:'+id,null),history:g('h:'+id,[]),updated_at:new Date().toISOString()}).then(()=>{},()=>{}),800)}
return{
 async pull(id){const c=cl(id);if(!c)return;try{const{data}=await c.from('user_data').select('profile,history').eq('id',id).maybeSingle();
  if(data){if(data.profile)s('p:'+id,data.profile);if(data.history)s('h:'+id,data.history)}}catch{}},
 profile:(id,name)=>g('p:'+id,{name,avatar:'🦚',theme:'batik',stats:{score:0,solved:0}}),
 saveProfile(id,p){s('p:'+id,p);push(id)},
 history:id=>g('h:'+id,[]),
 addHistory(id,h){const a=g('h:'+id,[]);a.unshift(h);s('h:'+id,a.slice(0,100));push(id)},
 clearHistory(id){s('h:'+id,[]);push(id)},
 theme:t=>t?localStorage.setItem('mlens:theme',t):localStorage.getItem('mlens:theme')||'batik'};
})();
