import defaultSiteContent from "../../content/site.json";
// Shared private admin and R2 media handlers for Nitro route files.
type R2BucketLike = {
  get: (key: string) => Promise<{ body: ReadableStream; httpEtag: string; writeHttpMetadata: (headers: Headers) => void } | null>;
  put: (key: string, value: ArrayBuffer, options: { httpMetadata: { contentType: string; cacheControl: string } }) => Promise<unknown>;
  list: (options: { prefix: string; limit: number }) => Promise<{ objects: Array<{ key: string; size: number; uploaded: Date }> }>;
};

export type WorkerEnv = {
  EXHIBI_ASSETS?: R2BucketLike;
  EXHIBI_ADMIN_PASSWORD?: string;
  EXHIBI_SESSION_SECRET?: string;
};

const IMAGE_IDS = ["can", "cards", "tote", "tee", "poster", "cup"] as const;
type ImageId = (typeof IMAGE_IDS)[number];
const MAX_IMAGE_BYTES = 15 * 1024 * 1024;
const SESSION_COOKIE = "exhibi_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

function json(data: unknown, status = 200, headers?: HeadersInit) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", ...Object.fromEntries(new Headers(headers)) },
  });
}

function isImageId(value: string): value is ImageId {
  return (IMAGE_IDS as readonly string[]).includes(value);
}

function base64Url(bytes: Uint8Array) {
  let binary = "";
  bytes.forEach((byte) => (binary += String.fromCharCode(byte)));
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

async function hmac(value: string, secret: string) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return base64Url(new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value))));
}

async function createSession(secret: string) {
  const payload = String(Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS);
  return payload + "." + await hmac(payload, secret);
}

async function validSession(request: Request, secret: string) {
  const cookie = request.headers.get("cookie") ?? "";
  const match = cookie.split(";").map((part) => part.trim()).find((part) => part.startsWith(SESSION_COOKIE + "="));
  if (!match) return false;
  const token = decodeURIComponent(match.slice(SESSION_COOKIE.length + 1));
  const [expires, signature, extra] = token.split(".");
  if (!expires || !signature || extra || !/^\d+$/.test(expires) || Number(expires) < Math.floor(Date.now() / 1000)) return false;
  const expected = await hmac(expires, secret);
  return signature.length === expected.length && [...signature].every((char, index) => char === expected[index]);
}

