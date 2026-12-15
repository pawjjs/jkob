// Playground do testowania "feelu" fizyki. Uzywa prawdziwych PhysicsBody i PhysicsWorld z ../
// Tymczasowe narzedzie - nie do commita.
import { PhysicsBody } from "../physics-body.js";
import { PhysicsWorld } from "../physics-world.js";
import { Vector } from "../physics-math.js";
import { MAPS, W, H } from "./maps.js";

const STORE_KEY = "physPlayground.v1";
const MAP_KEY = "physPlayground.map.v1";
const $ = (id) => document.getElementById(id);

// ---------- ustawienia (zapamietywane w localStorage, zeby przetrwaly live-reload) ----------
const codeDefaults = (() => {
    const b = new PhysicsBody(0, 0, 0, 16, 20);
    return { moveSpeed: b.moveSpeed, jumpSpeed: b.jumpSpeed, gravity: b.gravity, maxClimb: b.maxClimb, w: 16, h: 20 };
})();
const settings = Object.assign(
    { map: Object.keys(MAPS)[0], brush: 6, strength: 400, hz: "60", timeScale: 1, zoom: 1, showTrail: true, showPixels: false, showVel: true },
    codeDefaults,
    JSON.parse(localStorage.getItem(STORE_KEY) || "{}"),
);
const save = () => localStorage.setItem(STORE_KEY, JSON.stringify(settings));

// ---------- mapa ----------
let mapInfo;
let mapData;

function packMap(data) {
    const bytes = new Uint8Array(Math.ceil(data.length / 8));
    for (let i = 0; i < data.length; i++) if (data[i]) bytes[i >> 3] |= 1 << (i & 7);
    let s = "";
    for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    return btoa(s);
}
function unpackMap(str) {
    const s = atob(str);
    const out = new Uint8Array(W * H);
    for (let i = 0; i < out.length; i++) out[i] = (s.charCodeAt(i >> 3) >> (i & 7)) & 1;
    return out;
}

function loadMap(name, useSaved) {
    mapInfo = (MAPS[name] || MAPS[Object.keys(MAPS)[0]])();
    const saved = useSaved && JSON.parse(localStorage.getItem(MAP_KEY) || "null");
    mapData = saved && saved.name === name ? unpackMap(saved.data) : mapInfo.data;
    if (!useSaved) localStorage.removeItem(MAP_KEY);
    world = new PhysicsWorld(W, H, mapData);
    redrawTerrain();
    spawn();
}
let saveMapTimer = null;
function saveMapSoon() {
    clearTimeout(saveMapTimer);
    saveMapTimer = setTimeout(() => localStorage.setItem(MAP_KEY, JSON.stringify({ name: settings.map, data: packMap(mapData) })), 300);
}

// ---------- swiat i cialo ----------
let world;
let body;

function spawn(x = mapInfo.spawn.x, y = mapInfo.spawn.y) {
    if (body) world.remove(body.id);
    body = new PhysicsBody(1, x, y, settings.w, settings.h);
    applySettingsToBody();
    world.add(body);
    trail.length = 0;
    history.length = 0;
    clearError();
}

function applySettingsToBody() {
    body.moveSpeed = settings.moveSpeed;
    body.jumpSpeed = settings.jumpSpeed;
    body.gravity = settings.gravity;
    body.maxClimb = settings.maxClimb;
    body.w = settings.w;
    body.h = settings.h;
}

// ---------- rysowanie terenu ----------
const terrain = document.createElement("canvas");
terrain.width = W;
terrain.height = H;
const tctx = terrain.getContext("2d");
const timg = tctx.createImageData(W, H);

function redrawTerrain() {
    const px = timg.data;
    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            const i = y * W + x;
            const o = i * 4;
            if (mapData[i]) {
                const edge = y === 0 || !mapData[i - W];
                const shade = ((x * 7 + y * 13) % 11) * 2;
                if (edge) { px[o] = 120; px[o + 1] = 200; px[o + 2] = 90; }
                else { px[o] = 112 + shade; px[o + 1] = 82 + shade; px[o + 2] = 52 + shade / 2; }
                px[o + 3] = 255;
            } else px[o + 3] = 0;
        }
    }
    tctx.putImageData(timg, 0, 0);
}

