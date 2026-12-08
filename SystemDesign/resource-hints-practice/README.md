# Resource Hints Practice

An actual browser resource-hints demonstration with no artificial response delay.

## Run

```bash
cd resource-hints-practice
npm start
```

Open [http://127.0.0.1:3002](http://127.0.0.1:3002).

The same Node process starts:

- Main page: `http://127.0.0.1:3002`
- Separate resource origin: `http://localhost:3003`

Using two hostnames lets `dns-prefetch` and `preconnect` prepare a different origin. The floating server log shows TCP connections and HTTP requests.

## Hints demonstrated

| Hint | Purpose |
| --- | --- |
| `dns-prefetch` | Resolve a hostname early |
| `preconnect` | Resolve DNS and establish a connection early |
| `preload` | Fetch an important current-page resource early |
| `prefetch` | Fetch/cache a likely future resource or page |
| `modulepreload` | Fetch a module with module semantics into the module map |
| Speculation Rules `prerender` | Load and render a likely next page in a hidden state |

Resource hints are hints to the browser. Speculative work such as prefetching or prerendering may be skipped because of browser support, user settings, memory pressure, data-saving mode or other heuristics.

The older `<link rel="prerender">` form is not used. Modern Chromium-based browsers use the Speculation Rules API.
