import { ref } from "vue";

export function useGames() {
    const games = ref([]);
    const loading = ref(false);
    const creating = ref(false);
    const error = ref("");
    const connectionStatus = ref("Łączenie z lobby…");

    let socket;
    let joining = false;
    let leaving = false;

    async function fetchGames() {
        loading.value = true;
        error.value = "";

        try {
            const response = await fetch("/api/games");

            if (!response.ok) {
                throw new Error("Nie udało się pobrać pokoi");
            }

            games.value = await response.json();
        } catch (err) {
            error.value = err.message;
        } finally {
            loading.value = false;
        }
    }

    async function createGame(name) {
        creating.value = true;
        error.value = "";

        try {
            const response = await fetch("/api/games", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ name })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Nie udało się utworzyć pokoju");
            }

            if (!games.value.some(game => game.id === data.id)) {
                games.value.push(data);
            }
            return true;
        } catch (err) {
            error.value = err.message;
            return false;
        } finally {
            creating.value = false;
        }
    }

    async function leaveGame(gameId, playerId) {
        if (leaving) return;

        leaving = true;
        error.value = "";

        try {
            const response = await fetch(`/api/games/${gameId}/players/${playerId}`, {
                method: "DELETE"
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || "Nie udało się opuścić pokoju");
            }

            if (socket?.readyState !== WebSocket.OPEN) {
                await fetchGames();
            }
        } catch (err) {
            error.value = err.message;
        } finally {
            leaving = false;
        }
    }

    function connectLobby(onGameUpdated) {
        const url = new URL("/ws", window.location.href);
        url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
        socket = new WebSocket(url);

        socket.addEventListener("open", () => {
            connectionStatus.value = "Połączono z lobby";
        });

        socket.addEventListener("message", ({ data }) => {
            let message;
            try {
                message = JSON.parse(data);
            } catch {
                return;
            }

            if (message?.type === "game:joinError") {
                joining = false;
                error.value = message.error;
                return;
            }
            if (message?.type !== "game:joined" && message?.type !== "game:updated") return;

            if (message.type === "game:joined") joining = false;

            const game = message.game;
            const index = games.value.findIndex(room => room.id === game.id);
            if (index === -1) games.value.push(game);
            else games.value[index] = game;

            onGameUpdated();
        });

        socket.addEventListener("close", () => {
            connectionStatus.value = "Brak połączenia z lobby. Odśwież stronę.";
            joining = false;
        });
    }

    function disconnectLobby() {
        socket?.close();
    }

    function joinGame(gameId, playerId) {
        if (joining) return;

        if (socket?.readyState !== WebSocket.OPEN) {
            error.value = "Brak połączenia z lobby. Odśwież stronę i spróbuj ponownie.";
            return;
        }

        joining = true;
        error.value = "";
        socket.send(JSON.stringify({ type: "game:join", gameId, playerId }));
    }

    return {
        games, loading, creating, error, connectionStatus,
        fetchGames, createGame, joinGame, leaveGame,
        connectLobby, disconnectLobby
    };
}
