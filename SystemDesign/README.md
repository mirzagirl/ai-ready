# Async and Defer Practice

## Learning notes and other examples

- [All frontend and system-design notes](notes/README.md)
- [IndexedDB explanation and complete code](notes/frontend-performance/10-indexeddb.md)
- [IndexedDB notes app, without workers](indexeddb-practice/index.html)

Serve the IndexedDB example with `python3 -m http.server 3003 --directory indexeddb-practice` and open [http://localhost:3003](http://localhost:3003).

This small project demonstrates how normal, `async`, and `defer` scripts behave when two external scripts finish downloading at different times.

## Run

```bash
npm start
```

Then open [http://localhost:3000](http://localhost:3000).

No package installation is required because the server only uses built-in Node.js modules.

## Compare the modes

- Normal: [http://localhost:3000/?mode=normal](http://localhost:3000/?mode=normal)
- Async: [http://localhost:3000/?mode=async](http://localhost:3000/?mode=async)
- Defer: [http://localhost:3000/?mode=defer](http://localhost:3000/?mode=defer)

Script A waits 2 seconds and Script B waits 0.5 seconds. The execution list on the page shows whether script order is preserved and whether HTML parsing reached the bottom before each script ran.

## Expected behavior

| Mode | Expected script order | HTML parsing |
| --- | --- | --- |
| Normal | A, then B | Blocked by each script |
| Async | B, then A | Continues while scripts download |
| Defer | A, then B | Finishes before scripts execute |