// ---------- input ----------
const keys = new Set();
const GAME_KEYS = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space", "KeyA", "KeyD", "KeyW", "KeyR", "KeyP", "KeyN"]);
window.addEventListener("keydown", (e) => {
    if (!GAME_KEYS.has(e.code)) return;
    e.preventDefault();
    if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
    if (e.repeat) return;
    keys.add(e.code);
    if (e.code === "KeyR") spawn();
    if (e.code === "KeyP") setPaused(!paused);
    if (e.code === "KeyN") { setPaused(true); physicsStep(stepDt() || 1 / 60); }
}, true);
window.addEventListener("keyup", (e) => keys.delete(e.code), true);
window.addEventListener("blur", () => keys.clear());

function readInput() {
    body.input.left = keys.has("ArrowLeft") || keys.has("KeyA");
    body.input.right = keys.has("ArrowRight") || keys.has("KeyD");
    body.input.jump = keys.has("Space") || keys.has("ArrowUp") || keys.has("KeyW");
}

// ---------- mysz: rysowanie / teleport ----------
const view = $("view");
const ctx = view.getContext("2d");
let cam = { x: 0, y: 0 };
let painting = 0; // 0 brak, 1 rysuj, -1 gum
let lastPaint = null;

function toWorld(e) {
    const r = view.getBoundingClientRect();
    const cx = ((e.clientX - r.left) * view.width) / r.width;
    const cy = ((e.clientY - r.top) * view.height) / r.height;
    return { x: cx / settings.zoom + cam.x, y: cy / settings.zoom + cam.y };
}

function paintAt(p, v) {
    const r = settings.brush / 2;
    const r2 = r * r;
    for (let y = Math.floor(p.y - r); y <= p.y + r; y++)
        for (let x = Math.floor(p.x - r); x <= p.x + r; x++) {
            if (x < 0 || x >= W || y < 0 || y >= H) continue;
            const dx = x + 0.5 - p.x, dy = y + 0.5 - p.y;
            if (dx * dx + dy * dy <= Math.max(r2, 0.5)) mapData[y * W + x] = v;
        }
}

function paintLine(a, b, v) {
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    const n = Math.max(1, Math.ceil(d / Math.max(1, settings.brush / 3)));
    for (let i = 0; i <= n; i++) paintAt({ x: a.x + ((b.x - a.x) * i) / n, y: a.y + ((b.y - a.y) * i) / n }, v);
    redrawTerrain();
    saveMapSoon();
}

view.addEventListener("contextmenu", (e) => e.preventDefault());
view.addEventListener("pointerdown", (e) => {
    const p = toWorld(e);
    if (e.shiftKey) {
        body.x = p.x - body.w / 2;
        body.y = p.y - body.h / 2;
        body.vx = body.vy = 0;
        trail.length = 0;
        return;
    }
    // PPM: popchniecie ciala w strone kursora przez body.addVelocity
    if (e.button === 2) {
        push(p);
        return;
    }
    if (e.button !== 0) return;
    // LPM rysuje, Ctrl+LPM sciera
    painting = e.ctrlKey ? -1 : 1;
    lastPaint = p;
    view.setPointerCapture(e.pointerId);
    paintLine(p, p, painting === 1 ? 1 : 0);
});
view.addEventListener("pointermove", (e) => {
    mouse = toWorld(e);
    if (!painting) return;
    paintLine(lastPaint, mouse, painting === 1 ? 1 : 0);
    lastPaint = mouse;
});
view.addEventListener("pointerup", () => { painting = 0; });
view.addEventListener("pointerleave", () => { mouse = null; });
let mouse = null;
let lastPush = null; // do narysowania na chwile kierunku ostatniego popchniecia

