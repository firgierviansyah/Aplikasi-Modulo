(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const ico=(n,c='')=>`<svg class="i ${c}"><use href="#${n}"/></svg>`;
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),3000)};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const GR=['#2f6bff,#38bdf8','#7c5cff,#67e8f9','#10b981,#99f6e4','#ea580c,#fcd34d','#db2777,#fda4af','#0f766e,#a3e635'],THEMES={batik:'Batik Biru',senja:'Senja',mint:'Mint',malam:'Malam Indigo'};
window.mlensRank=sc=>RANKS[rankOf(sc)][0];const RANKS=[['Pemula',0],['Detektif',100],['Ahli Modulo',300],['Maestro',600]],rankOf=s=>RANKS.reduce((a,r,i)=>s>=r[1]?i:a,0);
const MENU=[
 {id:'check',ic:'i-check',t:'Periksa Kode',d:'Ketik, pindai dengan kamera, atau unggah gambar barcode.',k:'verifikasi ean isbn luhn manual kartu kamera scan pindai unggah foto',c:'Periksa'},
 {id:'forge',ic:'i-forge',t:'Hitung Digit Pemeriksa',d:'Cari digit pemeriksa dari digit awal.',k:'buat generator digit cek forge',c:'Buat'},
 {id:'chal',ic:'i-trophy',t:'Tantangan',d:'Misi bervariasi dengan skor, level, dan badge.',k:'game level skor badge kuis misi',c:'Belajar'},
 {id:'learn',ic:'i-book',t:'Rumus & Konsep',d:'Cara kerja modulo 10, modulo 11, dan Luhn.',k:'belajar teori bilangan kongruensi materi',c:'Belajar'},
 {id:'hist',ic:'i-hist',t:'Riwayat',d:'Pemeriksaan terakhir dan statistiknya.',k:'history statistik',c:'Akun'},
 {id:'acct',ic:'i-user',t:'Akun & Tampilan',d:'Nama, foto profil, tema warna, dan status akun.',k:'profil avatar foto tema akun cloud',c:'Akun'},
 {id:'about',ic:'i-info',t:'Tentang',d:'Mengenal ModuloLens dan tim pembuatnya.',k:'tentang tim anggota kelompok nim kampus untirta fkip',c:'Info'}];
const CATS=['Semua','Periksa','Buat','Belajar','Akun','Info'];
const SLIDES=[['i-check','Periksa kode','Ketik, tempel, atau pindai EAN-13, ISBN, dan nomor kartu. Langkah hitungnya tampil rapi dan bernomor.'],['i-cam','Pindai dengan kamera','Arahkan kamera ke barcode atau unggah fotonya. Kamera bisa dipakai berulang kali.'],['i-xray','Telusuri kesalahan','Kode tidak valid? Lihat sisa modulonya, digit pemeriksa yang seharusnya, dan dugaan salah ketik.'],['i-trophy','Tantangan dan profil','Selesaikan misi, kumpulkan skor dan badge, lalu atur foto serta tema sesuka Anda.']];
let user,prof,lastType='ean13',cat='Semua',mode='in',method='type',camOn=false,pend=null;
const level=()=>1+Math.floor(prof.stats.solved/3);
const type=()=>$('#type').value=='auto'?lastType:$('#type').value;
const theme=t=>document.documentElement.dataset.theme=t;
const setMode=m=>{document.documentElement.dataset.mode=m;try{localStorage.setItem('mlens:mode',m)}catch{}};setMode((()=>{try{return localStorage.getItem('mlens:mode')}catch{}})()||'dark');
const av=(a,el,name)=>{if(a&&a.startsWith('data:'))el.innerHTML=`<img src="${a}" alt="Foto profil">`;else{const k=/^c\d$/.test(a)?+a[1]:0;el.innerHTML=`<span class="mono" style="background:linear-gradient(135deg,${GR[k]})">${((name||'?').trim()[0]||'?').toUpperCase()}</span>`}};

/* ---------- Intro ---------- */
function intro(force){const el=$('#intro');let i=0;clearTimeout(intro.t);el.hidden=false;$('#iWel').hidden=false;$('#iSlides').hidden=true;
 $('#iTitle').innerHTML=[...'ModuloLens'].map((c,k)=>`<span style="animation-delay:${.6+k*.07}s">${c}</span>`).join('');
 const done=()=>{clearTimeout(intro.t);localStorage.setItem('mlens:intro','1');el.hidden=true};
 const slide=()=>{const[s,t,d]=SLIDES[i];$('#iCard').innerHTML=`<div class="ic">${ico(s)}</div><h2>${t}</h2><p>${d}</p>`;$('#iDots').innerHTML=SLIDES.map((_,k)=>`<i class="${k==i?'on':''}"></i>`).join('');$('#iNext').textContent=i==SLIDES.length-1?'Mulai':'Lanjut'};
 $('#iSkip').onclick=done;$('#iNext').onclick=()=>{if(++i>=SLIDES.length)return done();slide()};
 intro.t=setTimeout(()=>{if(!force&&localStorage.getItem('mlens:intro'))return done();$('#iWel').hidden=true;$('#iSlides').hidden=false;slide()},2600)}

