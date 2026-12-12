<script setup>
import { onBeforeUnmount, onMounted } from "vue";
import { useGames } from "../composables/useGames";
import { usePlayers } from "../composables/usePlayers";
import GameCard from "../components/GameCard.vue";
import CreateGameForm from "../components/CreateGameForm.vue";
import PlayerForm from "../components/PlayerForm.vue";

const {
        games,
        loading,
        creating,
        error,
        connectionStatus,
        fetchGames,
        createGame,
        connectLobby,
        disconnectLobby,
        joinGame,
        leaveGame
} = useGames();

const {
        players,
        currentPlayer,
        error: playerError,
        fetchPlayers,
        createPlayer
} = usePlayers();

onMounted(() => {
        fetchGames();
        fetchPlayers();
        connectLobby(fetchPlayers);
});

onBeforeUnmount(disconnectLobby);

async function handleCreateGame(name) {
        await createGame(name);
}

async function handleRegister(data) {
        await createPlayer(data.nick, data.team);
}

function handleJoinGame(gameId) {
        if (!currentPlayer.value) return;

        joinGame(gameId, currentPlayer.value.id);
}

function handleLeaveGame(gameId) {
        if (!currentPlayer.value) return;

        leaveGame(gameId, currentPlayer.value.id);
}
</script>

<template>
    <main>
        <h1>Dormsy</h1>
        <p role="status">{{ connectionStatus }}</p>

        <section>
            <h2>Gracz</h2>

            <div v-if="currentPlayer">
                <p>
                    Zalogowano jako:
                    <strong>{{ currentPlayer.nick }}</strong>
                </p>
                <p>Drużyna: {{ currentPlayer.team }}</p>
            </div>

            <PlayerForm v-else
                        @register="handleRegister" />

            <p v-if="playerError" class="form-error">
                {{ playerError }}
            </p>
        </section>

        <section>
            <h2>Utwórz pokój</h2>

            <CreateGameForm @create="handleCreateGame" />

            <p v-if="creating">Tworzenie pokoju...</p>
            <p v-if="error" class="form-error">{{ error }}</p>
        </section>

        <section>
            <h2>Dostępne pokoje</h2>

            <p v-if="loading">Ładowanie pokoi...</p>
            <p v-else-if="games.length === 0">
                Nie ma jeszcze żadnych pokoi.
            </p>
            <div v-else class="games-list">
                <GameCard v-for="game in games"
                          :key="game.id"
                          :game="game"
                          :players="players"
                          :current-player-id="currentPlayer?.id ?? null"
                          @join="handleJoinGame"
                          @leave="handleLeaveGame" />
            </div>
        </section>
    </main>
</template>
