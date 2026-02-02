// src/api/comment.js
import api from './index';

export default {
    // 创建评论
    create(data) {
        return api.post('/comments', data);
    },
    // 查询所有评论
    list() {
        return api.get('/comments');
    },
    // 查询商品的评论
    getByProduct(productId) {
        return api.get(`/comments/product/${productId}`);
    },
    // 修改评论
    update(id, data) {
        return api.put(`/comments/${id}`, data);
    },
    // 删除评论
    delete(id) {
        return api.delete(`/comments/${id}`);
    },
};