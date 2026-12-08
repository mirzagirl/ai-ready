const http = require("node:http");
const { URL } = require("node:url");

const MAIN_PORT = 3002;
const RESOURCE_PORT = 3003;
const requestLog = [];

function recordEvent(origin, type, detail) {
  requestLog.push({
    time: new Date().toLocaleTimeString(),
    origin,
    type,
    detail,
  });

  if (requestLog.length > 100) requestLog.shift();
  console.log(`[${origin}] ${type}: ${detail}`);
}

function recordRequest(origin, request, url) {
  if (url.pathname.startsWith("/api/logs")) return;

  const purpose =
    request.headers["sec-purpose"] ||
    request.headers.purpose ||
    "normal";

  recordEvent(
    origin,
    "HTTP request",
    `${request.method} ${url.pathname} (purpose: ${purpose})`
  );
}

function send(response, status, contentType, body, cacheControl = "no-store") {
  response.writeHead(status, {
    "Content-Type": contentType,
    "Cache-Control": cacheControl,
  });
  response.end(body);
}

function svgCard(title, subtitle, color) {
  return `
    <svg xmlns="http://www.w3.org/2000/svg" width="1000" height="500" viewBox="0 0 1000 500">
      <rect width="1000" height="500" rx="34" fill="${color}" />
      <circle cx="130" cy="120" r="60" fill="#fffaf2" opacity="0.78" />
      <path d="M0 405 L220 230 L420 370 L610 195 L1000 430 L1000 500 L0 500 Z" fill="#fffaf2" opacity="0.7" />
      <text x="500" y="225" text-anchor="middle" font-family="Arial, sans-serif" font-size="64" font-weight="700" fill="#29242b">${title}</text>
      <text x="500" y="300" text-anchor="middle" font-family="Arial, sans-serif" font-size="31" fill="#29242b">${subtitle}</text>
    </svg>
  `;
}

