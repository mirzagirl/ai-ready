# Service-Worker Storage and Cache Types

The two main persistent storage options used with service workers are Cache Storage and IndexedDB.

| Storage | Best for | Data model |
| --- | --- | --- |
| Cache Storage | HTML, CSS, JavaScript, images and GET responses | Request → Response |
| IndexedDB | Drafts, application records and mutation queues | Key → structured object |
| HTTP cache | Automatic network-response reuse | Browser-managed responses |
| Memory variables | Temporary calculations | JavaScript values |

`localStorage` and `sessionStorage` are not available inside a service worker. Memory variables are unreliable because the browser can stop and restart the worker.

## Cache Storage

Cache Storage keeps complete request/response pairs:

```javascript
const cache = await caches.open("static-v1");

await cache.addAll([
  "/",
  "/app.js",
  "/styles.css",
  "/logo.png",
]);
```

Use it for:

- Application shell
- HTML, CSS and JavaScript
- Images and fonts
- Offline fallback page
- Selected GET API responses

The Cache API only stores GET requests. Do not use the static-assets cache as a POST/PUT outbox.

## IndexedDB

IndexedDB is a structured local database with object stores, keys, indexes and transactions.

For a standalone example without any workers, see [IndexedDB notes and runnable HTML](10-indexeddb.md).

Example outbox record:

```javascript
{
  id: "submission-101",
  method: "POST",
  url: "/api/forms",
  body: {
    name: "Ali",
    message: "Hello"
  },
  status: "pending",
  createdAt: 1787650000000
}
```

Use it for:

- Offline form submissions
- Pending POST/PUT requests
- Document drafts
- Shopping carts
- Messages waiting to send
- Synchronization status
- User-created data

## Cache Storage vs IndexedDB

| Feature | Cache Storage | IndexedDB |
| --- | --- | --- |
| Data model | Request → Response | Key → structured object |
| Search by fields | No | Yes, using indexes |
| Update one property | Difficult | Easy |
| Transactions | No application-data transactions | Yes |
| Static assets | Excellent | Poor choice |
| GET responses | Good | Possible, but more work |
| POST/PUT queue | Wrong choice | Correct choice |

Memory rule:

> Cache Storage stores what the server returned. IndexedDB stores what the application knows.

## Service-worker cache categories

### Precache

Stores known application-shell files during service-worker installation:

```javascript
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open("static-v1").then((cache) => {
      return cache.addAll([
        "/",
        "/app.js",
        "/styles.css",
        "/offline.html",
      ]);
    })
  );
});
```

### Runtime cache

Stores resources as users request them:

```javascript
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    caches.open("runtime-v1").then(async (cache) => {
      const cached = await cache.match(event.request);
      if (cached) return cached;

      const response = await fetch(event.request);
      await cache.put(event.request, response.clone());
      return response;
    })
  );
});
```

### Offline fallback cache

Contains a fallback page returned when navigation and cache lookup fail:

```javascript
return fetch(event.request).catch(() => {
  return caches.match("/offline.html");
});
```

### Workbox caches and queues

```text
Workbox precache       → Cache Storage
Workbox runtime cache  → Cache Storage
Background Sync queue  → IndexedDB
```

### Browser HTTP cache

The HTTP cache is automatic and separate from service-worker Cache Storage. It follows response headers such as:

```http
Cache-Control: public, max-age=31536000, immutable
ETag: "asset-version-10"
```

Application JavaScript cannot enumerate and manage the HTTP cache like a named Cache Storage cache.

## Recommended PWA structure

```text
Cache Storage
├── Application shell
├── CSS and JavaScript
├── Images and fonts
├── Offline page
└── Selected GET responses

IndexedDB
├── Form drafts
├── Pending POST/PUT requests
├── Shopping cart
├── Sync status
└── User-created data

Backend database
└── Final synchronized source of truth
```

## Storage quota

Cache Storage and IndexedDB share the origin's browser-managed storage quota.

```javascript
const estimate = await navigator.storage.estimate();

console.log("Used:", estimate.usage);
console.log("Quota:", estimate.quota);

const persistent = await navigator.storage.persist();
console.log("Persistent storage:", persistent);
```

Important rules:

- Browsers may remove best-effort storage under storage pressure.
- Request persistent storage for important offline user data when appropriate.
- Updating or unregistering a service worker does not automatically remove every old cache.
- Delete obsolete named caches during the service worker's `activate` event.
- Remove successfully synchronized outbox records from IndexedDB.
- The backend remains the final source of truth for synchronized data.

## References

- [Service Worker specification](https://www.w3.org/TR/service-workers/)
- [IndexedDB specification](https://www.w3.org/TR/IndexedDB/)
- [WHATWG Storage Standard](https://storage.spec.whatwg.org/)
- [HTTP Caching specification](https://www.rfc-editor.org/rfc/rfc9111.html)
