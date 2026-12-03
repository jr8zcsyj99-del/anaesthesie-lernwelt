"use strict";
const CACHE = "paediklar-static-v1";
const ROOT = new URL("./", self.location.href);
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(["./", "./index.html", "./icon.svg", "./icon-180.png", "./icon-192.png", "./icon-512.png", "./app.webmanifest"])).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("paediklar-static-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url), path = u.pathname.slice(ROOT.pathname.length);
  if(e.request.method !== "GET" || u.origin !== ROOT.origin || !u.pathname.startsWith(ROOT.pathname) || !["","index.html","icon.svg","icon-180.png","icon-192.png","icon-512.png","app.webmanifest"].includes(path))return;
  e.respondWith(fetch(e.request).then(resp => {
    if(resp.ok) {const copy=resp.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(e.request,copy)).catch(()=>{}));}
    return resp;
  }).catch(async () => (await caches.match(e.request)) || (e.request.mode==="navigate" ? await caches.match(ROOT.href) : null) || Response.error()));
});
