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
.editor-group{margin:24px 0;padding:18px;background:white;border:1px solid var(--line)}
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
<div class="grid" id="grid"></div>
<section class="editor-section" id="copyEditor">
<p class="eyebrow">Storefront / Content</p><h2>Edit website copy.</h2>
<p class="editor-intro">Edit product names, descriptions, prices, navigation, headings and other saved storefront text here. Changes are saved to Cloudflare R2 and appear on the live site after refresh.</p>
<div id="contentFields"></div>
<div class="editor-actions"><button id="saveContent" type="button">Save website copy</button><span class="editor-status" id="contentStatus"></span></div>
</section>
<div class="note">Images are stored in your private Cloudflare R2 bucket. The original files in the GitHub repository remain untouched as a fallback.</div>
</main>
<script>
const ids=[["can","Aluminium Can"],["cards","Business Cards"],["tote","Canvas Tote"],["tee","Folded Tee"],["poster","Taped Poster"],["cup","Coffee Cup"]];
const login=document.getElementById("login"),app=document.getElementById("app"),grid=document.getElementById("grid"),logout=document.getElementById("logout"),message=document.getElementById("message");
async function api(url,options={}){const response=await fetch(url,{credentials:"same-origin",...options});if(!response.ok){let body={};try{body=await response.json()}catch{}throw new Error(body.error||"Something went wrong ("+response.status+")")}return response.status===204?null:response.json()}
function showApp(){login.hidden=true;app.hidden=false;logout.hidden=false;render();loadContent()}
function render(){grid.innerHTML=ids.map(([id,name])=>'<article class="card"><div class="preview"><img id="preview-'+id+'" src="/media/scenes/'+id+'?v='+Date.now()+'" alt="'+name+'"></div><div class="meta"><span class="name">'+name+'</span><span class="key">scenes/'+id+'</span></div><input class="file" id="file-'+id+'" type="file" accept="image/jpeg,image/png,image/webp"><div class="actions"><button id="upload-'+id+'" type="button">Replace image</button></div><div class="status" id="status-'+id+'"></div></article>').join("");
ids.forEach(([id])=>{document.getElementById("upload-"+id).addEventListener("click",()=>upload(id))})}
let siteContent=null;
const contentFields=document.getElementById("contentFields");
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
async function loadContent(){
  const status=document.getElementById("contentStatus");status.textContent="Loading saved copy…";
  try{siteContent=await api("/api/admin/content");contentFields.replaceChildren(renderContentFields(siteContent));status.textContent="";}catch(error){status.textContent=error.message}
}
document.getElementById("saveContent").addEventListener("click",async()=>{
  const button=document.getElementById("saveContent"),status=document.getElementById("contentStatus");
  button.disabled=true;status.textContent="Saving…";
  try{await api("/api/admin/content",{method:"PUT",headers:{"content-type":"application/json"},body:JSON.stringify(siteContent)});status.textContent="Saved. Refresh the storefront to see changes."}
  catch(error){status.textContent=error.message}
  finally{button.disabled=false}
});
async function upload(id){const input=document.getElementById("file-"+id),button=document.getElementById("upload-"+id),status=document.getElementById("status-"+id),file=input.files&&input.files[0];if(!file){status.textContent="Choose an image first.";return}button.disabled=true;status.textContent="Uploading…";try{const form=new FormData();form.append("file",file);await api("/api/admin/images/"+id,{method:"PUT",body:form});document.getElementById("preview-"+id).src="/media/scenes/"+id+"?v="+Date.now();input.value="";status.textContent="Updated successfully."}catch(error){status.textContent=error.message}finally{button.disabled=false}}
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