function cookieHeader(value: string, maxAge: number) {
  return `${SESSION_COOKIE}=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;
}

function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  return !origin || origin === new URL(request.url).origin;
}

export const adminHtml = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Exhibi · Image manager</title>
<style>
:root{color-scheme:light;--ink:#211f1c;--muted:#77736c;--line:#e5e1da;--paper:#f7f6f2;--white:#fff}
*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
header{height:76px;padding:0 clamp(20px,5vw,72px);display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line);background:#fbfaf7}
.brand{font-family:Georgia,serif;font-size:28px;font-style:italic}.brand span{font-family:Inter,sans-serif;font-style:normal}
main{max-width:1180px;margin:0 auto;padding:58px 24px 90px}.eyebrow{text-transform:uppercase;letter-spacing:.18em;font-size:10px;color:var(--muted)}
h1{font-family:Georgia,serif;font-weight:400;font-size:clamp(38px,6vw,64px);letter-spacing:-.045em;margin:12px 0}
.intro{color:var(--muted);font-size:14px;line-height:1.6;max-width:560px;margin:0 0 38px}
.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}
.card{background:var(--white);border:1px solid var(--line);padding:12px}
.preview{aspect-ratio:4/3;background:#eeece7;overflow:hidden;position:relative}
.preview img{width:100%;height:100%;object-fit:cover;display:block}
.meta{display:flex;justify-content:space-between;align-items:center;padding:13px 1px 10px}.name{font-size:14px;font-weight:600}.key{font-size:10px;color:var(--muted)}
.file{display:block;width:100%;font-size:12px;color:var(--muted);padding:9px 0 2px}
button{border:0;background:var(--ink);color:white;padding:11px 15px;font-size:11px;cursor:pointer}
button:disabled{opacity:.45;cursor:wait}.actions{display:flex;align-items:center;gap:10px;margin-top:10px}.status{font-size:11px;color:var(--muted);min-height:15px}
#login{max-width:390px;margin:11vh auto;padding:32px;background:white;border:1px solid var(--line)}
#login h1{font-size:38px}label{display:block;font-size:11px;color:var(--muted);margin:18px 0 7px}input[type=password]{width:100%;border:1px solid var(--line);padding:13px;font-size:14px;background:#fff}
#message{font-size:12px;color:#9a3d32;min-height:18px;margin:10px 0}
#app[hidden],#login[hidden]{display:none}
.logout{background:transparent;color:var(--muted);border:1px solid var(--line)}
.note{margin-top:28px;padding:16px;border:1px solid var(--line);font-size:12px;color:var(--muted);line-height:1.6}
.editor-section{margin-top:56px;padding-top:34px;border-top:1px solid var(--line)}
.editor-section h2{font-family:Georgia,serif;font-size:38px;font-weight:400;margin:8px 0 12px}
.editor-intro{font-size:13px;color:var(--muted);line-height:1.6;max-width:620px;margin-bottom:24px}
.editor-group{margin:12px 0;padding:16px;background:white;border:1px solid var(--line)}
.editor-nav{display:flex;flex-wrap:wrap;gap:8px;margin:26px 0}.editor-nav a{padding:9px 13px;border:1px solid var(--line);background:white;color:var(--ink);font-size:11px;text-decoration:none}.admin-panel{margin:28px 0;padding:24px;background:#fbfaf7;border:1px solid var(--line)}.admin-panel h2{font:400 30px Georgia,serif;margin:5px 0 10px}.admin-panel>p{font-size:12px;line-height:1.6;color:var(--muted);max-width:650px}.editor-group details,.content-section{margin:10px 0;background:#fff;border:1px solid var(--line)}.content-section>summary{padding:16px 18px;cursor:pointer;font-size:13px;font-weight:600}.content-section-body{padding:0 18px 18px}.hero-slide{display:flex;align-items:center;gap:14px;padding:10px 0;border-bottom:1px solid var(--line)}.hero-slide img{width:150px;height:76px;object-fit:cover}.hero-slide button{margin-left:auto}.subtle{color:var(--muted);font-size:11px}.product-name-input{display:block;width:100%;min-width:0;border:1px solid var(--line);padding:8px 9px;font:13px Inter,sans-serif;color:var(--ink);background:#fff}.product-card-meta{display:grid;gap:7px;flex:1;min-width:0}.product-name-label{font-size:10px;color:var(--muted)}.product-card .meta{align-items:flex-start}.product-card .key{padding-top:4px}
.editor-group h3{font-size:14px;font-weight:600;margin:0 0 14px}
.editor-field{display:grid;grid-template-columns:minmax(130px,220px) 1fr;gap:14px;align-items:start;margin:12px 0}
.editor-field label{margin:8px 0 0;font-size:12px;color:var(--ink)}
.editor-field textarea{width:100%;min-height:42px;resize:vertical;border:1px solid var(--line);padding:10px;font:13px/1.5 Inter,sans-serif;color:var(--ink);background:#fff}
.editor-actions{display:flex;align-items:center;gap:14px;margin-top:20px}.editor-status{font-size:12px;color:var(--muted)}
@media(max-width:600px){.editor-field{grid-template-columns:1fr;gap:5px}.editor-field label{margin:0}}
@media(max-width:800px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:520px){main{padding:38px 16px 60px}.grid{grid-template-columns:1fr}.card{padding:10px}}
</style>
</head>
<body>
<header><div class="brand">Exhibi<span>.</span></div><button class="logout" id="logout" hidden>Log out</button></header>
<section id="login">
<p class="eyebrow">Private workspace</p><h1>Image manager.</h1><p class="intro">Sign in to replace the imagery used across your storefront.</p>
<form id="loginForm"><label for="password">Admin password</label><input id="password" type="password" autocomplete="current-password" required><div id="message"></div><button type="submit">Sign in ↗</button></form>
</section>
<main id="app" hidden>
<p class="eyebrow">Exhibi / Site assets</p><h1>Image manager.</h1>
<p class="intro">Replace a scene and it updates everywhere that image appears across the storefront. Use a high-quality JPG, PNG or WebP up to 15 MB.</p>
<nav class="editor-nav"><a href="#heroPanel">Hero banner</a><a href="#mockupPanel">Mockup imagery</a><a href="#copyEditor">Website content</a></nav>
<section class="admin-panel" id="heroPanel"><p class="eyebrow">01 / Homepage</p><h2>Hero banner</h2><p>Keep the current three-image composition, or replace it with full-width artwork. Upload one image for a static banner or several to create an automatic carousel.</p>
<label for="heroMode">Banner layout</label><select id="heroMode"><option value="trio">Original trio of mockup images</option><option value="carousel">Full-width image or carousel</option></select>
<div id="heroUploadArea"><label for="heroFiles">Add full-width images (select multiple)</label><input id="heroFiles" type="file" accept="image/jpeg,image/png,image/webp" multiple="multiple"><p class="subtle">Select several files in the file picker to add them together. JPG, PNG or WebP, up to 15 MB each. Multiple images rotate automatically.</p><div id="heroSlides"></div></div>
<div class="editor-actions"><button id="saveHero" type="button">Save hero banner</button><span class="editor-status" id="heroStatus"></span></div></section>
<section class="admin-panel" id="mockupPanel"><p class="eyebrow">02 / Catalogue assets</p><h2>Mockup imagery</h2><p>These images are used by the individual mockups in the catalogue and preview studio. Change each product name here, beside its image. Uploads are automatically resized and converted to WebP for faster loading.</p><div class="grid" id="grid"></div><div class="editor-actions"><button id="saveProducts" type="button">Save product names</button><button id="optimiseExisting" type="button" class="logout">Optimise existing images</button><span class="editor-status" id="productStatus"></span></div><p class="subtle">This also optimises current hero slides. Original files in the repository remain untouched.</p></section>
<section class="editor-section" id="copyEditor"><p class="eyebrow">03 / Storefront</p><h2>Edit website content.</h2><p class="editor-intro">Content is grouped by the part of the site it belongs to. Open a section to edit its text and save your changes.</p><div id="contentFields"></div><div class="editor-actions"><button id="saveContent" type="button">Save website content</button><span class="editor-status" id="contentStatus"></span></div></section>
<div class="note">Images are stored in your private Cloudflare R2 bucket. The original files in the GitHub repository remain untouched as a fallback.</div>
</main>
<script>
const ids=[["can","Aluminium Can"],["cards","Business Cards"],["tote","Canvas Tote"],["tee","Folded Tee"],["poster","Taped Poster"],["cup","Coffee Cup"]];
const login=document.getElementById("login"),app=document.getElementById("app"),grid=document.getElementById("grid"),logout=document.getElementById("logout"),message=document.getElementById("message");
let siteContent=null;
async function api(url,options={}){const response=await fetch(url,{credentials:"same-origin",...options});if(!response.ok){let body={};try{body=await response.json()}catch{}throw new Error(body.error||"Something went wrong ("+response.status+")")}return response.status===204?null:response.json()}
function showApp(){login.hidden=true;app.hidden=false;logout.hidden=false;render();loadContent()}
function escapeHtml(value){return String(value).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}
function render(){grid.innerHTML=ids.map(([id,name])=>{const product=siteContent?.products?.find(item=>item.id===id);const title=product?.title||name;return '<article class="card product-card"><div class="preview"><img id="preview-'+id+'" src="/media/scenes/'+id+'?v='+Date.now()+'" alt="'+escapeHtml(title)+'" loading="lazy" decoding="async"></div><div class="meta"><div class="product-card-meta"><label class="product-name-label" for="product-title-'+id+'">Product name</label><input class="product-name-input" id="product-title-'+id+'" type="text" maxlength="80" value="'+escapeHtml(title)+'"></div><span class="key">scenes/'+id+'</span></div><input class="file" id="file-'+id+'" type="file" accept="image/jpeg,image/png,image/webp"><div class="actions"><button id="upload-'+id+'" type="button">Replace image</button></div><div class="status" id="status-'+id+'"></div></article>'}).join("");
ids.forEach(([id])=>{document.getElementById("upload-"+id).addEventListener("click",()=>upload(id));document.getElementById("product-title-"+id).addEventListener("input",event=>{const product=siteContent?.products?.find(item=>item.id===id);if(product)product.title=event.target.value})})}
const contentFields=document.getElementById("contentFields");
const heroFiles=document.getElementById("heroFiles"),heroSlides=document.getElementById("heroSlides"),heroMode=document.getElementById("heroMode");
async function optimiseImage(file,maxDimension=2400,quality=0.84){try{const bitmap=await createImageBitmap(file);const scale=Math.min(1,maxDimension/Math.max(bitmap.width,bitmap.height));const canvas=document.createElement("canvas");canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));const context=canvas.getContext("2d");if(!context){bitmap.close();return file}context.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/webp",quality));if(!blob||blob.size>=file.size)return file;const base=file.name.replace(/\\.[^.]+$/,"");return new File([blob],base+".webp",{type:"image/webp",lastModified:Date.now()})}catch(error){console.warn("Image optimisation unavailable; uploading original",error);return file}}
function humanize(key){return key.replace(/([A-Z])/g," $1").replace(/^./,c=>c.toUpperCase())}
function setPath(object,path,value){let target=object;for(let i=0;i<path.length-1;i++)target=target[path[i]];target[path[path.length-1]]=value}
function renderContentFields(value,path=[]){
  if(Array.isArray(value)){
    const wrap=document.createElement("div");wrap.className="editor-group";
    const heading=document.createElement("h3");heading.textContent=path.length?humanize(String(path[path.length-1])):"Content";wrap.append(heading);
    value.forEach((item,index)=>{const child=renderContentFields(item,[...path,index]);wrap.append(child)});
    return wrap;
  }
  if(value&&typeof value==="object"){
    const wrap=document.createElement("div");wrap.className="editor-group";
    const heading=document.createElement("h3");heading.textContent=path.length?humanize(String(path[path.length-1])):"Website content";wrap.append(heading);
    Object.entries(value).forEach(([key,item])=>{const child=renderContentFields(item,[...path,key]);wrap.append(child)});
    return wrap;
  }
  if(typeof value!=="string")return document.createDocumentFragment();
  const field=document.createElement("div");field.className="editor-field";
  const label=document.createElement("label");label.textContent=path.map(part=>typeof part==="number"?"#"+(part+1):humanize(String(part))).join(" / ");
  const input=document.createElement("textarea");input.rows=Math.min(5,Math.max(2,Math.ceil(value.length/85)));input.value=value;const protectedField=["id","src","image"].includes(String(path[path.length-1]))||path.includes("products")&&typeof path[path.length-1]==="number";input.disabled=protectedField;if(protectedField){input.title="System reference, not editable";label.textContent+=" (locked)";}
  input.addEventListener("input",()=>setPath(siteContent,path,input.value));
  field.append(label,input);return field;
}
function renderHeroSlides(){heroSlides.replaceChildren();(siteContent?.hero?.slides||[]).forEach((slide,index)=>{const row=document.createElement("div");row.className="hero-slide";const img=document.createElement("img");img.src=slide.src;img.alt=slide.alt||"";const label=document.createElement("span");label.textContent="Slide "+(index+1);const remove=document.createElement("button");remove.type="button";remove.textContent="Remove";remove.addEventListener("click",()=>{siteContent.hero.slides.splice(index,1);renderHeroSlides()});row.append(img,label,remove);heroSlides.append(row)});}
heroMode.addEventListener("change",()=>{document.getElementById("heroUploadArea").hidden=heroMode.value!=="carousel"});
heroFiles.addEventListener("change",async()=>{const files=[...(heroFiles.files||[])];const status=document.getElementById("heroStatus");for(const original of files){const file=await optimiseImage(original,2560,0.84);const form=new FormData();form.append("file",file);status.textContent="Optimising and uploading "+original.name+"…";try{const result=await api("/api/admin/hero-images",{method:"POST",body:form});if(!siteContent.hero)siteContent.hero={mode:"trio",slides:[]};if(!Array.isArray(siteContent.hero.slides))siteContent.hero.slides=[];siteContent.hero.slides.push({src:result.src,alt:file.name.replace(/\\.[^.]+$/,"")});}catch(error){status.textContent=error.message;return}}heroFiles.value="";renderHeroSlides();status.textContent="Images uploaded. Save the hero banner to publish them.";});
document.getElementById("saveHero").addEventListener("click",async()=>{const button=document.getElementById("saveHero"),status=document.getElementById("heroStatus");button.disabled=true;status.textContent="Saving…";if(!siteContent.hero)siteContent.hero={mode:"trio",slides:[]};if(!Array.isArray(siteContent.hero.slides))siteContent.hero.slides=[];siteContent.hero.mode=heroMode.value;try{await api("/api/admin/content",{method:"PUT",headers:{"content-type":"application/json"},body:JSON.stringify(siteContent)});status.textContent="Hero settings saved."}catch(error){status.textContent=error.message}finally{button.disabled=false}});
async function loadContent(){
  const status=document.getElementById("contentStatus");status.textContent="Loading saved copy…";
  try{siteContent=await api("/api/admin/content");if(!siteContent.hero||typeof siteContent.hero!=="object")siteContent.hero={mode:"trio",slides:[]};if(!Array.isArray(siteContent.hero.slides))siteContent.hero.slides=[];const groups=Object.entries(siteContent).filter(([key])=>key!=="hero").map(([key,value],index)=>{const details=document.createElement("details");details.className="content-section";details.open=["products","collections","themes"].includes(key);const summary=document.createElement("summary");summary.textContent=({products:"Mockup products",collections:"Homepage collections",themes:"Browse themes",ui:"Navigation and interface labels",studioTool:"Preview studio labels"})[key]||humanize(key);const body=document.createElement("div");body.className="content-section-body";body.append(renderContentFields(value,[key]));details.append(summary,body);return details});contentFields.replaceChildren(...groups);render();heroMode.value=siteContent.hero?.mode||"trio";document.getElementById("heroUploadArea").hidden=heroMode.value!=="carousel";renderHeroSlides();status.textContent="";}catch(error){status.textContent=error.message}
}
document.getElementById("optimiseExisting").addEventListener("click",async()=>{const button=document.getElementById("optimiseExisting"),status=document.getElementById("productStatus");button.disabled=true;let completed=0;try{for(const [id] of ids){status.textContent="Optimising product images ("+(completed+1)+"/"+ids.length+")…";const response=await fetch("/media/scenes/"+id+"?optimise="+Date.now(),{cache:"no-store"});if(!response.ok)throw new Error("Could not load the current "+id+" image.");const blob=await response.blob();const sourceType=blob.type.startsWith("image/")?blob.type:"image/jpeg";const original=new File([blob],id+(sourceType==="image/png"?".png":sourceType==="image/webp"?".webp":".jpg"),{type:sourceType});const file=await optimiseImage(original,2200,0.84);const form=new FormData();form.append("file",file);await api("/api/admin/images/"+id,{method:"PUT",body:form});completed++}const slides=siteContent?.hero?.slides||[];for(let index=0;index<slides.length;index++){status.textContent="Optimising hero images ("+(index+1)+"/"+slides.length+")…";const response=await fetch(slides[index].src,{cache:"no-store"});if(!response.ok)throw new Error("Could not load hero image "+(index+1)+".");const blob=await response.blob();const sourceType=blob.type.startsWith("image/")?blob.type:"image/jpeg";const original=new File([blob],"hero-"+(index+1)+(sourceType==="image/png"?".png":sourceType==="image/webp"?".webp":".jpg"),{type:sourceType});const file=await optimiseImage(original,2560,0.84);const form=new FormData();form.append("file",file);const result=await api("/api/admin/hero-images",{method:"POST",body:form});slides[index].src=result.src}if(slides.length)await api("/api/admin/content",{method:"PUT",headers:{"content-type":"application/json"},body:JSON.stringify(siteContent)});status.textContent="Optimised "+completed+" product images and "+slides.length+" hero images."}catch(error){status.textContent=error.message}finally{button.disabled=false}});
document.getElementById("saveProducts").addEventListener("click",async()=>{const button=document.getElementById("saveProducts"),status=document.getElementById("productStatus");button.disabled=true;status.textContent="Saving product names…";try{await api("/api/admin/content",{method:"PUT",headers:{"content-type":"application/json"},body:JSON.stringify(siteContent)});status.textContent="Product names saved."}catch(error){status.textContent=error.message}finally{button.disabled=false}});
document.getElementById("saveContent").addEventListener("click",async()=>{
  const button=document.getElementById("saveContent"),status=document.getElementById("contentStatus");
  button.disabled=true;status.textContent="Saving…";
  try{await api("/api/admin/content",{method:"PUT",headers:{"content-type":"application/json"},body:JSON.stringify(siteContent)});status.textContent="Saved. Refresh the storefront to see changes."}
  catch(error){status.textContent=error.message}
  finally{button.disabled=false}
});
async function upload(id){const input=document.getElementById("file-"+id),button=document.getElementById("upload-"+id),status=document.getElementById("status-"+id),original=input.files&&input.files[0];if(!original){status.textContent="Choose an image first.";return}button.disabled=true;status.textContent="Optimising image…";try{const file=await optimiseImage(original,2200,0.84);const form=new FormData();form.append("file",file);await api("/api/admin/images/"+id,{method:"PUT",body:form});document.getElementById("preview-"+id).src="/media/scenes/"+id+"?v="+Date.now();input.value="";status.textContent="Updated successfully."}catch(error){status.textContent=error.message}finally{button.disabled=false}}
document.getElementById("loginForm").addEventListener("submit",async event=>{event.preventDefault();message.textContent="";try{await api("/api/admin/login",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({password:document.getElementById("password").value})});showApp()}catch(error){message.textContent=error.message}});
logout.addEventListener("click",async()=>{try{await api("/api/admin/logout",{method:"POST"});location.reload()}catch(error){alert(error.message)}});
(async()=>{try{await api("/api/admin/images");showApp()}catch(error){if(error.message==="Unauthorized")login.hidden=false;else if(error.message!=="Unauthorized")message.textContent=error.message}})();
</script>
</body></html>`;

export async function handleAdmin(request: Request, env: WorkerEnv | undefined): Promise<Response | null> {
  const url = new URL(request.url);
  const password = env?.EXHIBI_ADMIN_PASSWORD;
  const sessionSecret = env?.EXHIBI_SESSION_SECRET;
  const bucket = env?.EXHIBI_ASSETS;

  if (url.pathname === "/admin" && request.method === "GET") {
    return new Response(adminHtml, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex, nofollow" } });
  }
  if (!url.pathname.startsWith("/api/admin/")) return null;
  const missingBindings = [
    !password ? "EXHIBI_ADMIN_PASSWORD" : null,
    !sessionSecret ? "EXHIBI_SESSION_SECRET" : null,
    !bucket ? "EXHIBI_ASSETS (R2 bucket binding)" : null,
  ].filter((name): name is string => name !== null);
  if (missingBindings.length) {
    return json({ error: `Admin configuration missing: ${missingBindings.join(", ")}.` }, 503);
  }
  if (!sameOrigin(request)) return json({ error: "Invalid request origin." }, 403);

  if (url.pathname === "/api/admin/login" && request.method === "POST") {
    let body: { password?: string };
    try { body = await request.json() as { password?: string }; } catch { return json({ error: "Invalid request." }, 400); }
    const supplied = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(body.password ?? ""));
    const expected = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(password));
    const a = new Uint8Array(supplied), b = new Uint8Array(expected);
    if (a.length !== b.length || !a.every((byte, index) => byte === b[index])) return json({ error: "Incorrect password." }, 401);
    const token = await createSession(sessionSecret);
    return json({ ok: true }, 200, { "set-cookie": cookieHeader(token, SESSION_TTL_SECONDS), "cache-control": "no-store" });
  }

  if (url.pathname === "/api/admin/logout" && request.method === "POST") {
    return new Response(null, { status: 204, headers: { "set-cookie": cookieHeader("", 0), "cache-control": "no-store" } });
  }

  if (!(await validSession(request, sessionSecret))) return json({ error: "Unauthorized" }, 401);
  if (url.pathname === "/api/admin/content" && request.method === "GET") {
    const object = await bucket.get("content/site.json");
    if (!object) return json(defaultSiteContent, 200, { "cache-control": "no-store" });
    try {
      return json(JSON.parse(await new Response(object.body).text()), 200, { "cache-control": "no-store" });
    } catch {
      return json({ error: "The saved site content could not be read." }, 500);
    }
  }

  if (url.pathname === "/api/admin/content" && request.method === "PUT") {
    let submitted: unknown;
    try { submitted = await request.json(); } catch { return json({ error: "Invalid content document." }, 400); }
    if (!submitted || typeof submitted !== "object" || Array.isArray(submitted)) return json({ error: "Content must be a JSON object." }, 400);
    const serialized = JSON.stringify(submitted);
    if (serialized.length > 256 * 1024) return json({ error: "Content document is too large." }, 413);
    await bucket.put("content/site.json", new TextEncoder().encode(serialized).buffer as ArrayBuffer, {
      httpMetadata: { contentType: "application/json; charset=utf-8", cacheControl: "no-store" },
    });
    return json({ ok: true }, 200, { "cache-control": "no-store" });
  }

  if (url.pathname === "/api/admin/hero-images" && request.method === "POST") {
    let form: FormData;
    try { form = await request.formData(); } catch { return json({ error: "Could not read the uploaded file." }, 400); }
    const file = form.get("file");
    if (!(file instanceof File)) return json({ error: "Choose an image to upload." }, 400);
    if (file.size > MAX_IMAGE_BYTES) return json({ error: "Image is too large. Maximum size is 15 MB." }, 413);
    const extensions: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
    const extension = extensions[file.type];
    if (!extension) return json({ error: "Use a JPG, PNG or WebP image." }, 415);
    const id = crypto.randomUUID();
    await bucket.put("hero/" + id + "." + extension, await file.arrayBuffer(), { httpMetadata: { contentType: file.type, cacheControl: "public, max-age=300" } });
    return json({ ok: true, src: "/media/hero/" + id + "." + extension }, 200, { "cache-control": "no-store" });
  }

  if (url.pathname === "/api/admin/images" && request.method === "GET") {
    const listed = await bucket.list({ prefix: "scenes/", limit: 100 });
    const images = Object.fromEntries(IMAGE_IDS.map((id) => [id, listed.objects.some((object) => object.key === "scenes/" + id)]));
    return json({ images }, 200, { "cache-control": "no-store" });
  }

  const uploadMatch = url.pathname.match(/^\/api\/admin\/images\/([a-z]+)$/);
  if (uploadMatch && request.method === "PUT") {
    const id = uploadMatch[1];
    if (!id || !isImageId(id)) return json({ error: "Unknown scene." }, 404);
    const declaredLength = Number(request.headers.get("content-length") ?? 0);
    if (declaredLength > MAX_IMAGE_BYTES + 1024 * 1024) return json({ error: "Image is too large. Maximum size is 15 MB." }, 413);
    let form: FormData;
    try { form = await request.formData(); } catch { return json({ error: "Could not read the uploaded file." }, 400); }
    const file = form.get("file");
    if (!(file instanceof File)) return json({ error: "Choose an image to upload." }, 400);
    if (file.size > MAX_IMAGE_BYTES) return json({ error: "Image is too large. Maximum size is 15 MB." }, 413);
    const contentTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!contentTypes.includes(file.type)) return json({ error: "Use a JPG, PNG or WebP image." }, 415);
    await bucket.put("scenes/" + id, await file.arrayBuffer(), { httpMetadata: { contentType: file.type, cacheControl: "public, max-age=300" } });
    return json({ ok: true, id }, 200, { "cache-control": "no-store" });
  }

  return json({ error: "Not found." }, 404);
}

