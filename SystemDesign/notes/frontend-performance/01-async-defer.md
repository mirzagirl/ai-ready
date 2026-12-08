# Async and Defer

Both attributes let an external script download while HTML parsing continues.

| Script | Execution behavior | Preserves order? | Good for |
| --- | --- | --- | --- |
| Normal | Stops HTML parsing, downloads and executes | Yes | Rare blocking requirement |
| `async` | Executes as soon as its download finishes | No | Independent analytics or ads |
| `defer` | Executes after HTML parsing, before `DOMContentLoaded` | Yes | Application and DOM code |

```html
<!-- Independent script -->
<script async src="analytics.js"></script>

<!-- Dependent application scripts -->
<script defer src="library.js"></script>
<script defer src="app.js"></script>
```

Memory rule:

> `async` = execute as soon as available. `defer` = execute after the document is parsed.

JavaScript modules are deferred by default:

```html
<script type="module" src="app.js"></script>
```
