// src/api/product.js
import api from './index';

export default {
    // 创建商品
    create(data) {
        return api.post('/products', data);
    },
    // 查询所有商品
    list() {
        return api.get('/products');
    },
    // 查询单个商品
    getById(id) {
        return api.get(`/products/${id}`);
    },
    // 查询用户的商品
    getByUser(userId) {
        return api.get(`/products/user/${userId}`);
    },
    // 修改商品
    update(id, data) {
        return api.put(`/products/${id}`, data);
    },
    // 删除商品
    delete(id) {
        return api.delete(`/products/${id}`);
    },
};