import { createRouter, createWebHistory } from 'vue-router'
import HomeView from './views/HomeView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    {
      path: '/decision',
      name: 'decision',
      component: () => import('./views/DecisionView.vue')
    }
  ],
  scrollBehavior() {
    return { top: 0 }
  }
})

export default router
