// Never cache pages, authorization responses or video.
self.addEventListener("install",event=>event.waitUntil(self.skipWaiting()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith("ioa-"))await caches.delete(key);
 await self.clients.claim();
})()));

self.addEventListener("notificationclick",event=>{event.notification.close();const channel=event.notification.data?.channel;if(!["ioa-1","ioa-24","ioa-sport","kotovo-tv"].includes(channel))return;const url=new URL("./?channel="+encodeURIComponent(channel),self.registration.scope).href;event.waitUntil(self.clients.openWindow(url));});
