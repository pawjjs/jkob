import { test } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import WebSocket from "ws";

process.env.DB_FILE = ":memory:";
const { default: app } = await import("../src/app.js");
const { attachTestWebSocket } = await import("../ws-test/server.js");
const { db } = await import("../src/storage/db.js");

test("Oba lobby widzą utworzenie pokoju, dołączenie i wyjście gracza", { timeout: 5000 }, async (t) => {
    const server = createServer(app);
    const wsServer = attachTestWebSocket(server, app);
    t.after(async () => {
        for (const socket of wsServer.clients) socket.terminate();
        await new Promise(resolve => wsServer.close(resolve));
        await new Promise(resolve => server.close(resolve));
        db.close();
    });

    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    const address = "127.0.0.1:" + server.address().port;

    async function create(path, body) {
        const response = await fetch("http://" + address + path, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body)
        });
        assert.equal(response.status, 201);
        return response.json();
    }

    const player = await create("/api/players", { nick: "Ala", team: "Red" });
    const first = new WebSocket("ws://" + address + "/ws");
    const second = new WebSocket("ws://" + address + "/ws");
    await Promise.all([once(first, "open"), once(second, "open")]);

    const echo = once(first, "message");
    first.send("test ws");
    assert.equal((await echo)[0].toString(), "Odebrano: test ws");

    const created = once(first, "message");
    const visible = once(second, "message");
    const room = await create("/api/games", { name: "Lobby WS" });
    assert.deepEqual(JSON.parse((await created)[0]), { type: "game:updated", game: room });
    assert.deepEqual(JSON.parse((await visible)[0]), { type: "game:updated", game: room });

    const joined = once(first, "message");
    const updated = once(second, "message");
    const message = JSON.stringify({ type: "game:join", gameId: room.id, playerId: player.id });
    first.send(message);

    const data = JSON.parse((await joined)[0]);
    const other = JSON.parse((await updated)[0]);
    assert.equal(data.type, "game:joined");
    assert.deepEqual(data.game.playerIds, [player.id]);
    assert.deepEqual(other, { type: "game:updated", game: data.game });

    const response = await fetch("http://" + address + "/api/games/" + room.id);
    assert.deepEqual(await response.json(), data.game);

    const duplicate = once(first, "message");
    first.send(message);
    const rejection = JSON.parse((await duplicate)[0]);
    assert.equal(rejection.type, "game:joinError");
    assert.equal(rejection.status, 409);

    const left = once(first, "message");
    const empty = once(second, "message");
    const url = `http://${address}/api/games/${room.id}/players/${player.id}`;
    const result = await fetch(url, { method: "DELETE" });
    assert.equal(result.status, 204);
    assert.deepEqual(JSON.parse((await left)[0]), { type: "game:updated", game: room });
    assert.deepEqual(JSON.parse((await empty)[0]), { type: "game:updated", game: room });
});
