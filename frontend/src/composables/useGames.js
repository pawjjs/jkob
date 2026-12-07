import { ref } from "vue";

export function useGames() {
    const games = ref([]);
    const loading = ref(false);
    const creating = ref(false);
    const error = ref("");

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

            games.value.push(data);
            return true;
        } catch (err) {
            error.value = err.message;
            return false;
        } finally {
            creating.value = false;
        }
    }

    async function joinGame(gameId, playerId) {
        error.value = "";

        try {
            const response = await fetch(`/api/games/${gameId}/players`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ playerId })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Nie udało się dołączyć do pokoju");
            }

            const index = games.value.findIndex(game => game.id === gameId);

            if (index !== -1) {
                games.value[index] = data;
            }

            return true;
        } catch (err) {
            error.value = err.message;
            return false;
        }
    }

    return { games, loading, creating, error, fetchGames, createGame, joinGame };
}