/* ---------- Masuk & keluar ---------- */
function showAuth(){cur=null;Scan.stop();$('#app').hidden=true;$('#auth').hidden=false;theme(Store.theme());location.hash=''}
async function enter(u){user=u;if(!u.guest)await Store.pull(u.id,u);prof=Store.profile(u.id,u.name);$('#auth').hidden=true;$('#app').hidden=false;theme(prof.theme);Store.theme(prof.theme);if(prof.mode)setMode(prof.mode);head();idle();buildHub();go('hub')}
$('#aMode').textContent=Auth.mode=='cloud'?'Akun online aktif':'Mode demo: akun tersimpan di perangkat ini';$('#aGoogle').hidden=!Auth.google;$('#aGoogle').onclick=()=>{$('#aGoogle').textContent='Mengalihkan ke Google…';Auth.google_().catch(e=>{$('#aGoogle').textContent='Lanjutkan dengan Google';toast(e.message)})};
$$('.seg button[data-m]').forEach(b=>b.onclick=()=>{mode=b.dataset.m;$$('.seg button[data-m]').forEach(x=>x.classList.toggle('on',x==b));$('#aName').hidden=mode=='in';$('#aGo').textContent=mode=='in'?'Masuk':'Buat akun'});
$('#aGo').onclick=async()=>{try{enter(mode=='in'?await Auth.login($('#aEmail').value,$('#aPass').value):await Auth.register($('#aName').value,$('#aEmail').value,$('#aPass').value))}catch(e){toast(e.message)}};
$('#aGuest').onclick=()=>enter(Auth.guest());$('#aTour').onclick=()=>intro(true);
$('#logout').onclick=async()=>{await Scan.stop();const id=user&&user.id;user=prof=null;await Auth.logout();Store.forget(id);showAuth();toast('Anda sudah keluar.')};
Auth.onOut(()=>{if(user&&!user.guest){user=prof=null;showAuth();toast('Sesi berakhir. Silakan masuk lagi.')}});
addEventListener('mlens:sync',()=>{const e=$('#aCloud');if(e&&user&&!user.guest&&Auth.mode=='cloud')e.textContent=Store.label()});

/* ---------- Hub & navigasi ---------- */
function buildHub(){$('#hello').textContent=`Halo, ${prof.name}. Mau periksa apa hari ini?`;$('#chips').innerHTML=CATS.map(c=>`<button class="${c==cat?'on':''}">${c}</button>`).join('');
 $$('#chips button').forEach(b=>b.onclick=()=>{cat=b.textContent;buildHub()});
 const q=$('#q').value.trim().toLowerCase(),l=MENU.filter(m=>(cat=='Semua'||m.c==cat)&&(!q||(m.t+' '+m.d+' '+m.k).toLowerCase().includes(q)));
 $('#hubGrid').innerHTML=l.length?l.map((m,n)=>`<button class="tile" data-id="${m.id}" style="--n:${n}"><span class="ic">${ico(m.ic)}</span><b>${m.t}</b><small>${m.d}</small></button>`).join(''):'<div class="empty">Tidak ada menu yang cocok. Coba kata lain, misalnya kartu, ISBN, atau kamera.</div>';
 $$('.tile').forEach(t=>t.onclick=()=>go(t.dataset.id))}
$('#q').oninput=buildHub;$('#q').onkeydown=e=>{if(e.key=='Enter'){const t=$('.tile');if(t)t.click()}};
let cur=null;const RM=matchMedia('(prefers-reduced-motion:reduce)');
function nav(id,cb){const run=()=>{show(id);cb&&cb()};if(id===cur&&id!=='hub'){cb&&cb();return}cur=id;if(document.startViewTransition&&!RM.matches&&!document.hidden){document.documentElement.classList.add('vt');const t=document.startViewTransition(run);setTimeout(()=>{try{t.skipTransition()}catch{}},800)}else run()}
function go(id,cb){if(location.hash.slice(1)!=id)location.hash=id;nav(id,cb)}
function show(id){if(!user)return;clearTimeout(verify.t);id=MENU.some(m=>m.id==id)?id:'hub';if(id=='learn'&&$('#lImpl')){$('#lImpl').hidden=true;$('#lSum').hidden=false}Scan.stop();camOn=false;
 $$('.screen').forEach(s=>s.classList.toggle('on',s.id=='s-'+id));$('#back').hidden=id=='hub';$('#ttl').textContent=id=='hub'?'ModuloLens':MENU.find(m=>m.id==id).t;window.scrollTo(0,0);
 if(id=='hub')buildHub();if(id=='check')setMethod(method);if(id=='chal')renderChal();if(id=='hist')renderHist();if(id=='acct')renderAcct(true)}
