
"use strict";

// ==========================================
// تنظیمات اصلی کش دکوریتو
// ==========================================

const CACHE_NAME = "decorito-v16";

const FILES_TO_CACHE = [
  "./",
  "./index.html",
  "./style.css",
  "./app.js",
  "./db.js",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png"
];


// ==========================================
// نصب نسخه جدید
// ==========================================

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      await cache.addAll(FILES_TO_CACHE);
    })()
  );
});

// ==========================================
// دریافت درخواست تأیید به‌روزرسانی
// ==========================================

self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

// ==========================================
// فعال‌سازی نسخه جدید
// ==========================================

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();

      await Promise.all(
        names
          .filter(name =>
            name.startsWith("decorito-") &&
            name !== CACHE_NAME
          )
          .map(name => caches.delete(name))
      );

      await self.clients.claim();
    })()
  );
});


// ==========================================
// فعال‌سازی نسخه جدید
// ==========================================

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();

      await Promise.all(
        names
          .filter(name =>
            name.startsWith("decorito-") &&
            name !== CACHE_NAME
          )
          .map(name => caches.delete(name))
      );

      await self.clients.claim();
    })()
  );
});

// ==========================================
// مدیریت درخواست فایل‌ها
// ==========================================

self.addEventListener("fetch", (event) => {
  const request = event.request;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  const isAppFile =
    request.mode === "navigate" ||
    /\.(html|js|css)$/i.test(url.pathname);

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);

      // فایل‌های اصلی: ابتدا دریافت نسخه جدید
      if (isAppFile) {
        try {
          const response = await fetch(request, {
            cache: "no-store"
          });

          if (response.ok) {
            await cache.put(request, response.clone());
          }

          return response;

        } catch (error) {
          const cached = await cache.match(request);

          if (cached) return cached;

          if (request.mode === "navigate") {
            return await cache.match("./index.html");
          }

          throw error;
        }
      }

      // تصاویر و سایر فایل‌ها: ابتدا کش
      const cached = await cache.match(request);

      if (cached) return cached;

      try {
        const response = await fetch(request);

        if (response.ok) {
          await cache.put(request, response.clone());
        }

        return response;

      } catch (error) {
        return Response.error();
      }
    })()
  );
});
