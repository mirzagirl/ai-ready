# Resource Hints

Resource hints tell the browser to prepare connections, resources or future pages before they are discovered normally.

| Hint | Definition | Used for |
| --- | --- | --- |
| `dns-prefetch` | Resolve a hostname early | Possible third-party origin |
| `preconnect` | Resolve DNS and open TCP/TLS early | Important third-party origin |
| `preload` | Fetch a current-page resource early | Hero image, font or critical CSS |
| `prefetch` | Fetch/cache a likely future resource | Probable next page |
| `modulepreload` | Fetch a module into the module map | Important JavaScript module |
| `prerender` | Load and render a likely next page | Very likely navigation |

## Examples

```html
<link rel="dns-prefetch" href="//cdn.example.com" />
<link rel="preconnect" href="https://cdn.example.com" crossorigin />

<link rel="preload" href="/hero.webp" as="image" fetchpriority="high" />
<link rel="prefetch" href="/likely-next-page" />
<link rel="modulepreload" href="/modules/app.js" />
```

Modern prerendering uses Speculation Rules:

```html
<script type="speculationrules">
{
  "prerender": [
    { "source": "list", "urls": ["/likely-next-page"] }
  ]
}
</script>
```

## Choosing a hint

```text
Only know the hostname?           → dns-prefetch
Need an important origin soon?    → preconnect
Need a resource on this page?     → preload/modulepreload
Probably need it on the next page? → prefetch
Almost certain about next page?   → prerender
```

Important rules:

- Always set the correct `as` value on `preload`.
- Use `crossorigin` when the later request requires the same CORS mode, such as cross-origin fonts.
- Do not preload too many resources; they compete with critical work.
- Prefetch and prerender are speculative and may be ignored.
- Use Speculation Rules for modern prerendering, not the older `rel="prerender"` pattern.