window.addEventListener('hashchange',()=>{const h=location.hash.slice(1)||'hub';if(h!==cur)nav(h)});
$('#back').onclick=()=>go('hub');$('#brand').onclick=()=>go('hub');
document.addEventListener('keydown',e=>{if(!user||e.isComposing||(e.target.closest&&e.target.closest('input,textarea,select,[contenteditable]')))return;if(e.key=='Escape'&&!$('#back').hidden)go('hub');
 if(e.key=='/'&&$('#s-hub').classList.contains('on')&&document.activeElement.tagName!='INPUT'){e.preventDefault();$('#q').focus()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&camOn){Scan.stop();camOn=false;camUi('Kamera dihentikan karena halaman disembunyikan. Tekan Buka kamera untuk melanjutkan.','info','Buka kamera')}});

function head(){av(prof.avatar,$('#hAv'),prof.name);$('#hName').textContent=prof.name}

/* ---------- Panggung 3D ---------- */
const bars=c=>[...c].map(x=>{const d=x=='X'?10:+x;return`<s style="width:${1+d%3}px;margin-right:${1+(d+1)%3}px"></s><s style="width:${1+(d*2)%3}px;margin-right:${2+d%2}px"></s>`}).join('');
function stage(c,t,scan){$('#stage').innerHTML=t=='luhn'
 ?`<div class="tilt cc"><svg class="mini"><use href="#logo"/></svg><i class="chip"></i><div class="ccn">${c.replace(/(.{4})/g,'$1 ').trim()}</div><span>ModuloLens · Kartu Uji</span><b class="laser"></b></div>`
 :`<div class="tilt bc"><div class="bars">${bars(c)}</div><div class="num">${c}</div><b class="laser"></b></div>`;$('#stage').classList.toggle('scanning',!!scan)}
$('#stage').addEventListener('mousemove',e=>{const r=e.currentTarget.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5,t=$('#stage .tilt');if(t)t.style.transform=`rotateY(${x*20}deg) rotateX(${-y*16}deg)`});
$('#stage').addEventListener('mouseleave',()=>{const t=$('#stage .tilt');if(t)t.style.transform=''});
function idle(){stage('4006381333931','ean13');$('#out').innerHTML='<p class="mut">Hasil dan langkah hitung akan muncul di sini setelah kode diperiksa.</p>';$('#again').hidden=true}

/* ---------- Periksa Kode: ketik, kamera, gambar ---------- */
function setMethod(k){method=k;Scan.stop();camOn=false;$$('#mSeg button').forEach(b=>b.classList.toggle('on',b.dataset.k==k));
 ['type','cam','img'].forEach(x=>$('#m-'+x).hidden=x!=k);camUi('Kamera belum aktif.','','Buka kamera');$('#camSim').hidden=true;$('#imgSt').textContent=''}
$$('#mSeg button').forEach(b=>b.onclick=()=>setMethod(b.dataset.k));
function verify(code){const r=Algo.analyze(code??$('#code').value,$('#type').value);if(r.err)return toast(r.err);
 lastType=r.t;$('#again').hidden=true;stage(r.c,r.t,true);$('#out').innerHTML='<p class="mut">Memeriksa kode…</p>';
 clearTimeout(verify.t);verify.t=setTimeout(()=>{stage(r.c,r.t);render(r);$('#again').hidden=false;Store.addHistory(user.id,{code:r.c,type:r.name,t:r.t,valid:r.valid,at:Date.now()});$('#out').scrollIntoView({behavior:'smooth',block:'start'})},900)}
