<script setup>
import { useRoute } from 'vue-router';
const route = useRoute();
</script>

<template>


    <nav v-if="route.path ==='/'">
        <RouterLink to="/lobby" class="Router">Profil</RouterLink>
        <RouterLink to="/lobby" class="Router">Host game</RouterLink>
        <RouterLink to="/lobby" class="Router">Join game</RouterLink>
        <RouterLink to="/lobby" class="Router">Ustawienia</RouterLink>
    </nav>

    <RouterLink v-else to="/">Back</RouterLink>

    <RouterView />
</template>

<style>
nav{
    width: 50%;
    display: flex;
    flex-direction: column;
    flex-wrap: wrap;
    margin: auto;
    padding: 20px;
}

.Router{
    
    margin: 20px;
    text-decoration: none;
    background: black;
    color: white;
    border-radius: 10px;
    padding: 25px 50px 25px 50px;
    font-family: 'Courier New', Courier, monospace;
    text-align: center;

}
</style>