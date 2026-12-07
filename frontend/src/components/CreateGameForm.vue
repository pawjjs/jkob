<script setup>
import { ref, watch } from "vue";

const emit = defineEmits(["create"]);
const name = ref("");
const validationError = ref("");

watch(name, (newName) => {
    if (newName.trim().length > 0) {
        validationError.value = "";
    }
});

function submitForm() {
    const trimmedName = name.value.trim();

    if (!trimmedName) {
        validationError.value = "Podaj nazwę pokoju";
        return;
    }

    emit("create", trimmedName);
    name.value = "";
}</script>

<template>
    <form class="create-game-form" @submit.prevent="submitForm">
        <label for="game-name">Nazwa nowego pokoju</label>
        <input id="game-name" v-model="name" type="text" placeholder="Podaj nazwę" />

        <p v-if="validationError" class="form-error">
            {{ validationError }}
        </p>

        <button type="submit">
            Utwórz pokój
        </button>
    </form>
</template>