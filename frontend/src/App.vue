<script setup>
import { useRoute } from 'vue-router';
const route = useRoute();
</script>

<template>


    <nav class="nav" v-if="route.path ==='/'">
        <RouterLink to="/lobby" class="Router">Profil</RouterLink>
        <RouterLink to="/lobby" class="Router">Host game</RouterLink>
        <RouterLink to="/lobby" class="Router">Join game</RouterLink>
        <RouterLink to="/lobby" class="Router">Ustawienia</RouterLink>
    </nav>

    <RouterLink class="back" v-else to="/">Back</RouterLink>

    <RouterView />
</template>

<style>
html,body, #app{
    margin: 0px;
    height: 100%;
    font-family:Comic Sans MS, Comic Sans, cursive;
}

.nav{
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
.back{
    border: 2px solid transparent;
    position: absolute;
    left: 20px;
    top: 20px;
    background-color: black;
    color: white;
    border-radius: 20px;
    font-size: 20px;
    padding: 10px;
    padding-right: 10px;
    padding-left: 10px;
    text-decoration: none;
}

.back:hover{
    transition: 1s ease;
border: solid white 2px;
}
</style>