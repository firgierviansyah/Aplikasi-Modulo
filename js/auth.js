/* Modul autentikasi. Cloud: Supabase Auth (email+sandi, Google). Demo: akun lokal. Antarmuka sama di kedua mode. */
const Auth=(()=>{
const C=window.MLENS_CONFIG||{},sb=(C.SUPABASE_URL&&C.SUPABASE_ANON_KEY&&window.supabase)?supabase.createClient(C.SUPABASE_URL,C.SUPABASE_ANON_KEY):null;
const U='mlens:users',S='mlens:session',users=()=>JSON.parse(localStorage.getItem(U)||'{}');
const sha=async s=>{if(!(window.crypto&&crypto.subtle))return btoa(unescape(encodeURIComponent(s)));
 return[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,'0')).join('')};
const open=u=>{sessionStorage.setItem(S,JSON.stringify(u));return u};
const fromSb=u=>({id:u.id,name:u.user_metadata?.name||u.user_metadata?.full_name||u.email.split('@')[0],email:u.email});
return{
 mode:sb?'cloud':'demo',google:!!(sb&&C.GOOGLE_LOGIN),client:()=>sb,
 async register(name,email,pass){email=email.trim().toLowerCase();
  if(!name.trim()||!/\S+@\S+\.\S+/.test(email)||pass.length<6)throw Error('Isi nama, email valid, dan kata sandi minimal 6 karakter.');
  if(sb){const{data,error}=await sb.auth.signUp({email,password:pass,options:{data:{name:name.trim()}}});if(error)throw error;
   if(!data.session)throw Error('Akun dibuat. Cek email untuk konfirmasi, lalu masuk.');return open(fromSb(data.user))}
  const u=users();if(u[email])throw Error('Email sudah terdaftar. Silakan masuk.');
  u[email]={id:'u'+Date.now(),name:name.trim(),email,h:await sha(pass)};localStorage.setItem(U,JSON.stringify(u));
  return open({id:u[email].id,name:u[email].name,email})},
 async login(email,pass){
  if(sb){const{data,error}=await sb.auth.signInWithPassword({email:email.trim(),password:pass});if(error)throw Error('Email atau kata sandi salah.');return open(fromSb(data.user))}
  const r=users()[email.trim().toLowerCase()];if(!r||r.h!==await sha(pass))throw Error('Email atau kata sandi salah.');
  return open({id:r.id,name:r.name,email:r.email})},
 async google_(){if(!sb)return;sessionStorage.setItem('mlens:oauth','1');await sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.href.split('#')[0]}})},
 async restore(){if(!sb||!sessionStorage.getItem('mlens:oauth'))return null;sessionStorage.removeItem('mlens:oauth');
  const{data}=await sb.auth.getSession();return data.session?open(fromSb(data.session.user)):null},
 guest:()=>open({id:'guest',name:'Tamu',guest:true}),
 async logout(){sessionStorage.removeItem(S);if(sb)try{await sb.auth.signOut()}catch{}}};
})();