function push(p) {
    const cx = body.x + body.w / 2, cy = body.y + body.h / 2;
    const dir = new Vector(p.x - cx, p.y - cy);
    try {
        body.addVelocity(dir, settings.strength);
    } catch (err) {
        setPaused(true);
        showError(err, "body.addVelocity()");
        return;
    }
    lastPush = { x0: cx, y0: cy, x1: p.x, y1: p.y, t: performance.now() };
}

// ---------- petla symulacji ----------
let paused = false;
let acc = 0;
let lastT = performance.now();
const trail = [];
const history = [];
const stats = { stepsPerFrame: 0, ms: 0, msMax: 0, physSteps: 0, subSteps: 0 };

function stepDt() {
    return settings.hz === "var" ? 0 : 1 / Number(settings.hz);
}

function setPaused(v) {
    paused = v;
    $("paused").classList.toggle("show", paused);
}

function physicsStep(dt) {
    applySettingsToBody();
    readInput();
    // szacunek ile podkrokow 1px zrobi moveObject (po applyInput, wiec liczymy z grubsza z obecnej predkosci)
    stats.subSteps = Math.ceil(Math.max(Math.abs(body.vx * dt), Math.abs((body.vy + body.gravity * dt) * dt)));
    const t0 = performance.now();
    try {
        world.step(dt);
    } catch (err) {
        setPaused(true);
        showError(err);
        return;
    }
    const ms = performance.now() - t0;
    stats.ms = ms;
    stats.msMax = Math.max(stats.msMax * 0.98, ms);
    stats.physSteps++;
    const stuck = world.isColliding(body.x, body.y, body.w, body.h);
    trail.push({ x: body.x + body.w / 2, y: body.y + body.h, g: body.onGround, s: stuck });
    if (trail.length > 600) trail.shift();
    history.push({ vx: body.vx, vy: body.vy, g: body.onGround, s: stuck });
    if (history.length > 300) history.shift();
}

function frame(t) {
    let frameDt = Math.min((t - lastT) / 1000, 0.1);
    lastT = t;
    frameDt *= settings.timeScale;
    let n = 0;
    if (!paused) {
        const fixed = stepDt();
        if (!fixed) {
            physicsStep(frameDt);
            n = 1;
        } else {
            acc += frameDt;
            while (acc >= fixed && n < 12 && !paused) {
                physicsStep(fixed);
                acc -= fixed;
                n++;
            }
            if (n >= 12) acc = 0;
        }
    }
    stats.stepsPerFrame = n;
    render();
    renderHud();
    renderGraph();
    requestAnimationFrame(frame);
}

