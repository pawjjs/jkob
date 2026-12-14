// Minimalny serwer statyczny do playgroundu fizyki (bez zaleznosci).
// Serwuje folder physics/ i odswieza strone, gdy zmieni sie jakis plik .js/.html.
// Uruchomienie (z folderu frontend/src/physics):  node playground/serve.mjs
// Potem: http://localhost:5180/playground/
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = Number(process.env.PORT) || 5180;
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json" };

const clients = new Set();
let debounce = null;
fs.watch(ROOT, { recursive: true }, (_evt, file) => {
    if (!file || !/\.(js|html|css)$/.test(file)) return;
    clearTimeout(debounce);
    debounce = setTimeout(() => {
        for (const res of clients) res.write(`data: ${file}\n\n`);
    }, 80);
});

http.createServer((req, res) => {
    const url = decodeURIComponent(req.url.split("?")[0]);
    if (url === "/__reload") {
        res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-store", Connection: "keep-alive" });
        res.write(": ok\n\n");
        clients.add(res);
        req.on("close", () => clients.delete(res));
        return;
    }
    if (url === "/") { res.writeHead(302, { Location: "/playground/" }); res.end(); return; }
    let file = path.join(ROOT, url);
    if (!file.startsWith(ROOT)) { res.writeHead(403); res.end(); return; }
    if (url.endsWith("/")) file = path.join(file, "index.html");
    fs.readFile(file, (err, data) => {
        if (err) { res.writeHead(404); res.end("404"); return; }
        res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream", "Cache-Control": "no-store" });
        res.end(data);
    });
}).listen(PORT, "127.0.0.1", () => console.log(`Physics playground: http://localhost:${PORT}/playground/`));
