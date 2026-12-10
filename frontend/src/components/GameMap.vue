<script setup>
import { onMounted, ref } from "vue";
const currentView = ref("lobby");

function draw() {
        const canvas = document.getElementById("canvas");

        if (canvas.getContext){
            var ctx = canvas.getContext("2d");

             ctx.fillStyle = "rgb(200 0 0)";
            ctx.fillRect(100, 100, 500, 500);

            ctx.fillStyle = "rgb(0 0 200 / 50%)";
            ctx.fillRect(30, 30, 50, 50);
        }

       
    }

onMounted(draw);
</script>

<template>
    <main>
        <canvas id="canvas" width="800" height="500"></canvas>
    </main>
</template>

<style>
canvas{
    border: 1px solid white;
}
</style>