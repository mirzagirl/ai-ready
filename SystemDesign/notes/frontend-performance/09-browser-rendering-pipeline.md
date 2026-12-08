# Browser Rendering: Reflow, Repaint and Layout Shifts

## One-line definition

The browser converts HTML, CSS and JavaScript into pixels through this simplified pipeline:

```text
HTML -> DOM -----------\
                       -> Render tree -> Layout -> Paint -> Composite -> Screen
CSS  -> CSSOM ---------/
JavaScript can change the DOM or styles at any time.
```

Memory rule:

> Style decides appearance, layout decides geometry, paint draws pixels, and composite combines layers.

## The critical rendering path

This is the fuller meaning of the second image:

![Critical rendering path, layout shifts and repaints](images/critical-rendering-path-layout-shifts.png)

*Reference image: initial page loading, scripting, rendering and painting stages.*

1. The browser requests and receives the HTML.
2. It parses HTML and builds the DOM: the page's content and structure.
3. It downloads and parses CSS and builds the CSSOM: the style rules.
4. JavaScript may read or change the DOM and CSSOM.
5. The browser combines the visible DOM and calculated styles into rendering data.
6. Layout calculates every visible element's size and position.
7. Paint creates drawing instructions for text, colors, borders, images and shadows.
8. Compositing combines painted layers and displays the final phrjbvgfefccbeernruighfrtjbvhlvigrjfe
9. im `
The real browser does not always run these as one strictly sequential line. Loading, parsing and other work can overlap.

### Important loading events and metrics

| Name | Meaning |
| --- | --- |
| `DOMContentLoaded` | The HTML has been parsed, and deferred/module scripts needed for this event have executed. It does not wait for every image. |
| `load` | The document and its load-delaying resources, such as images, have finished loading. |
| FCP | First Contentful Paint: the first text, image or other content is painted. |
| TTI | Time to Interactive: an older diagnostic for when a page becomes reliably interactive; it is not a current Core Web Vital. |

Important blocking behavior:

- CSS is render-blocking because the browser needs styles before safely painting the page.
- A normal classic `<script>` can block HTML parsing while it downloads and runs.
- `defer`, `async`, modules and critical CSS help control these delays.

## What each rendering stage means

### 1. JavaScript

JavaScript can change content, classes, styles or element positions:

```javascript
card.textContent = "Loaded";
card.classList.add("active");
card.style.width = "400px";
```

The browser then performs only the later stages needed by that change.

### 2. Style calculation

The browser matches CSS rules to elements and calculates their final styles.

```css
.card.active {
  background: green;
}
```

### 3. Layout, also called reflow

Layout calculates geometry: width, height and position.

Typical properties that can require layout include:

- `width`, `height`, `min-height` and `max-width`
- `margin`, `padding` and border width
- `display`, `position`, `top`, `left`, `right` and `bottom`
- Font size, line height and content changes
- Grid and flexbox changes that affect element geometry

A layout can affect other elements. Making a heading taller, for example, may push every element below it downward.

### 4. Paint, also called repaint

Paint produces the drawing instructions for visible details such as text, colors, borders, images and shadows.

Changes such as these normally skip layout but still need paint:

- `color`
- `background-color`
- `border-color`
- `box-shadow`
- `visibility`

### 5. Composite

The compositor places the browser's layers in the correct order and produces the image shown on screen.

`transform` and `opacity` animations can often skip layout and paint and use only compositing when the element is on a composited layer. This is an optimization, not an unconditional guarantee.

## Reading the first image

![Rendering stages and the cost of different property changes](images/browser-rendering-property-costs.png)

*Reference image: layout, paint and compositor work caused by JavaScript and CSS changes.*

```text
Geometry change
JavaScript -> Style -> Layout -> Paint -> Composite

Visual-only change
JavaScript -> Style ----------> Paint -> Composite

