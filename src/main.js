// src/main.js
import { createApp } from 'vue';
import { createPinia } from 'pinia';
import ElementPlus from 'element-plus';
import 'element-plus/dist/index.css';
import App from './App.vue';
import router from './router';

// Suppress ResizeObserver warnings
const resizeObserverErr = window.console.error;
window.console.error = (...args) => {
  if (args[0].includes('ResizeObserver loop')) {
    return;
  }
  resizeObserverErr(...args);
};

// 添加一个简单的登出方法到全局属性
const app = createApp(App);

app.use(createPinia());
app.use(router);
app.use(ElementPlus);

app.mount('#app');