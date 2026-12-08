# Critical CSS

Critical CSS is the minimum CSS required to display the content visible when a page first opens.

It usually styles the header, navigation, hero section, main heading and other above-the-fold content.

## Implementation

Inline the small critical styles in `<head>`:

```html
<style>
  body {
    margin: 0;
    font-family: Arial, sans-serif;
  }

  .hero {
    min-height: 500px;
    display: grid;
    place-items: center;
  }
</style>
```

Load the remaining CSS without blocking the first render:

```html
<link
  rel="preload"
  href="/styles/non-critical.css"
  as="style"
  onload="this.onload=null; this.rel='stylesheet'"
/>

<noscript>
  <link rel="stylesheet" href="/styles/non-critical.css" />
</noscript>
```

## Rendering flow

```text
HTML arrives
    ↓
Inline critical CSS renders the first screen
    ↓
Remaining CSS downloads
    ↓
The rest of the page receives its styles
```

## Important rules

- Keep critical CSS small.
- Include only styles required for the first visible screen.
- Do not inline an entire CSS framework.
- Put footer, modal and below-the-fold styles in the remaining stylesheet.
- Missing critical rules can cause flashing or layout movement.
- Inline CSS cannot be cached separately, so avoid making it large.

Memory rule:

> Critical CSS styles what users see first. Noncritical CSS styles what users see later.