function render(r){
 const bad=new Set();if(!r.valid)r.swaps.forEach(i=>{bad.add(i);bad.add(i+1)});
 const dg=[...r.c].map((x,i)=>`<i style="--d:${i*70}ms" class="${bad.has(i)?'bad':''}${i==r.n-1?' chk':''}">${x}</i>`).join('');
 const rule={ean13:'Digit diberi bobot 1 dan 3 secara bergantian dari kiri.',isbn13:'Digit diberi bobot 1 dan 3 secara bergantian dari kiri.',isbn10:'Digit diberi bobot 10 sampai 1 dari kiri. Huruf X bernilai 10.',luhn:'Dari kanan, digit pemeriksa berbobot 1, lalu bobot 2 dan 1 bergantian.'}[r.t];
 const c1=r.d.map((_,i)=>`<div class="cell"><span>posisi ${i+1}</span><strong>${r.c[i]}</strong><em>bobot ${r.w[i]}</em></div>`).join('');
 const c2=r.d.map((x,i)=>`<div class="cell"><span>${x}×${r.w[i]}</span><strong>${r.terms[i]}</strong></div>`).join('');
 const sw=r.swaps.length?`<p>Dua digit yang bersebelahan mungkin tertukar, yaitu posisi ${r.swaps.map(i=>`${i+1} dan ${i+2}`).join(' atau ')} (ditandai merah).</p>`:'';
 const fx=r.fixes.slice().reverse().slice(0,3).map(x=>`posisi ${x.i+1} diganti dari ${x.from} menjadi ${x.to}`).join('; ');
 const why=r.valid
  ?`<div class="why ok"><b>Mengapa VALID</b><p>Total ${r.sum} habis dibagi ${r.m} dan sisanya 0. Artinya digit pemeriksa "${r.actual}" cocok dengan digit lainnya, jadi kode ini lolos pemeriksaan salah ketik.</p><p class="mut">Catatan: valid secara hitungan belum tentu berarti produk, buku, atau kartunya benar-benar terdaftar.</p></div>`
  :`<div class="why no"><b>Mengapa TIDAK VALID</b><p>Total ${r.sum} dibagi ${r.m} bersisa ${r.res}, padahal kode yang benar harus bersisa 0. Digit pemeriksa seharusnya "${r.exp}", tetapi tertulis "${r.actual}".</p>${sw}${r.fixes.length?`<p>Jika hanya satu digit yang salah, contoh perbaikannya: ${fx}. Satu digit pemeriksa tidak cukup untuk memastikan posisi yang salah.</p>`:''}${!r.swaps.length&&!r.fixes.length?'<p>Kesalahannya kemungkinan lebih dari satu digit, atau kode ini bukan jenis yang dipilih.</p>':''}</div>`;
 $('#out').innerHTML=`<div class="verdict ${r.valid?'ok':'no'}">${r.valid?'VALID':'TIDAK VALID'}<small>${r.name}</small></div><div class="digits">${dg}</div>${why}
 <article class="step"><h3><b>1</b>Identifikasi Digit & Bobot</h3><p>${rule}</p><div class="cells">${c1}</div></article>
 <article class="step"><h3><b>2</b>Hasil Perkalian per Posisi</h3><p>Setiap digit dikalikan dengan bobotnya.${r.t=='luhn'?' Hasil di atas 9 dikurangi 9.':''}</p><div class="cells">${c2}</div></article>
 <article class="step"><h3><b>3</b>Penjumlahan Total</h3><p class="sum">${r.terms.join(' + ')}<br>Total = <b>${r.sum}</b></p></article>
 <article class="step"><h3><b>4</b>Operasi Modulo & Kesimpulan</h3><p class="sum">${r.sum} mod ${r.m} = <b>${r.res}</b></p><p>${r.valid?'Sisanya 0, maka kode VALID.':`Sisanya ${r.res} (bukan 0), maka kode TIDAK VALID.`}</p></article>`}
$('#go').onclick=()=>verify();$('#code').addEventListener('keydown',e=>{if(e.key==='Enter')verify()});
const smp=m=>()=>{const t=type(),b=Algo.make(t,Algo.SAMPLE[t]),c=m?Algo.corrupt(b,t,m):b;$('#code').value=c;verify()};
$('#sValid').onclick=smp();$('#sOne').onclick=smp('sub');$('#sSwap').onclick=smp('swap');
$('#again').onclick=()=>{Scan.stop();camOn=false;$('#code').value='';idle();setMethod(method);window.scrollTo({top:0,behavior:'smooth'});if(method=='type')$('#code').focus();if(method=='cam')openCam()};
/* kamera */
function camUi(msg,kind,btn){const s=$('#camSt');s.textContent=msg;s.className='status '+(kind||'');if(btn)$('#camBtn').textContent=btn}
function openCam(){camOn=true;$('#camSim').hidden=true;camUi('Menyalakan kamera…','info','Tutup kamera');
 Scan.start('reader',{onStatus:(m,k)=>camUi(m,k),
  onCode:c=>{camOn=false;camUi('Kode terbaca: '+c+'. Tekan Pindai lagi untuk memindai kode berikutnya.','ok','Pindai lagi');$('#code').value=c;verify(c)},
  onFail:m=>{camOn=false;camUi(m,'err','Coba lagi');$('#camSim').hidden=false}})}
$('#camBtn').onclick=async()=>{if(camOn){await Scan.stop();camOn=false;camUi('Kamera ditutup.','','Buka kamera')}else openCam()};
$('#camSim').onclick=()=>{$('#camSim').hidden=true;const t=type(),c=Algo.make(t,Algo.SAMPLE[t]);camUi('Simulasi laser berjalan (contoh kode, bukan hasil kamera).','info');stage(c,t,true);setTimeout(()=>{$('#code').value=c;verify(c)},1400)};
/* gambar */
const imgScan=f=>{if(!f)return;$('#imgSt').className='status info';$('#imgSt').textContent='Membaca gambar…';
 Scan.file('fileReader',f,{onCode:c=>{$('#imgSt').className='status ok';$('#imgSt').textContent='Kode terbaca: '+c;$('#code').value=c;verify(c)},onFail:m=>{$('#imgSt').className='status err';$('#imgSt').textContent=m}})};
$('#bFile').onchange=e=>{imgScan(e.target.files[0]);e.target.value=''};
['dragover','dragenter'].forEach(ev=>$('#drop').addEventListener(ev,e=>{e.preventDefault();$('#drop').classList.add('over')}));
['dragleave','drop'].forEach(ev=>$('#drop').addEventListener(ev,e=>{e.preventDefault();$('#drop').classList.remove('over');if(ev=='drop')imgScan(e.dataTransfer.files[0])}));
function openCheck(c,t){if(t)$('#type').value=t;method='type';go('check',()=>{$('#code').value=c;verify(c)})}

