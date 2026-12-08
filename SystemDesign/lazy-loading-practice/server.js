const http = require("node:http");
const { URL } = require("node:url");

const PORT = 3001;

function escapeXml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

const server = http.createServer((request, response) => {
  const url = new URL(request.url, `http://localhost:${PORT}`);

  // Serve an SVG after a short delay so loading behavior is easy to observe.
  if (url.pathname === "/image.svg") {
    const name = url.searchParams.get("name") || "Demo image";
    const requestedDelay = Number(url.searchParams.get("delay") || 1000);
    const requestedColor = url.searchParams.get("color") || "#f3a6b4";

    const delay = Number.isFinite(requestedDelay)
      ? Math.min(Math.max(requestedDelay, 0), 5000)
      : 1000;
    const color = /^#[0-9a-f]{6}$/i.test(requestedColor)
      ? requestedColor
      : "#f3a6b4";
    const safeName = escapeXml(name);

    console.log(`Image requested: ${name}`);

    response.writeHead(200, {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "no-store",
    });

    setTimeout(() => {
      response.end(`
        <svg xmlns="http://www.w3.org/2000/svg" width="900" height="500" viewBox="0 0 900 500">
          <rect width="900" height="500" rx="32" fill="${color}" />
          <circle cx="120" cy="110" r="52" fill="#fff7e9" opacity="0.8" />
          <path d="M0 390 L220 220 L390 350 L550 190 L900 430 L900 500 L0 500 Z" fill="#fff7e9" opacity="0.72" />
          <text x="450" y="225" text-anchor="middle" font-family="Arial, sans-serif" font-size="58" font-weight="700" fill="#2f2830">${safeName}</text>
          <text x="450" y="295" text-anchor="middle" font-family="Arial, sans-serif" font-size="30" fill="#2f2830">Server delay: ${delay}ms</text>
        </svg>
      `);
    }, delay);

    return;
  }

  response.writeHead(200, {
    "Content-Type": "text/html",
    "Cache-Control": "no-store",
  });

  response.end(`
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Lazy Loading and Fetch Priority Practice</title>
        <style>
          :root {
            font-family: Inter, system-ui, sans-serif;
            color: #29252a;
            background: #fffaf3;
          }

          * {
            box-sizing: border-box;
          }

          body {
            margin: 0;
          }

          header,
          main {
            width: min(1100px, calc(100% - 40px));
            margin: 0 auto;
          }

          header {
            padding: 48px 0 28px;
          }

          h1 {
            margin: 0 0 10px;
            font-size: clamp(2rem, 5vw, 4rem);
          }

          .summary {
            max-width: 760px;
            font-size: 1.1rem;
          }

          .controls {
            display: flex;
            gap: 10px;
            margin-top: 22px;
          }

          button {
            border: 0;
            border-radius: 999px;
            padding: 10px 18px;
            background: #29252a;
            color: white;
            font: inherit;
            font-weight: 700;
            cursor: pointer;
          }

          .grid {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 22px;
          }

          .card {
            padding: 18px;
            background: white;
            border: 2px solid #e5d9eb;
            border-radius: 20px;
            box-shadow: 0 10px 28px rgb(73 55 65 / 8%);
          }

          .card h2 {
            margin: 0 0 8px;
          }

          code {
            padding: 2px 5px;
            border-radius: 5px;
            background: #f4edf7;
          }

          img {
            display: block;
            width: 100%;
            height: auto;
            margin-top: 16px;
            border-radius: 13px;
            background: #eee7e2;
          }

          .spacer {
            min-height: 120vh;
            display: grid;
            place-items: center;
            text-align: center;
          }

          .spacer div {
            max-width: 600px;
            padding: 28px;
            border: 2px dashed #efa6b0;
            border-radius: 20px;
          }

          .lazy-section {
            padding-bottom: 220px;
          }

          .event-panel {
            position: fixed;
            right: 16px;
            bottom: 16px;
            width: min(420px, calc(100% - 32px));
            max-height: 34vh;
            overflow: auto;
            padding: 14px 18px;
            border: 2px solid #96bea0;
            border-radius: 16px;
            background: rgb(247 255 244 / 95%);
            box-shadow: 0 12px 35px rgb(32 55 35 / 18%);
            backdrop-filter: blur(8px);
          }

          .event-panel h2 {
            margin: 0 0 8px;
            font-size: 1rem;
          }

          #events {
            margin: 0;
            padding-left: 22px;
            font: 0.82rem/1.45 ui-monospace, SFMono-Regular, monospace;
          }

          @media (max-width: 760px) {
            .grid {
              grid-template-columns: 1fr;
            }

            .event-panel {
              max-height: 28vh;
            }
          }
        </style>
      </head>

      <body>
        <header>
          <h1>Lazy Loading Practice</h1>
          <p class="summary">
            <code>loading</code> controls when an image starts loading.
            <code>fetchpriority</code> tells the browser how important the request is.
          </p>
          <div class="controls">
            <button type="button" onclick="location.reload()">Reload experiment</button>
          </div>
        </header>

        <main>
          <section>
            <h2>Images available immediately</h2>
            <div class="grid">
              <article class="card">
                <h2>Eager + High priority</h2>
                <code>loading="eager" fetchpriority="high"</code>
                <p>Useful for an important hero image visible at the top of the page.</p>
                <img
                  src="/image.svg?name=Eager%20High&delay=1000&color=%23f3a6b4"
                  alt="Eager high-priority demonstration"
                  loading="eager"
                  fetchpriority="high"
                  width="900"
                  height="500"
                  data-label="Eager High"
                />
              </article>

              <article class="card">
                <h2>Eager + Low priority</h2>
                <code>loading="eager" fetchpriority="low"</code>
                <p>Starts immediately, but tells the browser it is less important.</p>
                <img
                  src="/image.svg?name=Eager%20Low&delay=1000&color=%23d7c1ea"
                  alt="Eager low-priority demonstration"
                  loading="eager"
                  fetchpriority="low"
                  width="900"
                  height="500"
                  data-label="Eager Low"
                />
              </article>
            </div>
          </section>

          <section class="spacer">
            <div>
              <h2>Now scroll down</h2>
              <p>
                The lazy images are below the initial viewport. The browser normally waits
                until you move closer before requesting them.
              </p>
            </div>
          </section>

          <section class="lazy-section">
            <h2>Images loaded near the viewport</h2>
            <div class="grid">
              <article class="card">
                <h2>Lazy + High priority</h2>
                <code>loading="lazy" fetchpriority="high"</code>
                <p>Waits until nearby, then hints that the request is important.</p>
                <img
                  src="/image.svg?name=Lazy%20High&delay=1000&color=%23f5d388"
                  alt="Lazy high-priority demonstration"
                  loading="lazy"
                  fetchpriority="high"
                  width="900"
                  height="500"
                  data-label="Lazy High"
                />
              </article>

              <article class="card">
                <h2>Lazy + Low priority</h2>
                <code>loading="lazy" fetchpriority="low"</code>
                <p>Best for noncritical images far below the visible page.</p>
                <img
                  src="/image.svg?name=Lazy%20Low&delay=1000&color=%23b9ddb8"
                  alt="Lazy low-priority demonstration"
                  loading="lazy"
                  fetchpriority="low"
                  width="900"
                  height="500"
                  data-label="Lazy Low"
                />
              </article>
            </div>
          </section>
        </main>

        <aside class="event-panel" aria-live="polite">
          <h2>Browser events</h2>
          <ol id="events"></ol>
        </aside>

        <script>
          const startTime = performance.now();
          const eventList = document.querySelector("#events");

          function logEvent(message) {
            const elapsed = Math.round(performance.now() - startTime);
            const item = document.createElement("li");
            item.textContent = elapsed + "ms — " + message;
            eventList.appendChild(item);
            eventList.parentElement.scrollTop = eventList.parentElement.scrollHeight;
            console.log(item.textContent);
          }

          document.querySelectorAll("img").forEach((image) => {
            image.addEventListener("load", () => {
              logEvent(
                image.dataset.label +
                " loaded (loading=" + image.loading +
                ", priority=" + image.fetchPriority + ")"
              );
            });

            if (image.complete) {
              logEvent(image.dataset.label + " was already loaded");
            }
          });

          const viewportObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                logEvent(entry.target.dataset.label + " entered the viewport");
                viewportObserver.unobserve(entry.target);
              }
            });
          });

          document.querySelectorAll('img[loading="lazy"]').forEach((image) => {
            viewportObserver.observe(image);
          });

          document.addEventListener("DOMContentLoaded", () => {
            logEvent("DOMContentLoaded fired");
          });

          window.addEventListener("load", () => {
            logEvent("Window load fired");
          });
        </script>
      </body>
    </html>
  `);
});

server.listen(PORT, () => {
  console.log(`Lazy-loading practice is running at http://localhost:${PORT}`);
});
