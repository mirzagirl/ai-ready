# Content Visibility

`content-visibility` lets the browser skip rendering off-screen content until it is needed.

```css
.long-section {
  content-visibility: auto;
  contain-intrinsic-size: auto 600px;
}
```

- `visible`: render normally; this is the default.
- `auto`: browser may skip off-screen layout and painting.
- `hidden`: skip rendering the contents.
- `contain-intrinsic-size`: reserves an estimated size and reduces page jumps.

| Feature | Saves |
| --- | --- |
| `loading="lazy"` | Network work for images and iframes |
| `content-visibility: auto` | Rendering work for HTML sections |
| `IntersectionObserver` | Nothing by itself; it notifies JavaScript |

Use `content-visibility: auto` for long articles, product lists and dashboard sections. It does not stop JavaScript or guarantee that images will not download.

Memory rule:

> Lazy loading saves network work. Content visibility saves rendering work.