function mainPage() {
  return `
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Resource Hints Practice</title>

        <!-- Resolve the resource-origin hostname early. -->
        <link rel="dns-prefetch" href="//localhost" />

        <!-- Resolve DNS and open the TCP connection to the resource origin. -->
        <link rel="preconnect" href="http://localhost:${RESOURCE_PORT}" />

        <!-- Fetch a resource needed by the current page early. -->
        <link
          rel="preload"
          href="/assets/hero.svg"
          as="image"
          fetchpriority="high"
        />

        <!-- Fetch JavaScript modules early and place them in the module map. -->
        <link rel="modulepreload" href="/modules/app.js" />
        <link rel="modulepreload" href="/modules/math.js" />

        <!-- Fetch and cache a document likely to be used in a future navigation. -->
        <link rel="prefetch" href="/prefetched-page" />

        <!-- Modern prerendering uses the Speculation Rules API. -->
        <script type="speculationrules">
          {
            "prerender": [
              {
                "source": "list",
                "urls": ["/prerender-page"]
              }
            ]
          }
        </script>

        <style>
          :root {
            font-family: Inter, system-ui, sans-serif;
            color: #2b262c;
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
            width: min(1120px, calc(100% - 40px));
            margin: 0 auto;
          }

          header {
            padding: 44px 0 24px;
          }

          h1 {
            margin: 0 0 10px;
            font-size: clamp(2.3rem, 6vw, 4.8rem);
          }

          .intro {
            max-width: 820px;
            font-size: 1.08rem;
            line-height: 1.7;
          }

          .hero-image {
            display: block;
            width: 100%;
            height: auto;
            border-radius: 22px;
            margin: 20px 0 32px;
          }

          .grid {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 18px;
          }

          .card,
          .panel {
            padding: 20px;
            border: 2px solid #e1d4e8;
            border-radius: 18px;
            background: white;
            box-shadow: 0 8px 24px rgb(71 50 62 / 7%);
          }

          .card h2,
          .panel h2 {
            margin-top: 0;
          }

          code {
            background: #f5edf7;
            border-radius: 5px;
            padding: 2px 5px;
          }

          pre {
            overflow-x: auto;
            padding: 13px;
            border-radius: 10px;
            background: #29242b;
            color: #fffaf3;
            font-size: 0.82rem;
          }

          .practice {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 18px;
            margin: 28px 0 180px;
          }

          button,
          .button-link {
            display: inline-block;
            margin: 5px 6px 5px 0;
            border: 0;
            border-radius: 999px;
            padding: 10px 16px;
            background: #2b262c;
            color: white;
            font: inherit;
            font-weight: 700;
            text-decoration: none;
            cursor: pointer;
          }

          #remote-image {
            display: block;
            width: 100%;
            height: auto;
            margin-top: 15px;
            border-radius: 12px;
          }

          .logs {
            position: fixed;
            right: 14px;
            bottom: 14px;
            width: min(520px, calc(100% - 28px));
            max-height: 35vh;
            overflow: auto;
            padding: 14px 16px;
            border: 2px solid #87b894;
            border-radius: 16px;
            background: rgb(246 255 244 / 96%);
            box-shadow: 0 12px 32px rgb(32 57 38 / 20%);
          }

          .logs h2 {
            margin: 0 0 7px;
            font-size: 1rem;
          }

          #request-log {
            margin: 0;
            padding-left: 20px;
            font: 0.75rem/1.45 ui-monospace, SFMono-Regular, monospace;
          }

          @media (max-width: 760px) {
            .grid,
            .practice {
              grid-template-columns: 1fr;
            }
          }
        </style>
      </head>

      <body>
        <header>
          <h1>Resource Hints</h1>
          <p class="intro">
            Resource hints let a browser prepare DNS, connections, resources, modules or
            future pages before normal discovery. This server adds no artificial response
            delay: the request log shows real browser decisions.
          </p>
        </header>

        <main>
          <img
            class="hero-image"
            src="/assets/hero.svg"
            alt="Preloaded resource illustration"
            width="1000"
            height="500"
            fetchpriority="high"
          />

          <section class="grid">
            <article class="card">
              <h2>DNS Prefetch</h2>
              <p>Resolves a hostname early. It does not open a connection or download a resource.</p>
              <pre>&lt;link rel="dns-prefetch" href="//cdn.example.com"&gt;</pre>
            </article>

            <article class="card">
              <h2>Preconnect</h2>
              <p>Performs DNS resolution and starts the TCP connection, plus TLS for HTTPS.</p>
              <pre>&lt;link rel="preconnect" href="https://cdn.example.com"&gt;</pre>
            </article>

            <article class="card">
              <h2>Preload</h2>
              <p>Fetches an important resource needed during the current navigation.</p>
              <pre>&lt;link rel="preload" href="hero.webp" as="image"&gt;</pre>
            </article>

            <article class="card">
              <h2>Prefetch</h2>
              <p>Fetches and caches a low-priority resource or document likely needed later.</p>
              <pre>&lt;link rel="prefetch" href="/next-page"&gt;</pre>
            </article>

            <article class="card">
              <h2>Module Preload</h2>
              <p>Fetches a JavaScript module using module semantics and stores it in the module map.</p>
              <pre>&lt;link rel="modulepreload" href="/modules/app.js"&gt;</pre>
              <p id="module-result">Waiting for the module...</p>
            </article>

            <article class="card">
              <h2>Prerender</h2>
              <p>Loads and renders a likely next page in a hidden state for fast activation.</p>
              <pre>&lt;script type="speculationrules"&gt;
{"prerender":[{"urls":["/next"]}]}
&lt;/script&gt;</pre>
            </article>
          </section>

          <section class="practice">
            <article class="panel">
              <h2>Test DNS prefetch and preconnect</h2>
              <p>
                The resource server uses <code>localhost:${RESOURCE_PORT}</code>. Click only
                after the page has loaded; its connection may already be prepared.
              </p>
              <button type="button" id="load-remote">Request resource-origin image</button>
              <div id="remote-target"></div>
            </article>

            <article class="panel">
              <h2>Test future navigation hints</h2>
              <p>The browser may prefetch or prerender these pages before you click.</p>
              <a class="button-link" href="/prefetched-page">Open prefetched page</a>
              <a class="button-link" href="/prerender-page">Open prerender target</a>
              <button type="button" id="reset">Clear logs and reload</button>
            </article>
          </section>
        </main>

        <aside class="logs" aria-live="polite">
          <h2>Server connection/request log</h2>
          <ol id="request-log"></ol>
        </aside>

        <script type="module" src="/modules/app.js"></script>

        <script>
          const logList = document.querySelector("#request-log");

          async function refreshLogs() {
            const response = await fetch("/api/logs", { cache: "no-store" });
            const logs = await response.json();

            logList.replaceChildren(
              ...logs.map((entry) => {
                const item = document.createElement("li");
                item.textContent =
                  entry.time + " — " + entry.origin + " — " +
                  entry.type + " — " + entry.detail;
                return item;
              })
            );

            logList.parentElement.scrollTop = logList.parentElement.scrollHeight;
          }

          document.querySelector("#load-remote").addEventListener("click", () => {
            if (document.querySelector("#remote-image")) return;

            const image = document.createElement("img");
            image.id = "remote-image";
            image.src = "http://localhost:${RESOURCE_PORT}/remote-image.svg";
            image.alt = "Resource loaded from the preconnected origin";
            image.width = 1000;
            image.height = 500;
            document.querySelector("#remote-target").appendChild(image);
          });

          document.querySelector("#reset").addEventListener("click", async () => {
            await fetch("/api/logs", { method: "DELETE" });
            location.reload();
          });

          refreshLogs();
          setInterval(refreshLogs, 800);
        </script>
      </body>
    </html>
  `;
}

