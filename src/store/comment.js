// src/stores/comment.js
import { defineStore } from 'pinia';
import commentApi from '../api/comment';
import { useProductStore } from './product';

export const useCommentStore = defineStore('comment', {
    state: () => ({
        comments: [],
        currentComment: null,
    }),
    actions: {
        // 获取所有评论
        async fetchAllComments() {
            try {
                this.comments = await commentApi.list();
            } catch (error) {
                console.error('获取所有评论列表失败:', error);
                throw error;
            }
        },
        // 获取商品的评论
        async fetchCommentsByProduct(productId) {
            try {
                this.comments = await commentApi.getByProduct(productId);
            } catch (error) {
                console.error('获取评论列表失败:', error);
                throw error;
            }
        },
        // 创建评论
        async createComment(data) {
            try {
                const comment = await commentApi.create(data);
                this.comments.push(comment);
                return comment;
            } catch (error) {
                console.error('创建评论失败:', error);
                throw error;
            }
        },
        // 更新评论
        async updateComment(id, data) {
            try {
                const comment = await commentApi.update(id, data);
                const index = this.comments.findIndex(item => item.id === id);
                if (index !== -1) {
                    this.comments[index] = comment;
                }
                return comment;
            } catch (error) {
                console.error('更新评论失败:', error);
                throw error;
            }
        },
        // 删除评论
        async deleteComment(id) {
            try {
                await commentApi.delete(id);
                this.comments = this.comments.filter(item => item.id !== id);
            } catch (error) {
                console.error('删除评论失败:', error);
                throw error;
            }
        },
    },
});