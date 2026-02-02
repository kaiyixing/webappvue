// src/stores/product.js
import { defineStore } from 'pinia';
import productApi from '../api/product';
import { useCommentStore } from './comment';
import { useCartStore } from './cart';

export const useProductStore = defineStore('product', {
    state: () => ({
        products: [],
        currentProduct: null,
        userProducts: [], // 存储当前用户的产品
    }),
    actions: {
        // 获取所有商品
        async fetchProducts() {
            try {
                const response = await productApi.list();
                // 处理响应数据，确保格式正确
                this.products = Array.isArray(response) ? response : response.data || [];
            } catch (error) {
                console.error('获取商品列表失败:', error);
                this.products = [];
                throw error;
            }
        },
        // 获取当前用户商品
        async fetchUserProducts(userId) {
            try {
                const response = await productApi.getByUser(userId);
                // 处理响应数据，确保格式正确
                this.userProducts = Array.isArray(response) ? response : response.data || [];
            } catch (error) {
                console.error('获取用户商品列表失败:', error);
                this.userProducts = [];
                throw error;
            }
        },
        // 获取单个商品
        async fetchProductById(id) {
            try {
                const response = await productApi.getById(id);
                this.currentProduct = response.data || response;
                return this.currentProduct;
            } catch (error) {
                console.error('获取商品详情失败:', error);
                this.currentProduct = null;
                throw error;
            }
        },
        // 创建商品
        async createProduct(data) {
            try {
                const response = await productApi.create(data);
                const product = response.data || response;
                this.products.push(product);
                this.userProducts.push(product);
                return product;
            } catch (error) {
                console.error('创建商品失败:', error);
                throw error;
            }
        },
        // 更新商品
        async updateProduct(id, data) {
            try {
                const response = await productApi.update(id, data);
                const product = response.data || response;
                const index = this.products.findIndex(item => item.id === id);
                if (index !== -1) {
                    this.products[index] = product;
                }
                
                const userIndex = this.userProducts.findIndex(item => item.id === id);
                if (userIndex !== -1) {
                    this.userProducts[userIndex] = product;
                }
                
                return product;
            } catch (error) {
                console.error('更新商品失败:', error);
                throw error;
            }
        },
        // 删除商品
        async deleteProduct(id) {
            try {
                await productApi.delete(id);
                this.products = this.products.filter(item => item.id !== id);
                this.userProducts = this.userProducts.filter(item => item.id !== id);
                
                // 同时删除相关的评论
                const commentStore = useCommentStore();
                // 获取所有与该商品相关的评论ID
                const relatedComments = commentStore.comments.filter(comment => comment.productId === id);
                // 删除每个相关的评论
                for (const comment of relatedComments) {
                    try {
                        await commentStore.deleteComment(comment.id);
                    } catch (error) {
                        console.error(`删除评论 ${comment.id} 失败:`, error);
                        // 继续删除其他评论，不中断整个过程
                    }
                }
                
                // 同时删除购物车中的相关商品
                const cartStore = useCartStore();
                // 获取所有与该商品相关的购物车项目
                const relatedCartItems = cartStore.items.filter(item => item.productId === id);
                // 删除购物车中的相关商品
                const currentUserId = localStorage.getItem('userId');
                if (currentUserId && relatedCartItems.length > 0) {
                    for (const cartItem of relatedCartItems) {
                        try {
                            await cartStore.removeFromCart(parseInt(currentUserId), cartItem.productId);
                        } catch (error) {
                            console.error(`从购物车删除商品 ${cartItem.productId} 失败:`, error);
                            // 继续删除其他购物车项目，不中断整个过程
                        }
                    }
                }
            } catch (error) {
                console.error('删除商品失败:', error);
                throw error;
            }
        },
    },
});