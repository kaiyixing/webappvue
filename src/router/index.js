// src/router/index.js
import { createRouter, createWebHistory } from 'vue-router';
import ProductManage from '../views/ProductManage/Index.vue';
import UserManage from '../views/UserManage/Index.vue';
import CommentManage from '../views/CommentManage/Index.vue';
import Auth from '../views/Auth.vue';
import { isAuthenticated, isAdmin } from '../utils/auth';

const routes = [
  {
    path: '/',
    redirect: '/auth',
  },
  {
    path: '/auth',
    name: 'Auth',
    component: Auth,
  },
  {
    path: '/login',
    redirect: '/auth',
  },
  {
    path: '/register',
    redirect: '/auth',
  },
  {
    path: '/products',
    name: 'ProductManage',
    component: ProductManage,
    meta: { requiresAuth: true }
  },
  {
    path: '/users',
    name: 'UserManage',
    component: UserManage,
    meta: { requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/comments',
    name: 'CommentManage',
    component: CommentManage,
    meta: { requiresAuth: true }
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// 添加路由守卫
router.beforeEach((to, from, next) => {
  const authenticated = isAuthenticated();
  
  if (to.meta.requiresAuth && !authenticated) {
    next('/auth');
  } else if (to.path === '/auth' && authenticated) {
    next('/products');
  } else if (to.meta.requiresAdmin && !isAdmin()) {
    // 如果需要管理员权限但不是管理员，重定向到商品管理页面
    next('/products');
  } else {
    next();
  }
});

export default router;