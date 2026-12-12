<script setup>
import { computed } from "vue";

const props = defineProps({
        game: {
            type: Object,
            required: true
        },
        players: {
            type: Array,
            required: true
        },
        currentPlayerId: {
            type: Number,
            default: null
        }
});

const emit = defineEmits(["join", "leave"]);

const gamePlayers = computed(() => {
        return props.players.filter(player =>
            props.game.playerIds.includes(player.id)
        );
});

const playerCount = computed(() => props.game.playerIds.length);

const isFull = computed(() => playerCount.value >= 2);

const alreadyJoined = computed(() => {
        return props.game.playerIds.includes(props.currentPlayerId);
});

const canJoin = computed(() => {
        return props.game.status === "waiting"
            && !isFull.value
            && !alreadyJoined.value
            && props.currentPlayerId !== null;
});

const statusText = computed(() => {
        return props.game.status === "playing" ? "W trakcie gry" : "Oczekuje na graczy";
});
</script>

<template>
    <article class="game-card">
        <h3>{{ game.name }}</h3>

        <p>Gracze: {{ playerCount }} / 2</p>
        <p>Status: {{ statusText }}</p>

        <div class="game-players">
            <h4>Uczestnicy:</h4>

            <p v-if="gamePlayers.length === 0">
                Pokój jest pusty.
            </p>

            <ul v-else>
                <li v-for="player in gamePlayers" :key="player.id">
                    {{ player.nick }} należy do drużyny: {{ player.team }}
                </li>
            </ul>
        </div>

        <button v-if="canJoin"
                @click="emit('join', game.id)">
            Dołącz do pokoju
        </button>

        <button v-else-if="alreadyJoined && game.status === 'waiting'"
                @click="emit('leave', game.id)">
            Opuść pokój
        </button>

        <p v-else-if="game.status === 'playing'">
            Gra została rozpoczęta.
        </p>

        <p v-else-if="isFull">
            Pokój jest pełny.
        </p>
    </article>
</template>
