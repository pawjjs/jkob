import { createWebHistory, createRouter } from "vue-router";

import LobbyView from '../views/LobbyView.vue'
import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue'
import GameView from '../views/GameView.vue'
import IndexView from "../views/IndexView.vue";

const routes = [
  { path: '/', component: IndexView },
  { path: '/login', component: LoginView },
  { path: '/register', component: RegisterView },
  { path: '/game', component: GameView },
  { path: '/lobby', component: LobbyView },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router