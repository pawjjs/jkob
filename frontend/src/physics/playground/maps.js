// Generatory testowych map. Kazda zwraca { data: Uint8Array(W*H), spawn: {x,y}, labels: [{x,y,text}] }
// 1 = teren, 0 = powietrze (tak jak w PhysicsWorld.mapData)

export const W = 960;
export const H = 540;

function blank() {
    return new Uint8Array(W * H);
}

function fillColumn(data, x, top, bottom = H) {
    x = Math.round(x);
    if (x < 0 || x >= W) return;
    for (let y = Math.max(0, Math.round(top)); y < Math.min(H, bottom); y++) data[y * W + x] = 1;
}

function rect(data, x0, y0, w, h, v = 1) {
    for (let y = Math.max(0, y0); y < Math.min(H, y0 + h); y++)
        for (let x = Math.max(0, x0); x < Math.min(W, x0 + w); x++) data[y * W + x] = v;
}

function ellipse(data, cx, cy, rx, ry, v) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
        for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
            if (x < 0 || x >= W || y < 0 || y >= H) continue;
            const dx = (x - cx) / rx, dy = (y - cy) / ry;
            if (dx * dx + dy * dy <= 1) data[y * W + x] = v;
        }
}

// Rampy o roznych katach, w gore i w dol, z plaskowyzami pomiedzy
function slopes() {
    const data = blank();
    const labels = [];
    const base = 470;
    // [dlugosc w px, kat w stopniach (+ = w gore)]
    const segs = [[70, 0], [60, 20], [30, 0], [50, -20], [30, 0], [45, 35], [30, 0], [45, -35], [30, 0],
        [40, 45], [30, 0], [40, -45], [30, 0], [35, 55], [30, 0], [35, -55], [30, 0],
        [30, 65], [30, 0], [30, -65], [30, 0], [25, 75], [30, 0], [25, -75], [200, 0]];
    let x = 0, h = 0;
    for (const [len, deg] of segs) {
        const k = Math.tan((deg * Math.PI) / 180);
        if (deg > 0) labels.push({ x: x + len / 2 - 10, y: base - h - len * k / 2 - 30, text: `${deg}°` });
        for (let i = 0; i < len && x < W; i++, x++) {
            h += k;
            fillColumn(data, x, base - h);
        }
    }
    while (x < W) fillColumn(data, x++, base - h);
    return { data, spawn: { x: 20, y: 400 }, labels };
}

// Schodki o roznej wysokosci stopnia (w px), zeby sprawdzic maxClimb
function stairs() {
    const data = blank();
    const labels = [];
    const base = 470;
    const stepW = 26;
    const heights = [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 24];
    let x = 0, top = base;
    for (let i = 0; i < 60; i++) fillColumn(data, x++, top);
    for (const sh of heights) {
        labels.push({ x: x - 4, y: top - sh - 24, text: `${sh}` });
        // 3 stopnie danej wysokosci w gore
        for (let s = 0; s < 3; s++) {
            top -= sh;
            for (let i = 0; i < stepW && x < W; i++) fillColumn(data, x++, top);
        }
        // i 3 w dol
        for (let s = 0; s < 3; s++) {
            top += sh;
            for (let i = 0; i < stepW && x < W; i++) fillColumn(data, x++, top);
        }
        if (x >= W) break;
    }
    while (x < W) fillColumn(data, x++, top);
    return { data, spawn: { x: 20, y: 400 }, labels };
}

// Lagodne pagorki (sinusy) - "normalny" teren
function hills() {
    const data = blank();
    for (let x = 0; x < W; x++) {
        const top = 380 + 55 * Math.sin(x / 70) + 22 * Math.sin(x / 23 + 1) + 8 * Math.sin(x / 7);
        fillColumn(data, x, top);
    }
    return { data, spawn: { x: 40, y: 250 }, labels: [] };
}

// Cos bardziej w stylu gry: nierowny teren, jaskinia, nawis, niski tunel, platforma, przepasc
function arena() {
    const data = blank();
    const labels = [];
    for (let x = 0; x < W; x++) {
        let top = 360 + 40 * Math.sin(x / 90) + 15 * Math.sin(x / 31 + 2) + 4 * Math.sin(x / 9);
        if (x > 600 && x < 680) top = H; // przepasc
        fillColumn(data, x, top);
    }
    // jaskinia wydrazona w terenie
    ellipse(data, 260, 450, 110, 45, 0);
    labels.push({ x: 220, y: 450, text: "jaskinia" });
    // niski tunel (sufit tuz nad wormem)
    rect(data, 440, 290, 120, 30, 1);
    labels.push({ x: 450, y: 280, text: "niski sufit" });
    // nawis
    rect(data, 760, 250, 120, 14, 1);
    rect(data, 860, 250, 14, 60, 1);
    labels.push({ x: 770, y: 240, text: "nawis" });
    // platforma w powietrzu
    rect(data, 120, 200, 90, 10, 1);
    labels.push({ x: 125, y: 190, text: "platforma" });
    labels.push({ x: 610, y: 330, text: "przepasc" });
    return { data, spawn: { x: 40, y: 200 }, labels };
}

// Plaska podloga - do testowania samego chodzenia i skoku
function flat() {
    const data = blank();
    rect(data, 0, 470, W, H - 470, 1);
    return { data, spawn: { x: 40, y: 400 }, labels: [] };
}

function empty() {
    return { data: blank(), spawn: { x: 40, y: 100 }, labels: [{ x: 300, y: 260, text: "rysuj teren myszka (LPM rysuj, PPM gum)" }] };
}

export const MAPS = {
    "Rampy (katy)": slopes,
    "Schodki (px)": stairs,
    "Pagorki": hills,
    "Arena": arena,
    "Plaska podloga": flat,
    "Pusta": empty,
};
