<template>
  <div class="cart-container">
    <!-- 页面头部 -->
    <div class="cart-header">
      <h2>
        <el-icon><ShoppingCart /></el-icon>
        我的购物车
      </h2>
      <div class="header-actions">
        <el-button 
          v-if="items.length > 0" 
          type="danger" 
          size="small" 
          @click="handleClearCart"
          :loading="loading"
        >
          清空购物车
        </el-button>
        <el-button 
          type="primary" 
          size="small" 
          @click="handleRefresh"
          :loading="loading"
        >
          刷新
        </el-button>
      </div>
    </div>

    <!-- 购物车为空时显示 -->
    <div v-if="!loading && items.length === 0" class="empty-cart">
      <el-empty description="购物车是空的">
        <el-button type="primary" @click="$router.push('/product')">
          去购物
        </el-button>
      </el-empty>
    </div>

    <!-- 购物车商品列表 -->
    <div v-else-if="!loading" class="cart-content">
      <!-- 商品列表 -->
      <div class="cart-items">
        <el-card v-for="item in items" :key="item.productId" class="cart-item">
          <div class="item-content">
            <!-- 商品信息 -->
            <div class="item-info">
              <h3 class="product-name">{{ item.productName }}</h3>
              <p class="product-description">{{ item.productDescription || '暂无描述' }}</p>
              <div class="product-price">
                <span class="price-label">单价：</span>
                <span class="price-value">¥{{ (item.productPrice || 0).toFixed(2) }}</span>
              </div>
            </div>

            <!-- 数量控制 -->
            <div class="item-quantity">
              <el-input-number
                v-model="item.quantity"
                :min="1"
                :max="99"
                size="small"
                @change="(value) => handleQuantityChange(item.productId, value)"
                :disabled="loading"
              />
            </div>

            <!-- 小计 -->
            <div class="item-subtotal">
              <span class="subtotal-label">小计：</span>
              <span class="subtotal-value">
                ¥{{ ((item.productPrice || 0) * (item.quantity || 0)).toFixed(2) }}
              </span>
            </div>

            <!-- 操作按钮 -->
            <div class="item-actions">
              <el-button 
                type="danger" 
                size="small" 
                @click="handleRemoveItem(item.productId)"
                :disabled="loading"
              >
                删除
              </el-button>
            </div>
          </div>
        </el-card>
      </div>

      <!-- 购物车汇总 -->
      <div class="cart-summary">
        <el-card class="summary-card">
          <div class="summary-content">
            <div class="summary-info">
              <div class="summary-item">
                <span class="label">商品数量：</span>
                <span class="value">{{ totalItems }} 件</span>
              </div>
              <div class="summary-item">
                <span class="label">总计：</span>
                <span class="value total-price">{{ formattedTotalPrice }}</span>
              </div>
            </div>
            <div class="summary-actions">
              <el-button 
                type="primary" 
                size="large" 
                @click="handleCheckout"
                :disabled="loading || items.length === 0"
              >
                去结算
              </el-button>
            </div>
          </div>
        </el-card>
      </div>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="loading-container">
      <el-skeleton :rows="5" animated />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useCartStore } from '@/store/cart';
import { ElMessage, ElMessageBox } from 'element-plus';
import { ShoppingCart } from '@element-plus/icons-vue';

// 获取当前用户ID（这里假设从某个地方获取，实际项目中可能从用户状态管理中获取）
const currentUserId = ref(1); // 临时硬编码，实际应该从用户状态获取

// 购物车store
const cartStore = useCartStore();

// 计算属性
const items = computed(() => cartStore.items);
const loading = computed(() => cartStore.loading);
const totalItems = computed(() => cartStore.totalItems);
const totalPrice = computed(() => cartStore.totalPrice);
const formattedTotalPrice = computed(() => cartStore.formattedTotalPrice);

// 页面加载时获取购物车数据
onMounted(() => {
  loadCartData();
});