/* ---------- Hitung digit pemeriksa ---------- */
$('#fGo').onclick=()=>{const t=$('#fType').value,c=Algo.make(t,$('#fBody').value);
 if(!c)return toast({ean13:'EAN-13: isi 12 digit awal.',isbn13:'ISBN-13: isi 12 digit awal.',isbn10:'ISBN-10: isi 9 digit awal.',luhn:'Kartu: isi 11 sampai 18 digit awal.'}[t]);
 const r=Algo.analyze(c,t),o=r.sum-r.terms[r.n-1];
 $('#fOut').innerHTML=`<div class="digits">${[...c].map((x,i)=>`<i style="--d:${i*70}ms" class="${i==r.n-1?'chk':''}">${x}</i>`).join('')}</div>
 <p class="sum">Jumlah berbobot digit awal = <b>${o}</b><br>Digit pemeriksa = (${r.m} − ${o%r.m}) mod ${r.m} = <b>${r.exp}</b></p><button class="btn" id="fUse">Periksa Kode</button>`;
 $('#fUse').onclick=()=>openCheck(c,t)};

/* ---------- Tantangan: sesi 5 misi bervariasi ---------- */
const KINDS={fix:['i-xray','Perbaiki digit yang salah','Satu digit pada kode ini salah ketik. Tulis kode yang benar.'],swap:['i-xray','Luruskan digit yang tertukar','Dua digit yang bersebelahan tertukar. Tulis kode yang benar.'],missing:['i-forge','Lengkapi digit yang hilang','Satu digit hilang (tanda ?). Tulis digit yang melengkapinya.'],rem:['i-forge','Hitung sisa modulo','Hitung total berbobot, lalu tulis sisa pembagiannya.'],diag:['i-check','Kenali jenis kesalahan','Bandingkan kode asli dengan kode yang diketik. Apa yang terjadi?'],val:['i-check','Valid atau tidak?','Periksa kode ini. Apakah lolos pemeriksaan?']};
const ham=(a,b)=>[...a].filter((x,i)=>x!=b[i]).length;
let ses=null;
function mission(){const lv=level(),t=pick(lv<2?['ean13','luhn']:lv<3?['ean13','isbn13','luhn']:['ean13','isbn13','isbn10','luhn']),m=Algo.CFG[t].m,code=Algo.random(t);
 const k=pick(lv<2?['missing','val','fix']:lv<3?['missing','val','fix','swap','rem','diag']:Object.keys(KINDS)),[ic,title,desc]=KINDS[k];
 const M={k,t,lv,ic,title,desc,name:Algo.CFG[t].name,show:code,hint:'Ingat: kode valid bila total berbobot habis dibagi '+m+'.'};
 const okc=(a,fn)=>{const r=Algo.analyze(a,t);return!r.err&&r.valid&&r.c.length==code.length&&fn(r.c)};
 if(k=='fix'){M.show=Algo.corrupt(code,t,'sub');M.check=a=>okc(a,c=>ham(c,M.show)==1);M.reveal='Contoh jawaban: '+code}
 if(k=='swap'){M.show=Algo.corrupt(code,t,'swap');M.check=a=>okc(a,c=>ham(c,M.show)<=2);M.reveal='Contoh jawaban: '+code}
 if(k=='missing'){const p=lv<2?code.length-1:Math.floor(Math.random()*code.length);M.show=code.slice(0,p)+'?'+code.slice(p+1);M.ph='Digit yang hilang';M.check=a=>a.trim().toUpperCase()==code[p];M.reveal='Digit yang hilang adalah '+code[p]}
 if(k=='rem'){M.show=Algo.corrupt(code,t,'sub');const r=Algo.analyze(M.show,t).res;M.ph='Sisa modulo '+m;M.check=a=>a.trim()!==''&&+a==r;M.reveal='Sisanya '+r+' karena total '+Algo.analyze(M.show,t).sum+' dibagi '+m}
 if(k=='diag'){const tp=pick(['sub','swap','same']),typed=tp=='same'?code:Algo.corrupt(code,t,tp),h=ham(typed,code);const a=h==0?2:(h==2&&[...typed].findIndex((x,i)=>x!=code[i])>=0&&typed[[...typed].findIndex((x,i)=>x!=code[i])]==code[[...typed].findIndex((x,i)=>x!=code[i])+1]?1:0);
  M.pair=[code,typed];M.choices=['Satu digit salah ketik','Dua digit bersebelahan tertukar','Tidak ada perbedaan'];M.check=i=>i==a;M.reveal='Jawaban: '+M.choices[a]}
 if(k=='val'){const v=Math.random()<.5;M.show=v?code:Algo.corrupt(code,t,'sub');const r=Algo.analyze(M.show,t);M.choices=['Valid','Tidak valid'];M.check=i=>i==(r.valid?0:1);M.reveal=`Total ${r.sum} dibagi ${m} bersisa ${r.res}, jadi kode ${r.valid?'valid':'tidak valid'}`}
 return M}
