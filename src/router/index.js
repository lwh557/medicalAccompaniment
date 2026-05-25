import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      redirect: '/login'
    },
    {
      path: '/login',
      name: 'Login',
      component: () => import('../views/Login.vue')
    },
    {
      path: '/home',
      name: 'Home',
      component: () => import('../views/Home.vue'),
      children: [
        {
          path: '',
          name: 'HomePage',
          component: () => import('../views/HomePage.vue')
        },
        {
          path: 'nurses',
          name: 'Nurses',
          component: () => import('../views/Nurses.vue')
        },
        {
          path: 'appointment',
          name: 'Appointment',
          component: () => import('../views/Appointment.vue')
        },
        {
          path: 'orders',
          name: 'Orders',
          component: () => import('../views/Orders.vue')
        },

        {
          path: 'profile',
          name: 'Profile',
          component: () => import('../views/Profile.vue')
        }
      ]
    }
  ]
})

export default router