Compositor-friendly change
JavaScript -> Style -----------------> Composite
```

| Example change | Usual work | Relative cost |
| --- | --- | --- |
| `width`, `height`, `top`, content | Style + layout + paint + composite | Usually highest |
| `color`, `background`, shadow | Style + paint + composite | Medium |
| `transform`, `opacity` | Often style + composite | Usually lowest |

This is why moving an element with `transform: translateX(...)` is usually smoother than repeatedly changing `left` or `width`.

```css
/* Usually expensive because geometry changes */
.box.bad-animation {
  animation: move-with-left 500ms linear;
}

@keyframes move-with-left {
  to { left: 300px; }
}

/* Usually compositor-friendly */
.box.good-animation {
  animation: move-with-transform 500ms linear;
}

@keyframes move-with-transform {
  to { transform: translateX(300px); }
}
```

Do not add `will-change` to everything. Extra compositor layers consume memory. Use it only for a measured animation problem and remove it when no longer needed.

## Reflow, repaint and layout shift are different

| Term | Definition | Example |
| --- | --- | --- |
| Reflow/layout | Recalculating element size or position | Change a card's width |
| Repaint | Redrawing an element's pixels | Change its background color |
| Composite | Combining existing or changed layers | Move a transformed layer |
| Layout shift | Visible content unexpectedly moves from one frame to another | A late image pushes text down |

Important:

> A layout calculation is browser work. A layout shift is a visible user-experience problem. Layout can happen without creating a layout shift.

For example, changing a panel's width while it is outside the viewport can cause layout without shifting visible content. A user-expected movement after clicking a button may also not be treated like an unexpected CLS shift.

## Common causes of layout shifts

- Images or videos without dimensions
- Ads, embeds and iframes without reserved space
- Content inserted above existing content after the page appears
- Web fonts with different character measurements from the fallback font
- Animating geometry properties such as `top`, `left`, `width` and `height`

Reserve space before content arrives:

```html
<img
  src="product.webp"
  width="800"
  height="450"
  alt="Product"
/>
```

```css
.video-placeholder {
  aspect-ratio: 16 / 9;
  width: 100%;
}

.ad-slot {
  min-height: 250px;
}
```

## Progressive enhancement for image formats

![AVIF, WebP and JPEG progressive enhancement with the picture element](images/progressive-enhancement-avif-webp-jpeg.png)

*Reference image: offer modern image formats first while keeping a reliable JPEG fallback.*

### Definition

Progressive enhancement means starting with a basic version that works broadly, then offering an enhanced version to browsers that support it.

For images:

```text
Preferred modern format   -> AVIF
Second modern format      -> WebP
Reliable fallback         -> JPEG or PNG
```

### Code from the image

```html
<picture>
  <source srcset="photo.avif" type="image/avif" />
  <source srcset="photo.webp" type="image/webp" />

  <img
    src="photo.jpg"
    alt="Photo description"
    width="360"
    height="240"
  />
</picture>
```

### How the browser selects the image

The browser checks the `<source>` elements in document order:

1. If it supports `image/avif`, it selects `photo.avif`.
2. Otherwise, if it supports `image/webp`, it selects `photo.webp`.
3. Otherwise, it uses `photo.jpg` from the `<img>` element.

The browser normally selects one suitable source; it does not download all three images. Put the preferred format first because the first supported matching source wins.

### Why each part is important

| Code | Purpose |
| --- | --- |
| `<picture>` | Provides alternative sources for one image. It does not draw the image itself. |
| `<source srcset="...">` | Supplies an alternative candidate. Use `srcset`, not `src`, inside a picture source. |
| `type="image/avif"` | Lets the browser skip the source when it cannot decode that format. |
| `<img src="photo.jpg">` | The actual image element and the final fallback. It is required inside `<picture>`. |
| `alt` | Gives an accessible text alternative when the image cannot be seen. |
| `width` and `height` | Establish the aspect ratio early so the browser reserves space and reduces layout shift. |

Important points:

- AVIF and WebP often provide better compression than JPEG or PNG, reducing download time and data usage.
- The browser does not convert `photo.jpg` into AVIF or WebP. The build process, server or image CDN must generate and serve those files.
- All format versions should represent the same image and normally use the same aspect ratio.
- The server should send the correct MIME types, such as `image/avif` and `image/webp`.
- Use a meaningful `alt` value. Use `alt=""` only when an image is purely decorative.
- For a below-the-fold image, `loading="lazy"` can also be added to `<img>`. Do not lazy-load the main LCP/hero image.

Memory rule:

> `<picture>` offers choices, `<source>` lists preferred formats, and `<img>` displays the winner and provides the fallback.

Progressive enhancement is not only for images. The general rule is:

```text
Build a working baseline -> detect/support newer capability -> add the enhancement
```

## Forced synchronous layout

Browsers normally batch style and layout work. A geometry read can force the browser to perform layout immediately when JavaScript has already invalidated the layout.

```javascript
const box = document.querySelector(".box");