// ---------- render ----------
function render() {
    const z = settings.zoom;
    const vw = W / z, vh = H / z;
    if (z === 1) cam = { x: 0, y: 0 };
    else {
        cam.x = Math.max(0, Math.min(W - vw, body.x + body.w / 2 - vw / 2));
        cam.y = Math.max(0, Math.min(H - vh, body.y + body.h / 2 - vh / 2));
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#1b2433");
    sky.addColorStop(1, "#2b3446");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    ctx.imageSmoothingEnabled = false;
    ctx.setTransform(z, 0, 0, z, -cam.x * z, -cam.y * z);
    ctx.drawImage(terrain, 0, 0);

    // podpisy mapy
    ctx.fillStyle = "#ffffffaa";
    ctx.font = "12px system-ui";
    for (const l of mapInfo.labels) ctx.fillText(l.text, l.x, l.y);

    // slad
    if (settings.showTrail && trail.length > 1) {
        ctx.lineWidth = 1.5 / z;
        for (let i = 1; i < trail.length; i++) {
            const a = trail[i - 1], b = trail[i];
            ctx.strokeStyle = b.s ? "#ff6b6b" : b.g ? "#6fd38acc" : "#ffb454cc";
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
        }
    }

    const stuck = world.isColliding(body.x, body.y, body.w, body.h);

    // piksele faktycznie sprawdzane przez isColliding (floor/ceil przy ulamkowej pozycji)
    if (settings.showPixels) {
        const x0 = Math.floor(body.x), y0 = Math.floor(body.y);
        const x1 = Math.ceil(body.x + body.w), y1 = Math.ceil(body.y + body.h);
        ctx.fillStyle = "#ffffff22";
        ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
        ctx.fillStyle = "#ff6b6b";
        for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (world.isSolid(x, y)) ctx.fillRect(x, y, 1, 1);
    }

    // worm
    ctx.fillStyle = stuck ? "#ff6b6bcc" : body.onGround ? "#6cc3ffcc" : "#c79bffcc";
    ctx.fillRect(body.x, body.y, body.w, body.h);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1 / z;
    ctx.strokeRect(body.x, body.y, body.w, body.h);
    // oczko w strone ruchu
    const dir = body.vx < 0 ? -1 : 1;
    ctx.fillStyle = "#fff";
    ctx.fillRect(body.x + body.w / 2 + dir * body.w * 0.22 - 1.5, body.y + body.h * 0.25, 3, 3);

    if (settings.showVel) {
        const cx = body.x + body.w / 2, cy = body.y + body.h / 2;
        const k = 0.08;
        ctx.strokeStyle = "#ffe08a";
        ctx.lineWidth = 1.5 / z;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + body.vx * k, cy + body.vy * k);
        ctx.stroke();
    }

    // celownik popchniecia: linia od srodka ciala do kursora
    if (mouse) {
        ctx.strokeStyle = "#ff8ad855";
        ctx.lineWidth = 1 / z;
        ctx.setLineDash([4 / z, 4 / z]);
        ctx.beginPath();
        ctx.moveTo(body.x + body.w / 2, body.y + body.h / 2);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.stroke();
        ctx.setLineDash([]);
    }
    // ostatnie popchniecie (zanika przez 0.6 s)
    if (lastPush) {
        const age = (performance.now() - lastPush.t) / 600;
        if (age < 1) {
            ctx.strokeStyle = `rgba(255,138,216,${1 - age})`;
            ctx.lineWidth = 2.5 / z;
            ctx.beginPath();
            ctx.moveTo(lastPush.x0, lastPush.y0);
            ctx.lineTo(lastPush.x1, lastPush.y1);
            ctx.stroke();
        } else lastPush = null;
    }

    // podglad pedzla
    if (mouse) {
        ctx.strokeStyle = "#ffffff66";
        ctx.lineWidth = 1 / z;
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, Math.max(0.5, settings.brush / 2), 0, Math.PI * 2);
        ctx.stroke();
    }
}

const hud = $("hud");
let hudTick = 0;
function renderHud() {
    if (hudTick++ % 4) return;
    const stuck = world.isColliding(body.x, body.y, body.w, body.h);
    const f = (v, d = 1) => (Number.isFinite(v) ? v.toFixed(d) : String(v));
    const rows = [
        ["x, y", `${f(body.x, 2)}, ${f(body.y, 2)}`],
        ["vx", f(body.vx)],
        ["vy", `<span class="${Math.abs(body.vy) > 3000 ? "bad" : ""}">${f(body.vy)}</span>`],
        ["onGround", `<span class="${body.onGround ? "ok" : "warn"}">${body.onGround}</span>`],
        ["w terenie", `<span class="${stuck ? "bad" : "ok"}">${stuck ? "TAK (utknął)" : "nie"}</span>`],
        ["input", ["left", "right", "jump"].filter((k) => body.input[k]).join(" ") || "-"],
        ["kroki/klatkę", stats.stepsPerFrame],
        ["podkroki 1px", `<span class="${stats.subSteps > 200 ? "bad" : ""}">~${stats.subSteps}</span>`],
        ["step() ms", `${f(stats.ms, 2)} (max ${f(stats.msMax, 2)})`],
    ];
    hud.innerHTML = rows.map(([k, v]) => `<span class="k">${k}</span><span>${v}</span>`).join("");
}

