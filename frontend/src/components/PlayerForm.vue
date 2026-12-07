<script setup>import { ref } from "vue";

const emit = defineEmits(["register"]);

const nick = ref("");
const team = ref("");
const validationError = ref("");

function submitForm() {
    const trimmedNick = nick.value.trim();
    const trimmedTeam = team.value.trim();

    if (!trimmedNick || !trimmedTeam) {
        validationError.value = "Podaj nick i drużynę";
        return;
    }

    validationError.value = "";
    emit("register", {
        nick: trimmedNick,
        team: trimmedTeam
    });
}</script>

<template>
    <form class="player-form" @submit.prevent="submitForm">
        <label for="player-nick">Twój nick</label>
        <input id="player-nick"
               v-model="nick"
               type="text"
               placeholder="Wpisz nick" />

        <label for="player-team">Twoja drużyna</label>
        <input id="player-team"
               v-model="team"
               type="text"
               placeholder="Wpisz nazwę drużyny" />

        <p v-if="validationError" class="form-error">
            {{ validationError }}
        </p>

        <button type="submit">
            Zarejestruj się
        </button>
    </form>
</template>