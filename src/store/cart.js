// src/store/cart.js
import { defineStore } from 'pinia';
import cartApi from '@/api/cart';

export const useCartStore = defineStore('cart', {
  state: () => ({
    items: [], // 购物车商品列表
    loading: false,
    error: null
  }),

  getters: {
    // 计算购物车商品总数
    totalItems: (state) => {
      return state.items.reduce((total, item) => total + (item.quantity || 0), 0);
    },

    // 计算购物车总价
    totalPrice: (state) => {
      return state.items.reduce((total, item) => {
        const price = item.productPrice || 0;
        const quantity = item.quantity || 0;
        return total + (price * quantity);
      }, 0);
    },

    // 格式化总价显示
    formattedTotalPrice: (state) => {
      const total = state.items.reduce((total, item) => {
        const price = item.productPrice || 0;
        const quantity = item.quantity || 0;
        return total + (price * quantity);
      }, 0);
      return `¥${total.toFixed(2)}`;
    },

    // 检查商品是否在购物车中
    isInCart: (state) => (productId) => {
      return state.items.some(item => item.productId === productId);
    },

    // 获取购物车中商品的数量
    getItemQuantity: (state) => (productId) => {
      const item = state.items.find(item => item.productId === productId);
      return item ? (item.quantity || 0) : 0;
    }
  },

  actions: {
    // 获取用户购物车数据（使用带商品详情的接口）
    async fetchUserCart(userId) {
      this.loading = true;
      this.error = null;
      
      try {
        const response = await cartApi.getUserCartWithProduct(userId);
        this.items = response || [];
      } catch (error) {
        this.error = error.message || '获取购物车数据失败';
        console.error('获取购物车数据失败:', error);
        throw error;
      } finally {
        this.loading = false;
      }
    },

    // 添加商品到购物车
    async addToCart(userId, productId, quantity = 1) {
      this.loading = true;
      this.error = null;
      
      try {
        await cartApi.addToCart(userId, productId, quantity);
        // 重新获取购物车数据
        await this.fetchUserCart(userId);
      } catch (error) {
        this.error = error.message || '添加到购物车失败';
        console.error('添加到购物车失败:', error);
        throw error;
      } finally {
        this.loading = false;
      }
    },

    // 更新购物车商品数量
    async updateQuantity(userId, productId, quantity) {
      if (quantity <= 0) {
        // 如果数量为0或负数，则移除商品
        return this.removeFromCart(userId, productId);
      }

      this.loading = true;
      this.error = null;
      
      try {
        await cartApi.updateCartItem(userId, productId, quantity);
        // 重新获取购物车数据
        await this.fetchUserCart(userId);
      } catch (error) {
        this.error = error.message || '更新购物车失败';
        console.error('更新购物车失败:', error);
        throw error;
      } finally {
        this.loading = false;
      }
    },

    // 从购物车移除商品
    async removeFromCart(userId, productId) {
      this.loading = true;
      this.error = null;
      
      try {
        await cartApi.removeFromCart(userId, productId);
        // 重新获取购物车数据
        await this.fetchUserCart(userId);
      } catch (error) {
        this.error = error.message || '移除商品失败';
        console.error('移除商品失败:', error);
        throw error;
      } finally {
        this.loading = false;
      }
    },

    // 清空购物车
    async clearCart(userId) {
      this.loading = true;
      this.error = null;
      
      try {
        await cartApi.clearCart(userId);
        this.items = [];
      } catch (error) {
        this.error = error.message || '清空购物车失败';
        console.error('清空购物车失败:', error);
        throw error;
      } finally {
        this.loading = false;
      }
    },

    // 增加商品数量
    async increaseQuantity(userId, productId) {
      const currentQuantity = this.getItemQuantity(productId);
      await this.updateQuantity(userId, productId, currentQuantity + 1);
    },

    // 减少商品数量
    async decreaseQuantity(userId, productId) {
      const currentQuantity = this.getItemQuantity(productId);
      if (currentQuantity > 1) {
        await this.updateQuantity(userId, productId, currentQuantity - 1);
      } else {
        // 如果数量为1，则移除商品
        await this.removeFromCart(userId, productId);
      }
    },

    // 清空错误状态
    clearError() {
      this.error = null;
    }
  }
});