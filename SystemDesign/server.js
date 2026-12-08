const http = require("node:http");
const { URL } = require("node:url");

const PORT = 3000;

const server = http.createServer((request, response) => {
  const url = new URL(request.url, `http://localhost:${PORT}`);

  // Simulate an external JavaScript file that takes time to download.
  if (url.pathname === "/delayed.js") {
    const name = url.searchParams.get("name") || "Unknown";
    const requestedDelay = Number(url.searchParams.get("delay") || 0);
    const delay = Number.isFinite(requestedDelay)
      ? Math.min(Math.max(requestedDelay, 0), 5000)
      : 0;

    response.writeHead(200, {
      "Content-Type": "application/javascript",
      "Cache-Control": "no-store",
    });

    setTimeout(() => {
      const message = JSON.stringify(`${name} executed after ${delay}ms`);

      response.end(`
        window.record(
          ${message} +
          " | bottom element exists: " +
          Boolean(document.querySelector("#after-scripts"))
        );
      `);
    }, delay);

    return;
  }

  const requestedMode = url.searchParams.get("mode") || "normal";
  const mode = ["normal", "async", "defer"].includes(requestedMode)
    ? requestedMode
    : "normal";
  const attribute = mode === "normal" ? "" : mode;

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
        <title>Async and Defer Practice</title>
        <style>
          :root {
            color-scheme: light;
            font-family: Inter, system-ui, sans-serif;
            background: #fffaf4;
            color: #292526;
          }

          body {
            max-width: 820px;
            margin: 0 auto;
            padding: 40px 22px;
            line-height: 1.6;
          }

          h1 {
            margin-bottom: 8px;
          }

          nav {
            display: flex;
            gap: 10px;
            margin: 22px 0 34px;
          }

          nav a {
            border: 2px solid #ef7f8d;
            border-radius: 999px;
            color: #292526;
            padding: 7px 16px;
            text-decoration: none;
            font-weight: 700;
          }

          nav a:hover {
            background: #ffe2e7;
          }

          .card {
            background: white;
            border: 2px solid #d9c4e8;
            border-radius: 18px;
            padding: 20px 24px;
            box-shadow: 0 8px 24px rgb(81 57 67 / 8%);
          }

          li {
            margin: 8px 0;
          }

          #after-scripts {
            margin-top: 20px;
            padding: 12px 16px;
            background: #e2f2db;
            border-radius: 10px;
          }
        </style>
      </head>

      <body>
        <h1>Current mode: ${mode.toUpperCase()}</h1>
        <p>Switch modes and compare the execution order.</p>

        <nav>
          <a href="/?mode=normal">Normal</a>
          <a href="/?mode=async">Async</a>
          <a href="/?mode=defer">Defer</a>
        </nav>

        <section class="card">
          <h2>Execution order</h2>
          <ol id="output"></ol>

          <script>
            window.record = function (message) {
              console.log(message);

              const item = document.createElement("li");
              item.textContent = message;
              document.querySelector("#output").appendChild(item);
            };

            record("1. HTML parser reached the script area");
          </script>

          <!-- Script A downloads more slowly than Script B. -->
          <script ${attribute} src="/delayed.js?name=Script-A&delay=2000"></script>
          <script ${attribute} src="/delayed.js?name=Script-B&delay=500"></script>

          <div id="after-scripts">
            This element comes after the external scripts.
          </div>

          <script>
            record("2. HTML parser reached the bottom");

            document.addEventListener("DOMContentLoaded", function () {
              record("3. DOMContentLoaded fired");
            });

            window.addEventListener("load", function () {
              record("4. Window load fired");
            });
          </script>
        </section>
      </body>
    </html>
  `);
});

server.listen(PORT, () => {
  console.log(`Async/defer practice is running at http://localhost:${PORT}`);
});
