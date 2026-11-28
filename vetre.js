/* Vetre Fly app: login Supabase + camada de dados compatível com as ferramentas */
(function(){
const URL="https://sqhvjcoadyfferdlumww.supabase.co";
const KEY="sb_publishable_9vy1SHhOhqbG_W_Q1xu1uA_ilJsaS8B";
const EMAIL="rrbarberino@gmail.com";
const sb=window.supabase.createClient(URL,KEY,{auth:{persistSession:true,autoRefreshToken:true}});
const subs={};
function key(c,i){return c+"/"+(i||"")}
async function fetchCol(c){const {data,error}=await sb.from("app_docs").select("id,data").eq("col",c);if(error)throw error;return data}
async function fetchDoc(c,i){const {data,error}=await sb.from("app_docs").select("data").eq("col",c).eq("id",i).maybeSingle();if(error)throw error;return data}
function notify(c){(subs[c]||[]).forEach(f=>f())}
function snapDoc(c,i,row){return{exists:!!row,data:()=>row?JSON.parse(JSON.stringify(row.data)):undefined,metadata:{hasPendingWrites:false,fromCache:false}}}
function docApi(c,i){return{
 async set(v){const {error}=await sb.from("app_docs").upsert({col:c,id:String(i),data:v,atualizado:new Date().toISOString()});if(error)throw error;notify(c)},
 async delete(){const {error}=await sb.from("app_docs").delete().eq("col",c).eq("id",String(i));if(error)throw error;notify(c)},
 onSnapshot(cb,err){const run=()=>fetchDoc(c,String(i)).then(r=>cb(snapDoc(c,i,r))).catch(e=>err&&err(e));(subs[c]=subs[c]||[]).push(run);run();return()=>{}}
}}
const db={
 doc(path){const [c,i]=path.split("/");return docApi(c,i)},
 collection(c){return{
  doc:i=>docApi(c,i),
  onSnapshot(cb,err){const run=()=>fetchCol(c).then(rows=>cb({docs:rows.map(r=>({id:r.id,data:()=>JSON.parse(JSON.stringify(r.data))})),metadata:{hasPendingWrites:false,fromCache:false}})).catch(e=>err&&err(e));(subs[c]=subs[c]||[]).push(run);run();return()=>{}}
 }}
};
let ready,readyP=new Promise(r=>ready=r);
window.claude={use:async n=>{if(n==="db"){await readyP;return db}return null}};
window.vetre={sb,db,ready:readyP};
/* tela de login */
const css=`#vlog{position:fixed;inset:0;z-index:999;background:#0D1F3C;display:flex;align-items:center;justify-content:center;padding:24px;font-family:Barlow,system-ui,sans-serif}
#vlog form{background:#F0F4FA;color:#0D1F3C;border-radius:12px;padding:24px;width:min(380px,100%);display:flex;flex-direction:column;gap:12px}
#vlog h2{margin:0;font:700 28px "Barlow Condensed",sans-serif;text-transform:uppercase;letter-spacing:.02em}
#vlog input{min-height:46px;border:1px solid #C8D8F0;border-radius:8px;padding:10px 12px;font:16px Barlow,sans-serif;background:#fff;color:#0D1F3C}
#vlog button{min-height:46px;border:0;border-radius:8px;background:#2B4F8A;color:#fff;font:600 16px Barlow,sans-serif;cursor:pointer}
#vlog button.g{background:transparent;color:#2B4F8A;border:1px solid #C8D8F0}
#vlog p{margin:0;font-size:14px;color:#4A5B78}#vlog .m{color:#1A3461;font-weight:600}
#vsair{display:none}`;
const topcss=`#vtopo{margin-left:auto;display:flex;align-items:center;gap:8px;flex:none}
#vtopo.flut{position:fixed;top:max(10px,env(safe-area-inset-top,0px));right:max(12px,env(safe-area-inset-right,0px));z-index:50}
#vtopo .vbtn{display:inline-flex;align-items:center;justify-content:center;gap:5px;box-sizing:border-box;height:40px;min-height:0;margin:0;line-height:1;padding:0 14px;border:1px solid #4A72B0;border-radius:999px;background:transparent;color:#F0F4FA;font:600 14px Barlow,system-ui,sans-serif;text-decoration:none;cursor:pointer;white-space:nowrap;-webkit-tap-highlight-color:transparent}
#vtopo .vbtn span{font-size:20px;line-height:1;margin-top:-2px}
#vtopo .vbtn:hover{background:#1A3461;border-color:#C8D8F0}
#vtopo .vbtn:focus-visible{outline:2px solid #C8D8F0;outline-offset:2px}
@media (max-width:430px){#vtopo{flex-direction:column;align-items:stretch;gap:6px}#vtopo .vbtn{height:36px;padding:0 12px;font-size:13px}header .wrap.top h1{font-size:26px}}
header .in,header .wrap.top{min-width:0}header .in>div:not(#vtopo),header .wrap.top>div:not(#vtopo){min-width:0}`;
function showLogin(){
 const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
 const w=document.createElement("div");w.id="vlog";w.innerHTML=`<form><h2>Vetre Fly</h2><p>Acesso restrito.</p>
 <input id="vle" type="email" autocomplete="username" value="${EMAIL}" readonly>
 <input id="vlp" type="password" autocomplete="current-password" placeholder="Senha" required minlength="8">
 <button type="submit">Entrar</button><button type="button" class="g" id="vlc">Primeiro acesso: criar senha</button>
 <button type="button" class="g" id="vlr">Esqueci a senha</button><p class="m" id="vlm"></p></form>`;
 document.body.appendChild(w);
 const m=t=>w.querySelector("#vlm").textContent=t,pw=()=>w.querySelector("#vlp").value;
 w.querySelector("form").addEventListener("submit",async e=>{e.preventDefault();m("Entrando...");const {error}=await sb.auth.signInWithPassword({email:EMAIL,password:pw()});if(error)m(error.message.includes("confirm")?"Confirme o e-mail primeiro: abra o link que chegou na sua caixa.":"Senha incorreta ou acesso ainda não criado.");else location.reload()});
 w.querySelector("#vlc").onclick=async()=>{if(pw().length<8){m("Digite uma senha com pelo menos 8 caracteres e toque de novo.");return}m("Criando...");const {error}=await sb.auth.signUp({email:EMAIL,password:pw(),options:{emailRedirectTo:location.origin+location.pathname}});m(error?("Não foi possível: "+error.message):"Pronto. Abra o e-mail de confirmação, toque no link e depois volte aqui e entre com a senha.")};
 w.querySelector("#vlr").onclick=async()=>{m("Enviando...");const {error}=await sb.auth.resetPasswordForEmail(EMAIL,{redirectTo:location.origin+location.pathname});m(error?("Não foi possível: "+error.message):"Enviamos um link para redefinir a senha no seu e-mail.")};
}
sb.auth.onAuthStateChange((ev)=>{if(ev!=="PASSWORD_RECOVERY")return;const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
 const w=document.createElement("div");w.id="vlog";w.innerHTML=`<form><h2>Nova senha</h2><input id="vln" type="password" autocomplete="new-password" placeholder="Nova senha (mín. 8)" required minlength="8"><button type="submit">Salvar senha</button><p class="m" id="vlm"></p></form>`;document.body.appendChild(w);
 w.querySelector("form").addEventListener("submit",async e=>{e.preventDefault();const {error}=await sb.auth.updateUser({password:w.querySelector("#vln").value});w.querySelector("#vlm").textContent=error?("Não foi possível: "+error.message):"Senha salva.";if(!error)setTimeout(()=>location.replace(location.pathname),800)})});
sb.auth.getSession().then(({data})=>{
 const s=data.session;
 if(!s||s.user.email!==EMAIL){if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",showLogin);else showLogin();return}
 ready(db);
 const b=()=>{
  const st=document.createElement("style");st.textContent=topcss;document.head.appendChild(st);
  const hdr=document.querySelector("header .in, header .wrap.top");
  const sair=document.createElement("button");sair.type="button";sair.className="vbtn";sair.textContent="Sair";sair.setAttribute("aria-label","Sair da conta");
  sair.onclick=async()=>{await sb.auth.signOut();location.reload()};
  const grp=document.createElement("div");grp.id="vtopo";
  const p=location.pathname.replace(/\/+$/,"");
  const naHome=p===""||/\/index\.html$/.test(p);
  if(!naHome){
   const v=document.createElement("a");v.className="vbtn";v.href="index.html";v.setAttribute("aria-label","Voltar ao painel");
   v.innerHTML='<span aria-hidden="true">\u2039</span> Voltar';grp.appendChild(v);
  }
  grp.appendChild(sair);
  if(hdr){hdr.appendChild(grp)}
  else{grp.classList.add("flut");document.body.appendChild(grp)}
 };
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",b);else b();
});
})();