function navigationPage(title, description) {
  return `
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>${title}</title>
        <style>
          body {
            max-width: 760px;
            margin: 80px auto;
            padding: 24px;
            font-family: system-ui, sans-serif;
            background: #fffaf3;
            color: #2b262c;
          }
          a { color: #8f3c59; }
        </style>
      </head>
      <body>
        <h1>${title}</h1>
        <p>${description}</p>
        <p id="state"></p>
        <a href="/">Return to resource hints</a>
        <script>
          const state = document.querySelector("#state");

          function updateState() {
            state.textContent = document.prerendering
              ? "This page is currently prerendering in a hidden state."
              : "This page is active and visible.";
          }

          updateState();
          document.addEventListener("prerenderingchange", updateState);
        </script>
      </body>
    </html>
  `;
}

const mainServer = http.createServer((request, response) => {
  const url = new URL(request.url, `http://127.0.0.1:${MAIN_PORT}`);

  if (url.pathname === "/api/logs") {
    if (request.method === "DELETE") requestLog.length = 0;
    send(response, 200, "application/json", JSON.stringify(requestLog));
    return;
  }

  recordRequest("main-origin", request, url);

  if (url.pathname === "/assets/hero.svg") {
    send(
      response,
      200,
      "image/svg+xml",
      svgCard("PRELOAD", "Needed by the current page", "#f2a8b5"),
      "public, max-age=300"
    );
    return;
  }

  if (url.pathname === "/modules/math.js") {
    send(
      response,
      200,
      "application/javascript",
      "export const add = (a, b) => a + b;",
      "public, max-age=300"
    );
    return;
  }

  if (url.pathname === "/modules/app.js") {
    send(
      response,
      200,
      "application/javascript",
      `
        import { add } from "./math.js";
        document.querySelector("#module-result").textContent =
          "Module executed: 20 + 22 = " + add(20, 22);
      `,
      "public, max-age=300"
    );
    return;
  }

  if (url.pathname === "/prefetched-page") {
    send(
      response,
      200,
      "text/html",
      navigationPage(
        "Prefetch target",
        "The browser may have downloaded and cached this document before you clicked."
      ),
      "private, max-age=300"
    );
    return;
  }

  if (url.pathname === "/prerender-page") {
    send(
      response,
      200,
      "text/html",
      navigationPage(
        "Prerender target",
        "A supporting browser may have loaded and rendered this complete page before navigation."
      ),
      "private, max-age=300"
    );
    return;
  }

  if (url.pathname === "/favicon.ico") {
    response.writeHead(204);
    response.end();
    return;
  }

  send(response, 200, "text/html", mainPage());
});

const resourceServer = http.createServer((request, response) => {
  const url = new URL(request.url, `http://localhost:${RESOURCE_PORT}`);
  recordRequest("resource-origin", request, url);

  if (url.pathname === "/remote-image.svg") {
    send(
      response,
      200,
      "image/svg+xml",
      svgCard("PRECONNECTED", "Fetched from localhost:3003", "#b9dcb9"),
      "public, max-age=300"
    );
    return;
  }

  send(response, 404, "text/plain", "Not found");
});

resourceServer.on("connection", () => {
  recordEvent(
    "resource-origin",
    "TCP connection",
    "Connection opened before or with the first resource request"
  );
});

mainServer.listen(MAIN_PORT, "127.0.0.1", () => {
  console.log(`Resource hints demo: http://127.0.0.1:${MAIN_PORT}`);
});

resourceServer.listen(RESOURCE_PORT, "localhost", () => {
  console.log(`Resource origin: http://localhost:${RESOURCE_PORT}`);
});