export async function handleMedia(request: Request, env: WorkerEnv | undefined): Promise<Response | null> {
  const url = new URL(request.url);
  const heroMatch = url.pathname.match(/^\/media\/hero\/([0-9a-f-]{36}\.(?:jpg|png|webp))$/);
  if (heroMatch && (request.method === "GET" || request.method === "HEAD")) {
    const object = await env?.EXHIBI_ASSETS?.get("hero/" + heroMatch[1]);
    if (!object) return new Response("Not found", { status: 404 });
    const headers = new Headers();
    object.writeHttpMetadata(headers);
    headers.set("etag", object.httpEtag);
    headers.set("cache-control", "public, max-age=300");
    headers.set("x-content-type-options", "nosniff");
    return new Response(request.method === "HEAD" ? null : object.body, { headers });
  }
  const match = url.pathname.match(/^\/media\/scenes\/([a-z]+)(?:\.jpg)?$/);
  if (!match || request.method !== "GET" && request.method !== "HEAD") return null;
  const id = match[1];
  if (!id || !isImageId(id)) return new Response("Not found", { status: 404 });
  const object = await env?.EXHIBI_ASSETS?.get("scenes/" + id);
  if (!object) return Response.redirect(new URL("/scenes/" + id + ".jpg", request.url), 302);
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("etag", object.httpEtag);
  headers.set("cache-control", "public, max-age=300");
  headers.set("x-content-type-options", "nosniff");
  return new Response(request.method === "HEAD" ? null : object.body, { headers });
}


export async function handlePublicContent(env: WorkerEnv | undefined): Promise<Response> {
  const object = await env?.EXHIBI_ASSETS?.get("content/site.json");
  if (!object) {
    return new Response(JSON.stringify(defaultSiteContent), {
      headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
    });
  }
  try {
    const content = await new Response(object.body).text();
    JSON.parse(content);
    return new Response(content, {
      headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
    });
  } catch {
    return new Response(JSON.stringify(defaultSiteContent), {
      headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
    });
  }
}
