# Learning Notes

Short revision notes for the frontend and system-design topics covered in this project.

## Frontend performance

1. [Async and defer](frontend-performance/01-async-defer.md)
2. [Image loading and fetch priority](frontend-performance/02-image-loading-priority.md)
3. [IntersectionObserver](frontend-performance/03-intersection-observer.md)
4. [Content visibility](frontend-performance/04-content-visibility.md)
5. [Critical CSS](frontend-performance/05-critical-css.md)
6. [Resource hints](frontend-performance/06-resource-hints.md)
7. [Service workers and offline form submission](frontend-performance/07-service-workers-offline-forms.md)
8. [Service-worker storage and cache types](frontend-performance/08-service-worker-storage.md)
9. [Browser rendering, reflow, repaint and layout shifts](frontend-performance/09-browser-rendering-pipeline.md)
10. [IndexedDB: browser database and notes practice](frontend-performance/10-indexeddb.md)

## System-design basics

1. [System-design definition](system-design-basics/01-system-design.md)
2. [Frontend communication protocols](system-design-basics/02-communication-protocols.md)
3. [Availability](system-design-basics/03-availability.md)
4. [Netflix streaming, offline downloads and HTTP protocols](system-design-basics/04-netflix-streaming-download-http-protocols.md)

## Practice applications

- Async/defer: run `npm start` from the project root and open `http://localhost:3000`.
- Lazy loading: run `npm start` from `lazy-loading-practice/` and open `http://localhost:3001`.
- Resource hints: run `npm start` from `resource-hints-practice/` and open `http://127.0.0.1:3002`.
- IndexedDB: run `python3 -m http.server 3003 --directory indexeddb-practice` from the project root and open `http://localhost:3003`. No workers are used.