// 加载购物车数据
const loadCartData = async () => {
  try {
    await cartStore.fetchUserCart(currentUserId.value);
  } catch (error) {
    ElMessage.error('获取购物车数据失败');
  }
};

// 处理数量变化
const handleQuantityChange = async (productId, newQuantity) => {
  try {
    await cartStore.updateQuantity(currentUserId.value, productId, newQuantity);
    ElMessage.success('数量更新成功');
  } catch (error) {
    ElMessage.error('更新数量失败');
    // 恢复原始数据
    await loadCartData();
  }
};

// 处理移除商品
const handleRemoveItem = async (productId) => {
  try {
    await ElMessageBox.confirm(
      '确定要从购物车中移除这个商品吗？',
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    );

    await cartStore.removeFromCart(currentUserId.value, productId);
    ElMessage.success('商品已移除');
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('移除商品失败');
    }
  }
};

// 处理清空购物车
const handleClearCart = async () => {
  try {
    await ElMessageBox.confirm(
      '确定要清空购物车吗？此操作不可恢复。',
      '确认清空',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    );

    await cartStore.clearCart(currentUserId.value);
    ElMessage.success('购物车已清空');
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('清空购物车失败');
    }
  }
};

// 处理刷新
const handleRefresh = () => {
  loadCartData();
};

// 处理结算
const handleCheckout = () => {
  ElMessage.info('结算功能待实现');
  // 这里可以跳转到结算页面
  // $router.push('/checkout');
};
</script>

<style scoped>
.cart-container {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.cart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 2px solid #f0f0f0;
}

.cart-header h2 {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  color: #333;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.empty-cart {
  text-align: center;
  padding: 60px 0;
}

.cart-content {
  display: grid;
  grid-template-columns: 1fr 300px;
  gap: 20px;
}

.cart-items {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.cart-item {
  margin: 0;
}

.item-content {
  display: grid;
  grid-template-columns: 1fr 120px 120px 80px;
  gap: 15px;
  align-items: center;
}

.item-info {
  min-width: 0;
}

.product-name {
  margin: 0 0 8px 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.product-description {
  margin: 0 0 8px 0;
  font-size: 14px;
  color: #666;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.product-price {
  font-size: 14px;
}

.price-label {
  color: #666;
}

.price-value {
  color: #e74c3c;
  font-weight: 600;
  font-size: 16px;
}

.item-quantity {
  display: flex;
  justify-content: center;
}

.item-subtotal {
  text-align: right;
}

.subtotal-label {
  display: block;
  font-size: 12px;
  color: #666;
  margin-bottom: 4px;
}

.subtotal-value {
  font-size: 16px;
  font-weight: 600;
  color: #e74c3c;
}

.item-actions {
  display: flex;
  justify-content: center;
}

.cart-summary {
  position: sticky;
  top: 20px;
  height: fit-content;
}

.summary-card {
  margin: 0;
}

.summary-content {
  padding: 20px;
}

.summary-info {
  margin-bottom: 20px;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  font-size: 14px;
}

.summary-item .label {
  color: #666;
}

.summary-item .value {
  font-weight: 600;
  color: #333;
}

.total-price {
  font-size: 18px;
  color: #e74c3c;
}

.summary-actions {
  text-align: center;
}

.loading-container {
  padding: 20px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .cart-content {
    grid-template-columns: 1fr;
  }
  
  .cart-summary {
    position: static;
  }
  
  .item-content {
    grid-template-columns: 1fr;
    grid-template-rows: auto auto auto;
    gap: 10px;
  }
  
  .item-info {
    grid-row: 1;
  }
  
  .item-quantity {
    grid-row: 2;
    justify-content: flex-start;
  }
  
  .item-subtotal {
    grid-row: 3;
    text-align: left;
  }
  
  .item-actions {
    grid-row: 4;
  }
}
</style>