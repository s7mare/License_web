import { createRouter, createWebHistory } from 'vue-router'
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/login'


    },
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/login/index.vue')
    },
    {
      path: '/main',
      name: 'main',
      component: () => import('../views/main/index.vue'),
      children: [
        {
              path: 'home',
              name: 'home',
              component: () => import('../views/home/index.vue')
        },
        {
          path: 'userInfoManagement',
          name: 'userInfoManagement',
          component: () => import('../views/userInfoManagement/index.vue')
        },
        {
          path: 'licenseInfoManagement',
          name: 'licenseInfoManagement',
          component: () => import('../views/licenseInfoManagement/index.vue')
        },
        {
          path: 'companyManagement',
          name: 'companyManagement',
          component: () => import('../views/companyManagement/index.vue')
        },{
          path: 'systemManagement',
          name: 'systemManagement',
          component: () => import('../views/systemManagement/index.vue')
        },{
          path: 'genRecordManagement',
          name: 'genRecordManagement',
          component: () => import('../views/genRecordManagement/index.vue')
        }
    
        
      ]
    }

  ]
})

export default router
