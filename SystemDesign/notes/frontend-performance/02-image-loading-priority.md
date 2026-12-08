# Image Loading and Fetch Priority

`loading` controls **when loading begins**. `fetchpriority` tells the browser **how important the request is**.

```html
<!-- Important image visible at the top -->
<img
  src="hero.webp"
  loading="eager"
  fetchpriority="high"
  width="1200"
  height="600"
  alt="Main banner"
/>

<!-- Noncritical image below the first screen -->
<img
  src="product.webp"
  loading="lazy"
  fetchpriority="low"
  width="400"
  height="300"
  alt="Product"
/>
```

| Value | Meaning |
| --- | --- |
| `loading="eager"` | Load normally and immediately |
| `loading="lazy"` | Delay until the image is near the viewport |
| `fetchpriority="high"` | High-importance hint |
| `fetchpriority="low"` | Low-importance hint |

Important rules:

- Do not lazy-load the main hero/LCP image.
- Always provide `width` and `height` to reduce layout shift.
- `fetchpriority` is a hint, not a guaranteed loading order.
- Native lazy loading does not require JavaScript.