const graph = $("graph");
const gctx = graph.getContext("2d");
function renderGraph() {
    const gw = graph.width, gh = graph.height;
    gctx.clearRect(0, 0, gw, gh);
    if (!history.length) return;
    const n = 300;
    const sx = gw / n;
    const maxV = Math.max(400, settings.moveSpeed, settings.jumpSpeed, ...history.map((h) => Math.min(5000, Math.abs(h.vy))));
    const yOf = (v) => gh / 2 - (Math.max(-maxV, Math.min(maxV, v)) / maxV) * (gh / 2 - 4);
    history.forEach((h, i) => {
        const x = (n - history.length + i) * sx;
        if (h.s) { gctx.fillStyle = "#ff6b6b55"; gctx.fillRect(x, 0, sx + 1, gh); }
        else if (h.g) { gctx.fillStyle = "#6fd38a22"; gctx.fillRect(x, 0, sx + 1, gh); }
    });
    gctx.strokeStyle = "#3a3f4a";
    gctx.beginPath();
    gctx.moveTo(0, gh / 2);
    gctx.lineTo(gw, gh / 2);
    gctx.stroke();
    for (const [key, color] of [["vx", "#6cc3ff"], ["vy", "#ffb454"]]) {
        gctx.strokeStyle = color;
        gctx.lineWidth = 2;
        gctx.beginPath();
        history.forEach((h, i) => {
            const x = (n - history.length + i) * sx, y = yOf(h[key]);
            i ? gctx.lineTo(x, y) : gctx.moveTo(x, y);
        });
        gctx.stroke();
    }
    gctx.fillStyle = "#8a90a0";
    gctx.font = "18px system-ui";
    gctx.fillText(`±${Math.round(maxV)}`, 6, 20);
}

// ---------- bledy z kodu fizyki ----------
function showError(err, where = "world.step()") {
    const el = $("error");
    const stack = (err && err.stack ? err.stack : String(err)).split("\n").slice(0, 6).join("\n");
    el.textContent = `Błąd w ${where} — symulacja zatrzymana (R = respawn, P = wznów)\n\n${stack}`;
    el.classList.add("show");
}
function clearError() {
    $("error").classList.remove("show");
}

// ---------- panel ----------
function bindRange(id, fmt = (v) => v) {
    const input = $(id);
    const out = input.parentElement.querySelector("output");
    input.value = settings[id];
    out.textContent = fmt(Number(input.value));
    input.addEventListener("input", () => {
        settings[id] = Number(input.value);
        out.textContent = fmt(settings[id]);
        save();
    });
}
function bindCheck(id) {
    const input = $(id);
    input.checked = !!settings[id];
    input.addEventListener("change", () => { settings[id] = input.checked; save(); });
}

const mapSel = $("map");
for (const name of Object.keys(MAPS)) mapSel.append(new Option(name, name));
if (!MAPS[settings.map]) settings.map = Object.keys(MAPS)[0];
mapSel.value = settings.map;
mapSel.addEventListener("change", () => { settings.map = mapSel.value; save(); loadMap(settings.map, false); mapSel.blur(); });
$("reloadMap").addEventListener("click", () => loadMap(settings.map, false));

for (const id of ["brush", "strength", "moveSpeed", "jumpSpeed", "gravity", "maxClimb", "w", "h"]) bindRange(id);
bindRange("timeScale", (v) => `${v.toFixed(2)}×`);
bindRange("zoom", (v) => `${v}×`);
for (const id of ["showTrail", "showPixels", "showVel"]) bindCheck(id);

const hzSel = $("hz");
hzSel.value = settings.hz;
hzSel.addEventListener("change", () => { settings.hz = hzSel.value; acc = 0; save(); hzSel.blur(); });

$("defaults").addEventListener("click", () => {
    Object.assign(settings, codeDefaults);
    for (const id of Object.keys(codeDefaults)) {
        const input = $(id);
        input.value = settings[id];
        input.parentElement.querySelector("output").textContent = settings[id];
    }
    save();
});

// ---------- live reload (dziala z serve.mjs; pod Vite i tak jest HMR/full reload) ----------
try {
    const es = new EventSource("/__reload");
    es.onmessage = () => location.reload();
    es.onerror = () => es.close();
} catch { /* brak serwera z reloadem */ }

// ---------- start ----------
loadMap(settings.map, true);
setPaused(false);
requestAnimationFrame(frame);
