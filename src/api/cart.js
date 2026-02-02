// src/api/cart.js
import api from './index';

const cartApi = {
  // 添加商品到购物车
  addToCart: (userId, productId, quantity) => {
    return api.post('/cart', {
      userId,
      productId,
      quantity
    });
  },

  // 获取用户的购物车项目（仅购物车信息）
  getUserCart: (userId) => {
    return api.get(`/cart/user/${userId}`);
  },

  // 获取用户的购物车项目及商品详细信息
  getUserCartWithProduct: (userId) => {
    return api.get(`/cart/user/${userId}/with-product`);
  },

  // 更新购物车中商品的数量
  updateCartItem: (userId, productId, quantity) => {
    return api.put('/cart', {
      userId,
      productId,
      quantity
    });
  },

  // 从购物车中移除商品
  removeFromCart: (userId, productId) => {
    return api.delete(`/cart?userId=${userId}&productId=${productId}`);
  },

  // 清空用户购物车
  clearCart: (userId) => {
    return api.delete(`/cart/user/${userId}`);
  }
};

export default cartApi;