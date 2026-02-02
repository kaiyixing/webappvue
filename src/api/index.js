// src/api/index.js
import axios from 'axios';

const api = axios.create({
    baseURL: '/api', // 与后端接口的基础路径，实际部署时可配置代理
    timeout: 5000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// 请求拦截器（可添加认证逻辑）
api.interceptors.request.use(
    (config) => {
        // 可在这里添加token等认证信息
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// 响应拦截器
api.interceptors.response.use(
    (response) => {
        return response.data;
    },
    (error) => {
        // 统一错误处理
        return Promise.reject(error);
    }
);

export default api;
