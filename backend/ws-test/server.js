import { WebSocket, WebSocketServer } from "ws";
import { joinGame } from "../src/services/games.js";

function readJoinRequest(text) {
    try {
        const message = JSON.parse(text);
        return message?.type === "game:join" ? message : null;
    } catch {
        return null;
    }
}

function sendJson(socket, message) {
    if (socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify(message));
    }
}

export function attachTestWebSocket(httpServer, app) {
    const wsServer = new WebSocketServer({ server: httpServer, path: "/ws", maxPayload: 4096 });

    function broadcastGame(game, joinedSocket) {
        for (const client of wsServer.clients) {
            const type = client === joinedSocket ? "game:joined" : "game:updated";
            sendJson(client, { type, game });
        }
    }

    app?.on("game:updated", broadcastGame);
    wsServer.on("close", () => app?.off("game:updated", broadcastGame));

    wsServer.on("connection", (socket) => {
        socket.on("error", (error) => console.error("[WS]", error.message));

        socket.on("message", async (data, isBinary) => {
            if (isBinary) {
                socket.send("Wyślij wiadomość tekstową.");
                return;
            }

            const text = data.toString();
            const request = readJoinRequest(text);
            if (!request) {
                const reply = `Odebrano: ${text}`;
                console.log("[WS]", reply);
                socket.send(reply);
                return;
            }

            try {
                const game = await joinGame(request.gameId, request.playerId);
                broadcastGame(game, socket);
            } catch (error) {
                const status = error.status ?? 500;
                if (status >= 500) console.error(error);
                sendJson(socket, {
                    type: "game:joinError",
                    status,
                    error: status >= 500 ? "Blad serwera" : error.message
                });
            }
        });
    });

    return wsServer;
}