const badges=el=>el.innerHTML=RANKS.map(([n,min],i)=>`<span class="badge ${prof.stats.score>=min?'on':''}${i==rankOf(prof.stats.score)?' cur':''}">${ico('i-medal','s')}${n} · ${min} poin</span>`).join('');
const rankBox=el=>{const sc=prof.stats.score,i=rankOf(sc),nx=RANKS[i+1],lo=RANKS[i][1];el.innerHTML=`<div class="rk"><span class="badge on cur big">${ico('i-medal','s')}${RANKS[i][0]}</span><p class="mut">${nx?`${sc} dari ${nx[1]} poin menuju ${nx[0]}. Kurang ${nx[1]-sc} poin lagi.`:`${sc} poin. Anda sudah di pangkat tertinggi.`}</p><div class="prog"><i style="transform:scaleX(${nx?(sc-lo)/(nx[1]-lo):1})"></i></div></div>`};
function renderChal(){const s=prof.stats;$('#cStat').textContent=`Level ${level()} · Skor total ${s.score} · Misi terselesaikan ${s.solved}`;badges($('#cBadges'));rankBox($('#cRank'));const b=$('#cBox');
 if(!ses){b.innerHTML=`<h3>Sesi 5 misi</h3><p class="mut">Misinya acak: memperbaiki digit, melengkapi digit yang hilang, menghitung sisa modulo, mengenali jenis kesalahan, dan menilai valid atau tidak. Level naik tiap 3 misi benar dan membuka jenis kode serta misi baru. Poin tiap misi benar = 10 × level (setengahnya bila memakai petunjuk), jadi satu sesi penuh di level 1 bernilai 50 poin.</p><button class="btn wide" id="cStart">Mulai sesi</button>`;$('#cStart').onclick=()=>{ses={i:0,n:5,ok:0,pts:0,m:mission(),fb:null,hint:false};renderChal()};return}
 if(ses.i>=ses.n){b.innerHTML=`<h3>Sesi selesai</h3><div class="prog"><i style="transform:scaleX(1)"></i></div><p><b>${ses.ok} dari ${ses.n}</b> misi benar dan Anda mendapat <b>${ses.pts}</b> poin.</p><button class="btn" id="cAgain">Main lagi</button><button class="btn ghost" id="cHome">Ke menu utama</button>`;$('#cAgain').onclick=()=>{ses=null;ses={i:0,n:5,ok:0,pts:0,m:mission(),fb:null,hint:false};renderChal()};$('#cHome').onclick=()=>{ses=null;go('hub')};return}
 const M=ses.m,show=[...M.show].map((x,i)=>`<i style="--d:${i*40}ms">${x}</i>`).join('');
 const body=M.pair?`<div class="pair"><span class="mut">Kode asli</span><div class="digits">${[...M.pair[0]].map(x=>`<i>${x}</i>`).join('')}</div><span class="mut">Diketik</span><div class="digits">${[...M.pair[1]].map(x=>`<i>${x}</i>`).join('')}</div></div>`:`<div class="digits">${show}</div>`;
 let ans='';if(!ses.fb)ans=M.choices?`<div class="choices">${M.choices.map((c,i)=>`<button class="btn" data-i="${i}">${c}</button>`).join('')}</div>`:`<input id="cAns" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${M.ph||'Kode yang benar'}" autocomplete="off"><button class="btn" id="cOk">Periksa jawaban</button>`;
 if(!ses.fb)ans+=`<button class="btn ghost" id="cHint">Petunjuk (poin setengah)</button>`;
 const fb=ses.fb?`<div class="fb ${ses.fb.ok?'ok':'no'}"><b>${ses.fb.ok?'Benar!':'Belum tepat.'}</b> ${ses.fb.ok?`Anda mendapat ${ses.fb.gain} poin.`:''}<p>${M.reveal}</p>${ses.fb.up?`<p class="up"><b>${ses.fb.up}</b></p>`:''}</div><button class="btn" id="cNext">${ses.i+1>=ses.n?'Lihat hasil':'Misi berikutnya'}</button>`:'';
 b.innerHTML=`<div class="prog"><i style="transform:scaleX(${ses.i/ses.n})"></i></div><p class="mut">Misi ${ses.i+1} dari ${ses.n} · Poin sesi ${ses.pts} · ${M.name}</p><div class="mis">${ico(M.ic)}${M.title}</div><p>${M.desc}</p>${body}${ses.hint?`<p class="mut">Petunjuk: ${M.hint}</p>`:''}${ans}${fb}`;
 const fin=ok=>{const gain=ok?Math.round(10*M.lv*(ses.hint?.5:1)):0;const old=rankOf(prof.stats.score);ses.fb={ok,gain};if(ok){ses.ok++;ses.pts+=gain;prof.stats.score+=gain;prof.stats.solved++;const nw=rankOf(prof.stats.score);if(nw>old){ses.fb.up=`Selamat! Skor Anda mencapai ${prof.stats.score}, pangkat Anda kini ${RANKS[nw][0]}.`;toast(ses.fb.up)}Store.saveProfile(user.id,prof)}renderChal();$('#cStat').textContent=`Level ${level()} · Skor total ${prof.stats.score} · Misi terselesaikan ${prof.stats.solved}`};
 $$('.choices .btn').forEach(x=>x.onclick=()=>fin(M.check(+x.dataset.i)));
 if($('#cOk')){$('#cOk').onclick=()=>{if(!$('#cAns').value.trim())return toast('Tulis jawaban dulu.');fin(M.check($('#cAns').value))};$('#cAns').addEventListener('keydown',e=>{if(e.key==='Enter')$('#cOk').click()})}
 if($('#cHint'))$('#cHint').onclick=()=>{ses.hint=true;renderChal()};
 if($('#cNext'))$('#cNext').onclick=()=>{ses.i++;ses.fb=null;ses.hint=false;if(ses.i<ses.n)ses.m=mission();renderChal()}}

