# Lazy Loading and Fetch Priority Practice

This demo compares four image-loading combinations:

```html
<img loading="eager" fetchpriority="high" />
<img loading="eager" fetchpriority="low" />
<img loading="lazy" fetchpriority="high" />
<img loading="lazy" fetchpriority="low" />
```

## Run

```bash
cd lazy-loading-practice
npm start
```

Open [http://localhost:3001](http://localhost:3001).

No packages need to be installed. The project only uses built-in Node.js modules.

## Meaning

- `loading="eager"`: start loading immediately.
- `loading="lazy"`: wait until the image is close to the viewport.
- `fetchpriority="high"`: hint that the request is important.
- `fetchpriority="low"`: hint that the request is less important.

`fetchpriority` is a hint, not a guaranteed execution order. It does not replace `loading`.

The page displays image `load` events and viewport-entry events. The server terminal also prints when each image is requested.
