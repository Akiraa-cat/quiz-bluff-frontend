import { createApp } from 'vue';
import { createRouter, createWebHistory } from 'vue-router';
import App from './App.vue';
import './assets/tailwind.css';

import IndexPage from './pages/index.vue';
import JoinPage from './pages/join.vue';
import PlayPage from './pages/play.vue';
import HostPage from './pages/host.vue';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: IndexPage },
    { path: '/join', component: JoinPage },
    { path: '/play', component: PlayPage },
    { path: '/host', component: HostPage }
  ]
});

createApp(App).use(router).mount('#app');