/* ---------- Riwayat ---------- */
function renderHist(){const h=Store.history(user.id);$('#hSt').innerHTML=`<b>${h.length}</b> diperiksa · <b>${h.filter(x=>x.valid).length}</b> valid · <b>${h.filter(x=>!x.valid).length}</b> tidak valid`;
 $('#hList').innerHTML=h.length?h.slice(0,40).map((x,i)=>`<li class="${x.valid?'ok':'no'}"><button data-i="${i}"><code>${x.code}</code><span>${x.type}</span><em>${x.valid?'valid':'tidak valid'}</em></button></li>`).join(''):'<li class="mut">Belum ada riwayat. Mulai dari menu Periksa Kode.</li>';
 $$('#hList button').forEach(b=>b.onclick=()=>{const x=h[b.dataset.i];openCheck(x.code,x.t)})}
$('#hClear').onclick=()=>{Store.clearHistory(user.id);renderHist()};

/* ---------- Akun & Tampilan ---------- */
function renderAcct(reset){if(reset||!pend)pend={name:prof.name,avatar:/^c\d$/.test(prof.avatar)||String(prof.avatar).startsWith('data:')?prof.avatar:'c0'};
 av(pend.avatar,$('#aPv'),pend.name);$('#aNm').value=pend.name;
 $('#aInfo').textContent=user.guest?'Anda masuk sebagai Tamu.':'Masuk sebagai '+(user.email||user.name)+'.';
 $('#aCloud').textContent=user.guest?'Mode tamu: data hanya tersimpan di perangkat ini.':Auth.mode=='cloud'?Store.label():'Mode demo: data tersimpan di perangkat ini. Aktifkan akun online lewat js/config.js.';
 $('#aCol').innerHTML=GR.map((g,i)=>`<button style="background:linear-gradient(135deg,${g})" class="${pend.avatar=='c'+i?'on':''}" data-c="c${i}" aria-label="Warna ${i+1}"></button>`).join('');
 $$('#aCol button').forEach(b=>b.onclick=()=>{pend.avatar=b.dataset.c;renderAcct()});
 $('#aTh').innerHTML=Object.entries(THEMES).map(([k,n])=>`<button class="th ${k==prof.theme?'on':''}" data-t="${k}"><i class="sw sw-${k}"></i>${n}</button>`).join('');
 $$('#aTh .th').forEach(b=>b.onclick=()=>{prof.theme=b.dataset.t;Store.theme(prof.theme);theme(prof.theme);if(prof.mode)setMode(prof.mode);Store.saveProfile(user.id,prof);renderAcct()});badges($('#aBadges'));rankBox($('#aRank'));$$('#aMode button').forEach(b=>{b.classList.toggle('on',b.dataset.m==document.documentElement.dataset.mode);b.onclick=()=>{setMode(b.dataset.m);prof.mode=b.dataset.m;Store.saveProfile(user.id,prof);renderAcct()}})}
$('#aNm').oninput=e=>{pend.name=e.target.value;av(pend.avatar,$('#aPv'),pend.name||'?')};
$('#aDel').onclick=()=>{pend.avatar='c0';renderAcct()};
$('#aFile').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;if(!f.type.startsWith('image/'))return toast('Pilih file gambar (JPG, PNG, atau WebP).');if(f.size>12e6)return toast('Foto terlalu besar (maks. 12 MB).');
 const im=new Image();im.onload=()=>{URL.revokeObjectURL(u);const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),s=Math.min(im.width,im.height);g.drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,128,128);pend.avatar=c.toDataURL('image/jpeg',.8);renderAcct();toast('Pratinjau siap. Tekan Simpan perubahan.')};im.onerror=()=>{URL.revokeObjectURL(u);toast('Gambar tidak bisa dibuka.')};const u=URL.createObjectURL(f);im.src=u};
