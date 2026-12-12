// 端末への保存（Service Worker）：index.html から登録される。
//   lib＝ライブラリ（lib・coloring と外部の予備）
//   一度読んだファイルは端末に保存し、次からは端末のものを使う（ページ本体は、つながる時はネットの最新を使う）
//   保存場所の名前は index.html の storeCacheName と同じ（出土品版・恐竜版は 版の名前を付けて、同じサイトに置いた ほかの版と分ける）
const BASE = new URL("./", self.location.href).href;
const CDN = ["https://code4fukui.github.io/three.js/", "https://unpkg.com/@google/model-viewer@", "https://cdn.jsdelivr.net/npm/js-aruco2@"];
const NAME = c => "quest-" + "dino-" + c;

function catOf(url) {
  if (url.startsWith(BASE)) {
    const p = url.slice(BASE.length).split("?")[0];
    if (p.startsWith("lib/") || p.startsWith("coloring/")) return "lib";
    return null;
  }
  if (CDN.some(b => url.startsWith(b))) return "lib";
  return null;
}
const keep = r => r && (r.ok || r.type === "opaque");

async function serve(req, url, cat) {
  const c = await caches.open(NAME(cat));
  const hit = await c.match(url, { ignoreVary: true });
  if (hit) return hit;
  try {
    const res = await fetch(req);
    if (keep(res)) c.put(url, res.clone()).catch(() => {});
    return res;
  } catch (e) {
    const hit = await c.match(url, { ignoreVary: true });
    if (hit) return hit;
    throw e;
  }
}
async function page(req) {
  const c = await caches.open(NAME("lib"));
  const url = req.url.split("#")[0].split("?")[0];
  try {
    const res = await fetch(req);
    if (res.ok) c.put(url, res.clone()).catch(() => {});
    return res;
  } catch {
    return (await c.match(url, { ignoreVary: true })) || (await c.match(BASE + "index.html", { ignoreVary: true })) || (await c.match(BASE, { ignoreVary: true })) || Response.error();
  }
}

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || req.headers.has("range")) return;
  const url = req.url.split("#")[0];
  if (req.mode === "navigate") { if (url.startsWith(BASE)) e.respondWith(page(req)); return; }
  const cat = catOf(url);
  if (cat) e.respondWith(serve(req, url, cat));
});
