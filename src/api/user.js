// src/api/user.js
import api from './index';

export default {
    // 创建用户
    create(data) {
        return api.post('/users', data);
    },
    // 查询单个用户
    getById(id) {
        return api.get(`/users/${id}`);
    },
    // 查询所有用户
    list() {
        return api.get('/users');
    },
    // 更新用户
    update(id, data) {
        return api.put(`/users/${id}`, data);
    },
    // 删除用户
    delete(id) {
        return api.delete(`/users/${id}`);
    },
};