$('#aSave').onclick=()=>{prof.name=pend.name.trim()||prof.name;prof.avatar=pend.avatar;Store.saveProfile(user.id,prof);head();renderAcct(true);toast('Perubahan tersimpan.')};

/* ---------- Rumus & Konsep: implementasi ---------- */
const RULE={ean13:'Digit diberi bobot 1 dan 3 bergantian dari kiri.',isbn13:'Digit diberi bobot 1 dan 3 bergantian dari kiri.',isbn10:'Digit diberi bobot 10 sampai 1 dari kiri. Huruf X bernilai 10.',luhn:'Dari kanan, digit pemeriksa berbobot 1, lalu bobot 2 dan 1 bergantian. Hasil kali di atas 9 dikurangi 9.'};
const IMPL={ean:['EAN-13 dan ISBN-13',[['4006381333931','ean13','Barcode EAN-13'],['9780306406157','isbn13','ISBN-13 buku']]],isbn10:['ISBN-10',[['0306406152','isbn10','ISBN-10 biasa'],['080442957X','isbn10','Berakhiran X']]],luhn:['Luhn untuk kartu',[['4539578763621486','luhn','Nomor uji 16 digit'],['378282246310005','luhn','Nomor uji 15 digit']]]};
let im={k:'ean',e:0,s:0};
const implShow=on=>{$('#lImpl').hidden=!on;$('#lSum').hidden=on;window.scrollTo({top:0,behavior:'smooth'})};
function implDraw(){const [title,ex]=IMPL[im.k],[code,t]=ex[im.e],r=Algo.analyze(code,t),N=5,s=im.s,cells=f=>r.d.map(f).join('');
 const S=[['Digit dan bobot',`<p>${RULE[t]}</p><div class="cells">${cells((x,i)=>`<div class="cell"><span>posisi ${i+1}</span><strong>${r.c[i]}</strong><em>bobot ${r.w[i]}</em></div>`)}</div>`],
 ['Kalikan tiap digit',`<p>Setiap digit dikalikan bobotnya.</p><div class="cells">${cells((x,i)=>`<div class="cell"><span>${x}×${r.w[i]}</span><strong>${r.terms[i]}</strong></div>`)}</div>`],
 ['Jumlahkan',`<p class="sum">${r.terms.join(' + ')}<br>Total = <b>${r.sum}</b></p>`],
 ['Ambil sisa pembagian',`<p class="sum">${r.sum} mod ${r.m} = <b>${r.res}</b></p><p>Kode valid jika sisanya 0.</p>`],
 ['Kesimpulan',`<div class="verdict ${r.valid?'ok':'no'}">${r.valid?'VALID':'TIDAK VALID'}<small>${r.name}</small></div><p>Total ${r.sum} dibagi ${r.m} bersisa ${r.res}, jadi kode ini ${r.valid?'lolos':'tidak lolos'} pemeriksaan.</p>`]];
 $('#lImpl').innerHTML=`<div class="card"><button class="btn ghost sm" data-ix="1">← Kembali ke Ringkasan Rumus</button><h3>${title}: contoh nyata</h3><div class="exs">${ex.map((x,i)=>`<button class="btn ghost sm ${i==im.e?'on':''}" data-ie="${i}">${x[2]}</button>`).join('')}</div>
 <div class="digits">${[...r.c].map((x,i)=>`<i style="--d:${i*50}ms" class="${i==r.n-1?'chk':''}">${x}</i>`).join('')}</div>
 <div class="prog"><i style="transform:scaleX(${(s+1)/N})"></i></div><p class="mut">Langkah ${s+1} dari ${N}</p>
 <article class="step"><h3><b>${s+1}</b>${S[s][0]}</h3>${S[s][1]}</article>
 <div class="row nav2"><button class="btn ghost" data-is="${s-1}" ${s?'':'disabled'}>Sebelumnya</button>${s<N-1?`<button class="btn" data-is="${s+1}">Selanjutnya</button>`:`<button class="btn" data-itest="1">Uji di Periksa Kode</button><button class="btn ghost" data-ix="1">Selesai dan kembali</button>`}</div></div>`}
$('#s-learn').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
 if(d.impl){im={k:d.impl,e:0,s:0};implDraw();implShow(true)}else if(d.ix)implShow(false)
 else if(d.ie!==undefined){im.e=+d.ie;im.s=0;implDraw()}else if(d.is!==undefined){im.s=+d.is;implDraw()}
 else if(d.itest){const [c,t]=IMPL[im.k][1][im.e];openCheck(c,t)}});
$$('input:not([type]),input[type=text],input[type=search]').forEach(i=>{i.setAttribute('autocapitalize','off');i.setAttribute('autocorrect','off');i.spellcheck=false});
addEventListener('pagehide',()=>Scan.stop());addEventListener('mlens:quota',()=>toast('Penyimpanan perangkat penuh. Hapus riwayat atau ganti foto profil.'));
/* ---------- Mulai ---------- */
showAuth();intro(false);Auth.restore().then(u=>{if(u){$('#intro').hidden=true;enter(u)}});
})();
