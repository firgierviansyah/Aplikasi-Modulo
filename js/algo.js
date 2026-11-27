/* Mesin kongruensi: EAN-13 / ISBN-13 (mod 10), ISBN-10 (mod 11, 'X'=10), Luhn (mod 10).
   Semua skema ditulis seragam: valid <=> Σ(bobot × digit) ≡ 0 (mod m). */
const Algo=(()=>{
const CFG={ean13:{name:'EAN-13',m:10},isbn13:{name:'ISBN-13',m:10},isbn10:{name:'ISBN-10',m:11},luhn:{name:'Luhn (Kartu)',m:10}};
const SAMPLE={ean13:'400638133393',isbn13:'978030640615',isbn10:'030640615',luhn:'453957876362148'};
const clean=s=>String(s).replace(/[\s-]/g,'').toUpperCase();
const detect=c=>c.length==10?'isbn10':c.length==13?(/^97[89]/.test(c)?'isbn13':'ean13'):'luhn';
const W=(t,n,i)=>t=='isbn10'?10-i:t=='luhn'?((n-1-i)%2?2:1):(i%2?3:1);
const val=ch=>ch=='X'?10:+ch;
const term=(t,w,d)=>{const p=w*d;return t=='luhn'&&p>9?p-9:p};
const sumOf=(t,d)=>d.reduce((s,x,i)=>s+term(t,W(t,d.length,i),x),0);
function analyze(raw,force='auto'){
 const c=clean(raw);if(!c)return{err:'Masukkan kode terlebih dahulu.'};
 const t=force=='auto'?detect(c):force,need=t=='ean13'||t=='isbn13'?13:t=='isbn10'?10:0;
 if(!(t=='isbn10'?/^\d{9}[\dX]$/:/^\d+$/).test(c))return{err:'Karakter tidak valid untuk '+CFG[t].name+'.'};
 if(need&&c.length!=need)return{err:CFG[t].name+' harus '+need+' karakter (sekarang '+c.length+').'};
 if(t=='luhn'&&(c.length<12||c.length>19))return{err:'Kartu (Luhn) harus 12–19 digit.'};
 const d=[...c].map(val),n=d.length,m=CFG[t].m,w=d.map((_,i)=>W(t,n,i)),terms=d.map((x,i)=>term(t,w[i],x));
 const sum=terms.reduce((a,b)=>a+b,0),res=sum%m,e=(m-(sum-terms[n-1])%m)%m,fixes=[],swaps=[];
 d.forEach((x,i)=>{for(let y=0;y<=(t=='isbn10'&&i==9?10:9);y++){if(y===x)continue;const q=d.slice();q[i]=y;if(sumOf(t,q)%m==0)fixes.push({i,from:x==10?'X':x,to:y==10?'X':y})}});
 for(let i=0;i<n-1;i++){if(d[i]==d[i+1])continue;const q=d.slice();[q[i],q[i+1]]=[q[i+1],q[i]];if(sumOf(t,q)%m==0)swaps.push(i)}
 return{c,t,name:CFG[t].name,m,d,n,w,terms,sum,res,exp:e==10?'X':e,actual:c[n-1],valid:res==0,fixes,swaps};
}
function make(t,body){
 body=clean(body);const need={ean13:12,isbn13:12,isbn10:9}[t];
 if(!/^\d+$/.test(body)||(need?body.length!=need:body.length<11||body.length>18))return null;
 const d=[...body].map(Number).concat(0),m=CFG[t].m,c=(m-sumOf(t,d)%m)%m;return body+(c==10?'X':c);
}
function random(t){const r=k=>Array.from({length:k},()=>Math.floor(Math.random()*10)).join('');
 return make(t,{ean13:r(12),isbn13:'978'+r(9),isbn10:r(9),luhn:'4'+r(14)}[t])}
function corrupt(code,t,mode='sub'){
 for(let k=0;k<300;k++){const a=[...code];let i;
  if(mode=='swap'){i=Math.floor(Math.random()*(a.length-1));if(a[i]==a[i+1])continue;[a[i],a[i+1]]=[a[i+1],a[i]]}
  else{i=Math.floor(Math.random()*a.length);a[i]=String((val(a[i])+1+Math.floor(Math.random()*9))%10)}
  const s=a.join('');if(s!==code&&!analyze(s,t).err&&!analyze(s,t).valid)return s}
 return mode=='swap'?corrupt(code,t,'sub'):code}
return{CFG,SAMPLE,clean,analyze,make,random,corrupt};
})();