box.style.width = "400px";       // Write: layout is now dirty
console.log(box.offsetWidth);     // Read: may force layout now
```

Common layout-related reads and methods shown in the first image include:

- `clientWidth`, `clientHeight`, `clientLeft` and `clientTop`
- `offsetWidth`, `offsetHeight`, `offsetLeft`, `offsetTop` and `offsetParent`
- `scrollWidth`, `scrollHeight`, `scrollLeft` and `scrollTop`
- `getBoundingClientRect()` and `getClientRects()`
- `getComputedStyle()` when requesting layout-dependent values
- `innerText` and `outerText`
- `focus()`, `scrollIntoView()`, `scrollTo()` and `scrollBy()`
- Mouse coordinates such as `offsetX`, `offsetY`, `layerX` and `layerY`

These APIs do not mean that every call always performs a full layout. They can force synchronous layout when current geometry is needed and pending writes have made it stale. Exact behavior is browser- and situation-dependent.

## Layout thrashing

Layout thrashing happens when code repeatedly alternates between a DOM write and a geometry read, giving the browser no chance to batch its work.

### Bad: write and read in every iteration

```javascript
const items = [...document.querySelectorAll(".item")];

items.forEach((item) => {
  item.style.width = "50%";          // Write
  console.log(item.offsetWidth);     // Forced read
});
```

### Better: batch all reads, then all writes

```javascript
const items = [...document.querySelectorAll(".item")];

// Read phase
const widths = items.map((item) => {
  return item.getBoundingClientRect().width;
});

// Write phase
requestAnimationFrame(() => {
  items.forEach((item, index) => {
    item.style.transform = `translateX(${widths[index] / 10}px)`;
  });
});
```

Memory rule:

> Read together, write together, and animate transform or opacity when appropriate.

## How to inspect these problems

Record the interaction in the Chrome DevTools **Performance** panel and inspect:

- Long JavaScript tasks
- Recalculate Style events
- Layout events
- Paint events
- Layer/compositing work
- Layout Shift records and the elements that moved

Always measure before optimizing. A property may be cheap in one page and costly in another because layout size, element count and layer structure differ.

## Quick interview answer

> The browser parses HTML into the DOM and CSS into the CSSOM. It calculates styles, lays out element geometry, paints drawing commands and composites layers onto the screen. Geometry changes can trigger reflow, visual changes can trigger repaint, and transform or opacity can often be composited. We reduce cost by reserving space, batching DOM reads and writes, and avoiding repeated forced layouts.

## References

- [Chromium RenderingNG architecture](https://developer.chrome.com/docs/chromium/renderingng-architecture)
- [Chromium LayoutNG](https://developer.chrome.com/docs/chromium/layoutng)
- [Render-tree construction, layout and paint](https://web.dev/articles/critical-rendering-path/render-tree-construction)
- [Optimize Cumulative Layout Shift](https://web.dev/articles/optimize-cls)
- [HTML Standard: the picture element and image source selection](https://html.spec.whatwg.org/multipage/embedded-content.html#the-picture-element)
- [The picture element](https://web.dev/learn/design/picture-element)
- [Choose the right image format](https://web.dev/articles/choose-the-right-image-format)
- [HTML Standard: parsing and load events](https://html.spec.whatwg.org/multipage/parsing.html)
