# Service Workers and Offline Form Submission

A service worker is a background script that sits between a controlled web page and the network. It can intercept requests, return cached responses and react to events such as background synchronization.

Service workers require HTTPS in production. Localhost is allowed for development.

## Is an offline PWA only a visible UI?

No. A PWA can provide multiple levels of offline behavior:

| Capability | What happens offline? |
| --- | --- |
| Cached application shell | HTML, CSS and JavaScript can still open |
| Cached GET data | Previously stored content can be displayed |
| New local data | Forms and edits can be stored in IndexedDB |
| POST/PUT to backend | Cannot reach the server until connectivity returns |
| Background synchronization | Queued mutations can be retried later |

The UI can say that a form is **queued**, but it must not say **submitted to the server** until the backend confirms it.

## Offline form-submission flow

```text
User submits form while offline
              ↓
Service worker intercepts POST/PUT
              ↓
Request is saved to an IndexedDB outbox
              ↓
UI receives "queued" and shows Pending sync
              ↓
Connectivity returns
              ↓
Background Sync wakes the service worker
              ↓
Service worker sends the saved request
              ↓
Server confirms success
              ↓
Delete request from outbox and show Synced
```

## React request

Use an idempotency key so the backend can recognize retries of the same mutation:

```javascript
async function submitForm(formData) {
  const submissionId = crypto.randomUUID();

  const response = await fetch("/api/forms", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Idempotency-Key": submissionId,
    },
    body: JSON.stringify({
      submissionId,
      ...formData,
    }),
  });

  const result = await response.json();

  if (result.queued) {
    return { status: "pending", submissionId };
  }

  return { status: "submitted", submissionId };
}
```

The server must support the idempotency-key behavior. Sending the header alone does not prevent duplicates.

## Service-worker outline

This is a simplified outline. `saveToOutbox()`, `readOutbox()` and `removeFromOutbox()` use IndexedDB.

```javascript
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  const isFormApi = url.pathname === "/api/forms";
  const isMutation = ["POST", "PUT"].includes(event.request.method);

  if (isFormApi && isMutation) {
    event.respondWith(sendOrQueue(event.request));
  }
});

async function sendOrQueue(request) {
  try {
    const response = await fetch(request.clone());

    // fetch() does not throw for HTTP 4xx/5xx responses.
    if (!response.ok) return response;

    return response;
  } catch (networkError) {
    const queuedRequest = {
      id: crypto.randomUUID(),
      url: request.url,
      method: request.method,
      headers: [...request.headers],
      body: await request.clone().text(),
    };

    await saveToOutbox(queuedRequest);

    if ("sync" in self.registration) {
      await self.registration.sync.register("form-outbox");
    }

    return new Response(
      JSON.stringify({ queued: true, id: queuedRequest.id }),
      {
        status: 202,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
}
```

`202 Accepted` means the mutation was accepted into the local queue. It does not mean the backend has processed it.

## Replay the queue

```javascript
self.addEventListener("sync", (event) => {
  if (event.tag === "form-outbox") {
    event.waitUntil(replayOutbox());
  }
});

async function replayOutbox() {
  const queuedRequests = await readOutbox();

  for (const item of queuedRequests) {
    const response = await fetch(item.url, {
      method: item.method,
      headers: Object.fromEntries(item.headers),
      body: item.body,
    });

    if (!response.ok) {
      throw new Error(`Replay failed with ${response.status}`);
    }

    await removeFromOutbox(item.id);
  }
}
```

Rejecting the promise passed to `event.waitUntil()` lets a supporting browser decide whether to retry the sync later.

## Workbox alternative

Workbox can store failed mutation requests in IndexedDB and retry them later:

```javascript
import { BackgroundSyncPlugin } from "workbox-background-sync";
import { registerRoute } from "workbox-routing";
import { NetworkOnly } from "workbox-strategies";

const formQueue = new BackgroundSyncPlugin("form-outbox", {
  maxRetentionTime: 24 * 60,
});

const mutationStrategy = new NetworkOnly({
  plugins: [formQueue],
});

registerRoute(
  ({ url }) => url.pathname === "/api/forms",
  mutationStrategy,
  "POST"
);

registerRoute(
  ({ url }) => url.pathname === "/api/forms",
  mutationStrategy,
  "PUT"
);
```

## Important production rules

- Store queued POST/PUT data in IndexedDB or a Workbox queue, not in the normal static-assets cache.
- Clone a request before reading its body because request bodies are streams.
- Use unique IDs and server-supported idempotency keys to prevent duplicate submissions.
- Display separate states: `Pending`, `Syncing`, `Synced` and `Failed`.
- Decide which HTTP errors are retryable. A network failure is different from validation error `400` or unauthorized error `401`.
- Authentication may expire before replay; handle re-authentication safely.
- Background Sync is not universally available. Fall back to replaying the IndexedDB outbox when the application starts or receives an `online` event.
- Attempt the request and handle failure; an online-status flag alone does not prove that the backend is reachable.
- Keep sensitive offline data protected and delete it after confirmed synchronization.

## Short answer

> A service worker can intercept POST and PUT. While offline, it cannot submit them to the backend immediately, but it can queue them locally and retry when connectivity returns.

## References

- [Implementation of service worker using ReactJS Application to Build PWA](https://medium.com/@foyemc/implementation-of-service-worker-using-reactjs-application-to-build-pwa-6366fd9a0527) — the article supplied for these notes; published January 5, 2022.
- [Service Worker explainer](https://github.com/w3c/ServiceWorker/blob/main/explainer.md)
- [Web Background Synchronization specification](https://wicg.github.io/background-sync/spec/)
- [Workbox: Retrying requests when back online](https://developer.chrome.com/docs/workbox/retrying-requests-when-back-online/)
