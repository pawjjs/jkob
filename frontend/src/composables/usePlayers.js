import { ref } from "vue";

export function usePlayers() {
    const players = ref([]);
    const currentPlayer = ref(null);
    const error = ref("");

    async function fetchPlayers() {
        try {
            const response = await fetch("/api/players");

            if (!response.ok) {
                throw new Error("Nie udało się pobrać graczy");
            }

            players.value = await response.json();
        } catch (err) {
            error.value = err.message;
        }
    }

    async function createPlayer(nick, team) {
        error.value = "";

        try {
            const response = await fetch("/api/players", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ nick, team })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Nie udało się utworzyć gracza");
            }

            currentPlayer.value = data;
            players.value.push(data);

            return true;
        } catch (err) {
            error.value = err.message;
            return false;
        }
    }

    return {
        players,
        currentPlayer,
        error,
        fetchPlayers,
        createPlayer
    };
}