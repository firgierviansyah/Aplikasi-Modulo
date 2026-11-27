/* Pemindai kamera & gambar (html5-qrcode). Setiap pembukaan membuat instance baru dan menutup instance lama
   dengan bersih (stop, clear, matikan semua track video), sehingga kamera bisa dipakai berulang kali. */
const Scan=(()=>{
let inst=null,starting=false,gen=0;
const fmts=()=>{const F=window.Html5QrcodeSupportedFormats;return{formatsToSupport:[F.EAN_13,F.EAN_8,F.UPC_A,F.UPC_E,F.CODE_128,F.CODE_39,F.ITF],verbose:false}};
const kill=sel=>document.querySelectorAll(sel+' video').forEach(v=>{const s=v.srcObject;if(s&&s.getTracks)s.getTracks().forEach(t=>t.stop());v.srcObject=null});
const why=e=>{const m=String(e&&(e.name||e.message)||e);
 return/NotAllowed|Permission|denied/i.test(m)?'Izin kamera ditolak. Izinkan akses kamera di pengaturan browser, lalu coba lagi.'
 :/NotFound|Requested device|no camera/i.test(m)?'Kamera tidak ditemukan di perangkat ini.'
 :/NotReadable|in use|Could not start/i.test(m)?'Kamera sedang dipakai aplikasi lain. Tutup aplikasi itu lalu coba lagi.'
 :/secure|https|undefined/i.test(m)?'Kamera hanya bisa dipakai lewat localhost atau HTTPS.':'Kamera gagal dibuka ('+m+').'};
const LIB='https://unpkg.com/html5-qrcode@2.3.8/html5-qrcode.min.js';let lp=null;
const lib=()=>window.Html5Qrcode?Promise.resolve():(lp=lp||new Promise((ok,no)=>{const s=document.createElement('script');s.src=LIB;s.onload=ok;s.onerror=()=>{lp=null;s.remove();no(new Error('lib'))};document.head.appendChild(s)}));
async function stop(){gen++;document.documentElement.classList.remove('camon');const i=inst;inst=null;if(i){try{if(i.isScanning)await i.stop()}catch{}try{i.clear()}catch{}}kill('#reader')}
async function start(el,{onCode,onStatus,onFail}){
 if(starting)return;starting=true;
 try{await stop();const my=gen;
  onStatus('Memuat pemindai…','info');try{await lib()}catch{return onFail('Pustaka pemindai tidak termuat. Periksa koneksi internet.')}if(my!==gen)return;
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return onFail('Kamera hanya bisa dipakai lewat localhost atau HTTPS.');
  onStatus('Menyalakan kamera…','info');
  const i=new Html5Qrcode(el,fmts());inst=i;
  await i.start({facingMode:'environment'},{fps:10,qrbox:(w,h)=>({width:Math.max(120,Math.floor(w*.85)),height:Math.max(80,Math.floor(Math.min(h*.5,140)))})},
   t=>{if(my!==gen)return;stop().then(()=>onCode(t))},()=>{});
  if(my!==gen)await stop();else{document.documentElement.classList.add('camon');onStatus('Kamera aktif. Arahkan ke barcode dan tahan sebentar.','ok')}
 }catch(e){await stop();onFail(why(e))}finally{starting=false}}
async function file(el,f,{onCode,onFail}){
 await stop();let i;
 try{await lib();i=new Html5Qrcode(el,fmts());onCode(await i.scanFile(f,false))}
 catch{onFail('Barcode pada gambar tidak terbaca. Coba foto yang lebih terang dan tajam, atau ketik angkanya.')}
 finally{try{i&&i.clear()}catch{}}}
return{start,stop,file};
})();
