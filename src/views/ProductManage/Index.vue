<!-- src/views/ProductManage/Index.vue -->
<template>
  <el-container class="manage-container">
    <el-aside width="220px">
      <el-menu
          :default-active="$route.path"
          class="menu"
          router
      >
        <el-menu-item index="/products">商品管理</el-menu-item>
        <el-menu-item
          index="/users"
          v-if="isAdminUser"
        >
          用户管理
        </el-menu-item>
        <el-menu-item index="/comments">评论管理</el-menu-item>
      </el-menu>
    </el-aside>
    <el-container>
      <el-header>
        <h1>商品管理系统</h1>
        <div>
          <span class="user-info" style="margin-right: 15px;">欢迎，{{ username }}</span>
          <el-button type="danger" @click="handleLogout">登出</el-button>
        </div>
      </el-header>
      <el-main>
        <el-tabs v-model="activeTab" class="main-tabs">
          <el-tab-pane label="商品管理" name="products">
            <div class="main-header">
              <el-button type="primary" @click="openAddDialog" size="large">
                <el-icon><Plus /></el-icon>
                添加商品
              </el-button>
              <div class="header-controls">
                <div class="search-section">
                  <el-input
                    v-model="searchKeyword"
                    placeholder="搜索商品名称或描述..."
                    prefix-icon="Search"
                    clearable
                    @input="handleSearch"
                    style="width: 300px; margin-right: 15px;"
                  />
                  <el-checkbox
                    v-model="showCurrentUserOnly"
                    @change="handleFilterChange"
                    v-if="!isAdminUser"
                  >
                    只看我的商品
                  </el-checkbox>
                  <el-select
                    v-model="selectedUserFilter"
                    placeholder="筛选用户"
                    clearable
                    @change="handleFilterChange"
                    v-if="isAdminUser"
                    style="width: 150px; margin-left: 10px;"
                  >
                    <el-option label="全部用户" value="" />
                    <el-option
                      v-for="user in userStore.users"
                      :key="user.id"
                      :label="user.username"
                      :value="user.id"
                    />
                  </el-select>
                </div>
                <div class="product-count">
                  共 <span class="count-number">{{ displayProducts.length }}</span> 个商品
                </div>
              </div>
            </div>

            <div class="products-grid">
              <div
                v-for="product in displayProducts"


                :key="product.id"
                class="product-card"
              >
                <div class="card-header">
                  <div class="product-id">#{{ product.id }}</div>
                  <div class="user-badge">
                    <el-icon><User /></el-icon>
                    {{ getUserNameById(product.userId) }}
                  </div>
                </div>

                <div class="card-content">
                  <h3 class="product-name">{{ product.name }}</h3>
                  <p class="product-description">{{ product.description }}</p>
                  <div class="product-price" v-if="product.price !== null && product.price !== undefined">
                    <span class="price-label">价格：</span>
                    <span class="price-value">¥{{ product.price.toFixed(2) }}</span>
                  </div>
                  <div class="product-price" v-else>
                    <span class="price-label">价格：</span>
                    <span class="price-value">未设置</span>
                  </div>
                </div>

                <div class="card-footer">
                  <div class="time-info">
                    <div class="time-item">
                      <el-icon><Clock /></el-icon>
                      <span>创建: {{ formatDate(product.createTime) }}</span>
                    </div>
                    <div class="time-item">
                      <el-icon><Refresh /></el-icon>
                      <span>更新: {{ formatDate(product.updateTime) }}</span>
                    </div>
                  </div>

                  <div class="action-buttons">
                    <el-button
                        size="small"
                        @click="openEditDialog(product)"
                        :disabled="!canEditProduct(product.userId)"
                        type="primary"
                        plain
                    >
                      <el-icon><Edit /></el-icon>
                      编辑
                    </el-button>
                    <el-button
                        size="small"
                        type="danger"
                        @click="deleteProduct(product.id)"
                        :disabled="!canEditProduct(product.userId)"
                        plain
                    >
                      <el-icon><Delete /></el-icon>
                      删除
                    </el-button>
                    <el-button
                        size="small"
                        @click="addToCart(product)"
                        type="success"
                        plain
                        :disabled="product.price === null || product.price === undefined"
                    >
                      <el-icon><ShoppingCart /></el-icon>
                      加入购物车
                    </el-button>
                    <el-button
                        size="small"
                        @click="viewComments(product.id)"
                        type="info"
                        plain
                    >
                      <el-icon><ChatDotRound /></el-icon>
                      评论
                    </el-button>
                  </div>
                </div>
              </div>
            </div>

            <!-- 空状态 -->
            <div v-if="displayProducts.length === 0" class="empty-state">
              <el-icon size="64" color="#ddd"><Box /></el-icon>
              <p>暂无商品数据</p>
              <el-button type="primary" @click="openAddDialog">添加第一个商品</el-button>
            </div>
          </el-tab-pane>

          <el-tab-pane label="购物车" name="cart">
            <!-- 购物车头部 -->
            <div class="cart-header">
              <div class="cart-title">
                <el-icon class="cart-icon"><ShoppingCart /></el-icon>
                <h2>我的购物车</h2>
              </div>
              <div class="cart-summary">
                <div class="cart-count">
                  <el-icon><Goods /></el-icon>
                  <span>{{ cartStore.totalItems }} 件商品</span>
                </div>
                <div class="cart-total">
                  <el-icon><Money /></el-icon>
                  <span>{{ cartStore.formattedTotalPrice }}</span>
                </div>
                <el-button
                  v-if="cartStore.items.length > 0"
                  type="danger"
                  size="small"
                  @click="clearCart"
                  :loading="cartStore.loading"
                  class="clear-btn"
                >
                  <el-icon><Delete /></el-icon>
                  清空购物车
                </el-button>
              </div>
            </div>

            <!-- 加载状态 -->
            <div v-if="cartStore.loading" class="loading-container">
              <div class="loading-animation">
                <div class="loading-spinner"></div>
                <div class="loading-dots">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
              <p class="loading-text">正在加载购物车...</p>
            </div>

            <!-- 空购物车状态 -->
            <div v-else-if="cartStore.items.length === 0" class="empty-cart-modern">
              <div class="empty-illustration">
                <div class="empty-cart-icon">
                  <svg width="120" height="120" viewBox="0 0 24 24" fill="none">
                    <path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49c.08-.14.12-.31.12-.48 0-.55-.45-1-1-1H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z" fill="currentColor"/>
                  </svg>
                </div>
                <div class="empty-particles">
                  <div class="particle"></div>
                  <div class="particle"></div>
                  <div class="particle"></div>
                </div>
              </div>
              <div class="empty-content">
                <h2 class="empty-title">购物车空空如也</h2>
                <p class="empty-description">发现心仪的商品，让购物车充实起来吧！</p>
                <button @click="activeTab = 'products'" class="shop-now-modern">
                  <span class="btn-text">开始购物</span>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" fill="currentColor"/>
                  </svg>
                </button>
              </div>
            </div>

            <!-- 购物车商品列表 -->
            <div v-else class="cart-modern">
              <!-- 购物车头部统计 -->
              <div class="cart-header-modern">
                <div class="header-info">
                  <div class="cart-title">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                      <path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49c.08-.14.12-.31.12-.48 0-.55-.45-1-1-1H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z" fill="currentColor"/>
                    </svg>
                    <span>我的购物车</span>
                  </div>
                  <div class="cart-stats">
                    <span class="item-count">{{ cartStore.totalItems }} 件商品</span>
                    <span class="separator">·</span>
                    <span class="total-preview">{{ cartStore.formattedTotalPrice }}</span>
                  </div>
                </div>
                <button @click="clearCart" class="clear-cart-btn">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" fill="currentColor"/>
                  </svg>
                  清空
                </button>
              </div>

              <!-- 商品列表 -->
              <div class="cart-items-modern">
                <div
                  v-for="(item, index) in cartStore.items"
                  :key="item.productId"
                  class="cart-item-modern"
                  :style="{ '--delay': index * 0.1 + 's' }"
                >
                  <div class="item-card">
                    <div class="item-content">
                      <div class="item-header">
                        <div class="item-info">
                          <h3 class="item-name">{{ item.productName }}</h3>
                          <div class="item-meta">
                            <span class="item-id">#{{ item.productId }}</span>
                            <span class="item-stock" v-if="item.stock !== undefined">
                              库存 {{ item.stock }} 件
                            </span>
                          </div>
                        </div>
                        <div class="item-price-tag">
                          <span class="price-symbol">¥</span>
                          <span class="price-value">{{ item.productPrice?.toFixed(2) }}</span>
                        </div>
                      </div>

                      <p class="item-description">{{ item.productDescription }}</p>

                      <div class="item-controls">
                        <div class="quantity-control">
                          <label class="control-label">数量</label>
                          <div class="quantity-stepper">
                            <button
                              @click="decreaseQuantity(item.productId)"
                              :disabled="item.quantity <= 1"
                              class="stepper-btn minus"
                            >
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                                <path d="M19 13H5v-2h14v2z" fill="currentColor"/>
                              </svg>
                            </button>
                            <div class="quantity-value">
                              <input
                                type="number"
                                :value="item.quantity"
                                @input="handleQuantityInput(item.productId, $event)"
                                min="1"
                                :max="item.stock || 999"
                                class="quantity-input"
                              />
                            </div>
                            <button
                              @click="increaseQuantity(item.productId)"
                              class="stepper-btn plus"
                            >
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                                <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" fill="currentColor"/>
                              </svg>
                            </button>
                          </div>
                        </div>

                        <div class="item-subtotal">
                          <label class="control-label">小计</label>
                          <div class="subtotal-amount">
                            <span class="subtotal-symbol">¥</span>
                            <span class="subtotal-value">{{ ((item.productPrice || 0) * item.quantity).toFixed(2) }}</span>
                          </div>
                        </div>

                        <button
                          @click="removeFromCart(item.productId)"
                          class="remove-item-btn"
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                            <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" fill="currentColor"/>
                          </svg>
                          移除
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- 购物车底部 -->
              <div class="cart-footer-modern">
                <div class="footer-content">
                  <div class="footer-left">
                    <div class="summary-card">
                      <div class="summary-item">
                        <span class="summary-label">商品数量</span>
                        <span class="summary-value">{{ cartStore.totalItems }} 件</span>
                      </div>
                      <div class="summary-divider"></div>
                      <div class="summary-item total">
                        <span class="summary-label">应付总额</span>
                        <div class="total-amount">
                          <span class="currency">¥</span>
                          <span class="amount">{{ cartStore.formattedTotalPrice.replace('¥', '') }}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div class="footer-actions">
                    <button @click="activeTab = 'products'" class="continue-shopping-modern">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                        <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" fill="currentColor"/>
                      </svg>
                      继续购物
                    </button>
                    <button class="checkout-modern">
                      <span class="checkout-text">立即结算</span>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                        <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z" stroke="currentColor" stroke-width="2" fill="none"/>
                        <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2" fill="none"/>
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </el-tab-pane>
        </el-tabs>
      </el-main>
    </el-container>
  </el-container>

  <!-- 添加/编辑商品弹窗 -->
  <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑商品' : '添加商品'"
      width="500px"
  >
    <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="100px"
    >
      <el-form-item label="商品名称" prop="name">
        <el-input v-model="form.name" />
      </el-form-item>
      <el-form-item label="商品描述" prop="description">
        <el-input v-model="form.description" type="textarea" />
      </el-form-item>
      <el-form-item label="商品价格" prop="price">
        <el-input
          v-model.number="form.price"
          type="number"
          placeholder="请输入商品价格（可选）"
          :min="0"
          :step="0.01"
        >
          <template #prepend>¥</template>
        </el-input>
        <div class="form-tip">价格字段为可选，不填写则表示未设置价格</div>
      </el-form-item>
      <!-- 管理员可以选择用户ID -->
      <el-form-item label="用户" prop="userId" v-if="isAdminUser">
        <el-select
          v-model="form.userId"
          placeholder="请选择用户"
          style="width: 100%"
        >
          <el-option
            v-for="user in userStore.users"
            :key="user.id"
            :label="`${user.id} - ${user.username}`"
            :value="user.id"
          >
            <span style="float: left">{{ user.id }}</span>
            <span style="float: right; color: #8492a6; font-size: 13px">{{ user.username }}</span>
          </el-option>
        </el-select>
      </el-form-item>
      <!-- 普通用户显示当前用户信息 -->
      <el-form-item label="用户" v-if="!isAdminUser">
        <el-input v-model="currentUserLabel" disabled />
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm">确认</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import {
  Plus,
  User,
  Edit,
  Delete,
  ChatDotRound,
  Clock,
  Refresh,
  Box,
  ShoppingCart,
  Goods,
  Money,
  Minus,
  ArrowLeft,
  CreditCard,
  Shop
} from '@element-plus/icons-vue';
import { useProductStore } from '@/store/product';
import { useUserStore } from '@/store/user';
import { useCartStore } from '@/store/cart';
import { useRouter } from 'vue-router';
import { isAdmin, getUsername, getUserRole, logout } from '@/utils/auth';

const productStore = useProductStore();
const userStore = useUserStore();
const cartStore = useCartStore();
const router = useRouter();
const formRef = ref(null);
const dialogVisible = ref(false);
const isEdit = ref(false);
const form = reactive({
  id: '',
  name: '',
  description: '',
  userId: '',
  price: null,
});

// 用户信息
const userRole = computed(() => getUserRole());
const username = computed(() => getUsername());
const isAdminUser = computed(() => isAdmin());
const currentUserId = computed(() => localStorage.getItem('userId'));

// 搜索和筛选相关
const searchKeyword = ref('');
const showCurrentUserOnly = ref(false);
const selectedUserFilter = ref('');

// 选项卡状态
const activeTab = ref('products');

// 当前用户标签（供普通用户显示）
const currentUserLabel = computed(() => {
  return `${currentUserId.value} - ${username.value}`;
});

// 计算属性，用于获取筛选后的商品列表
const displayProducts = computed(() => {
  let filteredProducts = productStore.products;

  // 搜索关键词筛选
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase();
    filteredProducts = filteredProducts.filter(product =>
      product.name.toLowerCase().includes(keyword) ||
      product.description.toLowerCase().includes(keyword)
    );
  }

  // 普通用户筛选：只看自己的商品
  if (!isAdminUser.value && showCurrentUserOnly.value) {
    filteredProducts = filteredProducts.filter(product =>
      parseInt(product.userId) === parseInt(currentUserId.value)
    );
  }

  // 管理员筛选：按用户筛选
  if (isAdminUser.value && selectedUserFilter.value) {
    filteredProducts = filteredProducts.filter(product =>
      product.userId === selectedUserFilter.value
    );
  }

  return filteredProducts;
});

const rules = {
  name: [{ required: true, message: '请输入商品名称', trigger: 'blur' }],
  description: [{ required: true, message: '请输入商品描述', trigger: 'blur' }],
  userId: [{ required: true, type: 'number', message: '请选择用户', trigger: 'change' }],
};

// 格式化日期显示
const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleString('zh-CN');
};

// 获取用户名
const getUserNameById = (userId) => {
  const user = userStore.users.find(u => u.id === userId);
  return user ? user.username : '未知用户';
};

// 判断用户是否可以编辑某个商品
const canEditProduct = (productUserId) => {
  // 管理员可以编辑所有商品
  if (isAdminUser.value) {
    return true;
  }
  // 普通用户只能编辑自己的商品
  return parseInt(productUserId) === parseInt(currentUserId.value);
};

// 获取商品列表和用户列表
onMounted(async () => {
  await productStore.fetchProducts();
  await userStore.fetchUsers();
  await loadCartData();
});

// 监听选项卡切换
watch(activeTab, (newTab) => {
  if (newTab === 'cart') {
    loadCartData();
  }
});

// 打开添加弹窗
const openAddDialog = () => {
  isEdit.value = false;
  form.id = '';
  form.name = '';
  form.description = '';
  form.price = null;
  // 普通用户自动设置为当前用户ID
  if (!isAdminUser.value) {
    form.userId = parseInt(currentUserId.value);
  } else {
    form.userId = '';
  }
  dialogVisible.value = true;
};

// 打开编辑弹窗
const openEditDialog = (row) => {
  // 再次检查权限
  if (!canEditProduct(row.userId)) {
    ElMessage.warning('您没有权限编辑此商品');
    return;
  }

  isEdit.value = true;
  form.id = row.id;
  form.name = row.name;
  form.description = row.description;
  form.userId = row.userId;
  form.price = row.price;
  dialogVisible.value = true;
};

// 提交表单
const submitForm = () => {
  formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        // 确保普通用户不能修改用户ID
        let productData = { ...form };
        if (!isAdminUser.value) {
          productData.userId = parseInt(currentUserId.value);
        }

        if (isEdit.value) {
          await productStore.updateProduct(form.id, productData);
          ElMessage.success('编辑成功');
        } else {
          await productStore.createProduct(productData);
          ElMessage.success('添加成功');
        }
        dialogVisible.value = false;
      } catch (error) {
        console.error('操作失败:', error);
        ElMessage.error('操作失败: ' + (error.message || '未知错误'));
      }
    }
  });
};

// 删除商品
const deleteProduct = (id) => {
  // 获取商品信息以检查权限
  const product = productStore.products.find(p => p.id === id);
  if (!product || !canEditProduct(product.userId)) {
    ElMessage.warning('您没有权限删除此商品');
    return;
  }

  ElMessageBox.confirm(
      '确定要删除该商品吗？',
      '提示',
      {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'warning',
      }
  ).then(async () => {
    try {
      await productStore.deleteProduct(id);
      ElMessage.success('删除成功');
    } catch (error) {
      console.error('删除失败:', error);
      ElMessage.error('删除失败: ' + (error.message || '未知错误'));
    }
  }).catch(() => {
    // 用户取消删除操作
  });
};

// 查看商品评论
const viewComments = (productId) => {
  router.push({
    path: '/comments',
    query: { productId },
  });
};

// 搜索处理函数
const handleSearch = () => {
  // 搜索逻辑已在computed属性中处理
};

// 筛选变化处理函数
const handleFilterChange = () => {
  // 筛选逻辑已在computed属性中处理
};

// 加入购物车功能
const addToCart = async (product) => {
  // 检查商品是否有价格
  if (product.price === null || product.price === undefined) {
    ElMessage.warning('该商品未设置价格，无法加入购物车');
    return;
  }

  try {
    await cartStore.addToCart(parseInt(currentUserId.value), product.id, 1);
    ElMessage.success(`${product.name} 已加入购物车`);
  } catch (error) {
    console.error('加入购物车失败:', error);
    ElMessage.error('加入购物车失败: ' + (error.message || '未知错误'));
  }
};

// 购物车相关方法
const loadCartData = async () => {
  if (currentUserId.value) {
    try {
      await cartStore.fetchUserCart(parseInt(currentUserId.value));
      // 标记动画已完成，避免重复动画
      setTimeout(() => {
        const cartItems = document.querySelectorAll('.cart-item');
        cartItems.forEach(item => {
          item.classList.add('cart-item-animated');
        });
      }, 1000);
    } catch (error) {
      console.error('加载购物车数据失败:', error);
    }
  }
};

const increaseQuantity = async (productId) => {
  try {
    await cartStore.increaseQuantity(parseInt(currentUserId.value), productId);
  } catch (error) {
    console.error('增加数量失败:', error);
    ElMessage.error('操作失败: ' + (error.message || '未知错误'));
  }
};

const handleQuantityInput = async (productId, event) => {
  const newQuantity = parseInt(event.target.value);
  if (isNaN(newQuantity) || newQuantity < 1) {
    event.target.value = 1;
    return;
  }

  try {
    // 获取当前商品信息
    const item = cartStore.items.find(item => item.productId === productId);
    if (item && newQuantity !== item.quantity) {
      // 如果数量不同，更新购物车
      await cartStore.updateQuantity(parseInt(currentUserId.value), productId, newQuantity);
    }
  } catch (error) {
    console.error('更新数量失败:', error);
    ElMessage.error('操作失败: ' + (error.message || '未知错误'));
    // 恢复原值
    const item = cartStore.items.find(item => item.productId === productId);
    if (item) {
      event.target.value = item.quantity;
    }
  }
};

const decreaseQuantity = async (productId) => {
  try {
    await cartStore.decreaseQuantity(parseInt(currentUserId.value), productId);
  } catch (error) {
    console.error('减少数量失败:', error);
    ElMessage.error('操作失败: ' + (error.message || '未知错误'));
  }
};

const removeFromCart = async (productId) => {
  try {
    await cartStore.removeFromCart(parseInt(currentUserId.value), productId);
    ElMessage.success('商品已从购物车移除');
  } catch (error) {
    console.error('移除商品失败:', error);
    ElMessage.error('操作失败: ' + (error.message || '未知错误'));
  }
};

const clearCart = async () => {
  try {
    await ElMessageBox.confirm(
      '确定要清空购物车吗？此操作不可恢复。',
      '提示',
      {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'warning',
      }
    );

    await cartStore.clearCart(parseInt(currentUserId.value));
    ElMessage.success('购物车已清空');
  } catch (error) {
    if (error !== 'cancel') {
      console.error('清空购物车失败:', error);
      ElMessage.error('操作失败: ' + (error.message || '未知错误'));
    }
  }
};

// 登出功能
const handleLogout = () => {
  ElMessageBox.confirm(
    '确定要退出登录吗？',
    '提示',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(() => {
    // 清除认证状态
    logout();
    // 跳转到登录页
    router.push('/login');
    ElMessage.success('已退出登录');
  }).catch(() => {
    // 用户取消登出
  });
};
</script>

<style scoped>
.manage-container {
  height: 100vh;
  background: linear-gradient(135deg, #8B5CF6 0%, #A78BFA 25%, #C4B5FD 50%, #DDD6FE 75%, #EDE9FE 100%);
}

/* 侧边栏样式 */
.el-aside {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-right: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 2px 0 20px rgba(0, 0, 0, 0.1);
}

.menu {
  border-right: none;
  background: transparent;
  padding: 20px 0;
}

.menu .el-menu-item {
  margin: 8px 16px;
  border-radius: 12px;
  transition: all 0.3s ease;
  font-weight: 500;
}

.menu .el-menu-item:hover {
  background: linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%);
  color: white !important;
  transform: translateX(5px);
}

.menu .el-menu-item.is-active {
  background: linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%);
  color: white !important;
  box-shadow: 0 4px 15px rgba(139, 92, 246, 0.4);
}

/* 头部样式 */
.el-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 30px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 2px 20px rgba(0, 0, 0, 0.1);
}

.el-header h1 {
  background: linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  font-size: 28px;
  font-weight: 700;
  margin: 0;
}

.el-header > div {
  display: flex;
  align-items: center;
  font-size: 14px;
  color: #666;
}

/* 主内容区域 */
.el-container {
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  margin: 20px;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
}

.el-main {
  padding: 30px;
  background: transparent;
}

/* 主内容头部 */
.main-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 30px;
  padding: 20px;
  background: rgba(255, 255, 255, 0.6);
  border-radius: 15px;
  backdrop-filter: blur(10px);
}

.header-controls {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 15px;
}

.search-section {
  display: flex;
  align-items: center;
  gap: 10px;
}

.product-count {
  font-size: 16px;
  color: #666;
  font-weight: 500;
}

.count-number {
  color: #8B5CF6;
  font-weight: 700;
  font-size: 18px;
  margin: 0 4px;
}

/* 商品网格布局 */
.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 25px;
  margin-bottom: 30px;
}

/* 商品卡片样式 */
.product-card {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 20px;
  padding: 25px;
  box-shadow: 0 8px 30px rgba(139, 92, 246, 0.12);
  transition: all 0.3s ease;
  border: 1px solid rgba(139, 92, 246, 0.1);
  position: relative;
  overflow: hidden;
}

.product-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%);
  transform: scaleX(0);
  transition: transform 0.3s ease;
}

.product-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 15px 40px rgba(139, 92, 246, 0.2);
  border-color: rgba(139, 92, 246, 0.3);
}

.product-card:hover::before {
  transform: scaleX(1);
}

/* 卡片头部 */
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
}

.product-id {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.5px;
}

.user-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  background: rgba(102, 126, 234, 0.1);
  color: #667eea;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 500;
}

.user-badge .el-icon {
  font-size: 14px;
}

/* 卡片内容 */
.card-content {
  margin-bottom: 20px;
}

.product-name {
  font-size: 20px;
  font-weight: 700;
  color: #1F2937;
  margin: 0 0 12px 0;
  line-height: 1.4;
}

.product-description {
  color: #6B7280;
  font-size: 14px;
  line-height: 1.6;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  min-height: 48px;
}

/* 卡片底部 */
.card-footer {
  border-top: 1px solid rgba(0, 0, 0, 0.05);
  padding-top: 15px;
}

.time-info {
  margin-bottom: 15px;
}

.time-item {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #999;
  font-size: 12px;
  margin-bottom: 6px;
}

.time-item .el-icon {
  font-size: 12px;
}

.time-item:last-child {
  margin-bottom: 0;
}

/* 操作按钮 */
.action-buttons {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.action-buttons .el-button {
  flex: 1;
  min-width: 70px;
  padding: 8px 12px;
  font-size: 12px;
  border-radius: 10px;
  transition: all 0.3s ease;
}

.action-buttons .el-button:hover {
  transform: translateY(-2px);
}

/* 修复禁用按钮样式 */
.action-buttons .el-button:disabled {
  opacity: 0.6 !important;
  cursor: not-allowed !important;
  transform: none !important;
  background-color: #f5f7fa !important;
  border-color: #e4e7ed !important;
  color: #909399 !important;
}

/* 专门针对plain按钮的禁用状态 */
.action-buttons .el-button.is-plain:disabled {
  background-color: #fff !important;
  border-color: #ebeef5 !important;
  color: #c0c4cc !important;
}

.action-buttons .el-button--danger.is-plain:disabled {
  background-color: #fef0f0 !important;
  border-color: #fbc4c4 !important;
  color: #000000 !important;
}

.action-buttons .el-button--primary.is-plain:disabled {
  background-color: #ecf5ff !important;
  border-color: #d9ecff !important;
  color: #b3d8ff !important;
}

.action-buttons .el-button--info.is-plain:disabled {
  background-color: #f4f4f5 !important;
  border-color: #e9e9eb !important;
  color: #bcbec2 !important;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #999;
}

.empty-state p {
  margin: 20px 0 30px 0;
  font-size: 16px;
  color: #666;
}

.empty-state .el-icon {
  margin-bottom: 20px;
}

/* 按钮样式 */
.el-button--primary {
  background: linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%);
  border: none;
  border-radius: 12px;
  padding: 12px 25px;
  font-weight: 600;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(139, 92, 246, 0.3);
  color: #000000 !important;
}

.el-button--primary:hover {
  background: linear-gradient(135deg, #7C3AED 0%, #8B5CF6 100%);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(139, 92, 246, 0.4);
}

.el-button--danger {
  background: linear-gradient(135deg, #F87171 0%, #EF4444 100%);
  border: none;
  border-radius: 12px;
  transition: all 0.3s ease;
  color: #000000 !important;
}

.el-button--danger:hover {
  background: linear-gradient(135deg, #EF4444 0%, #DC2626 100%);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(239, 68, 68, 0.4);
}

.el-button--info {
  background: linear-gradient(135deg, #A78BFA 0%, #8B5CF6 100%);
  border: none;
  border-radius: 12px;
  padding: 12px 25px;
  font-weight: 600;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(139, 92, 246, 0.3);
  color: #000000 !important;
}

.el-button--info:hover {
  background: linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(139, 92, 246, 0.4);
}

.el-button:not(.el-button--primary):not(.el-button--danger):not(.el-button--info) {
  border-radius: 8px;
  transition: all 0.3s ease;
  color: #000000 !important;
}

.el-button:not(.el-button--primary):not(.el-button--danger):not(.el-button--info):hover {
  transform: translateY(-1px);
}

/* 表格样式 - 已移除，改为卡片布局 */

/* 对话框样式 */
.el-dialog {
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
}

.el-dialog__header {
  background: linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%);
  color: #000000;
  padding: 25px 30px;
}

.el-dialog__title {
  font-size: 20px;
  font-weight: 600;
}

.el-dialog__body {
  padding: 30px;
  background: rgba(255, 255, 255, 0.98);
}

.el-dialog__footer {
  padding: 20px 30px;
  background: rgba(248, 249, 250, 0.95);
  border-top: 1px solid rgba(0, 0, 0, 0.05);
}

/* 表单样式 */
.el-form-item__label {
  font-weight: 600;
  color: #333;
}

.el-input__wrapper {
  border-radius: 10px;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.el-input__wrapper:hover {
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.2);
}

.el-input__wrapper.is-focus {
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
  border-color: #667eea;
}

.search-section .el-input__wrapper {
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.95);
  border: 2px solid rgba(139, 92, 246, 0.2);
  box-shadow: 0 4px 15px rgba(139, 92, 246, 0.1);
  transition: all 0.3s ease;
}

.search-section .el-input__wrapper:hover {
  border-color: rgba(139, 92, 246, 0.4);
  box-shadow: 0 6px 20px rgba(139, 92, 246, 0.15);
}

.search-section .el-input__wrapper.is-focus {
  border-color: #8B5CF6;
  box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1);
}

.filter-section .el-checkbox__label {
  color: #374151;
  font-weight: 500;
}

.filter-section .el-checkbox__input.is-checked .el-checkbox__inner {
  background-color: #8B5CF6;
  border-color: #8B5CF6;
}

.filter-section .el-select .el-input__wrapper {
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.95);
  border: 2px solid rgba(139, 92, 246, 0.2);
  box-shadow: 0 4px 15px rgba(139, 92, 246, 0.1);
  transition: all 0.3s ease;
}

.filter-section .el-select .el-input__wrapper:hover {
  border-color: rgba(139, 92, 246, 0.4);
  box-shadow: 0 6px 20px rgba(139, 92, 246, 0.15);
}

.el-textarea__inner {
  border-radius: 10px;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.el-textarea__inner:hover {
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.2);
}

.el-textarea__inner:focus {
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
  border-color: #667eea;
}

.el-select .el-input__wrapper {
  border-radius: 10px;
}

/* 操作按钮组样式 */
.el-table .el-button + .el-button {
  margin-left: 8px;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .products-grid {
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
    gap: 20px;
  }
}

@media (max-width: 768px) {
  .el-aside {
    width: 200px !important;
  }

  .el-header {
    padding: 15px 20px;
  }

  .el-header h1 {
    font-size: 22px;
  }

  .el-main {
    padding: 20px;
  }

  .el-container {
    margin: 10px;
    border-radius: 15px;
  }

  .main-header {
    flex-direction: column;
    gap: 15px;
    align-items: stretch;
  }

  .header-controls {
    align-items: stretch;
  }

  .search-section {
    flex-direction: column;
    gap: 10px;
  }

  .search-section .el-input {
    width: 100% !important;
  }

  .products-grid {
    grid-template-columns: 1fr;
    gap: 15px;
  }

  .product-card {
    padding: 20px;
  }

  .action-buttons {
    flex-direction: column;
  }

  .action-buttons .el-button {
    flex: none;
    width: 100%;
  }
}

@media (max-width: 480px) {
  .el-main {
    padding: 15px;
  }

  .main-header {
    padding: 15px;
  }

  .product-card {
    padding: 15px;
  }

  .card-header {
    flex-direction: column;
    gap: 10px;
    align-items: flex-start;
  }

  .product-name {
    font-size: 18px;
  }

  .product-description {
    font-size: 13px;
  }
}

/* 动画效果 */
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.el-main > * {
  animation: fadeIn 0.6s ease-out;
}

/* 用户信息样式 */
.user-info {
  background: linear-gradient(135deg, rgba(139, 92, 246, 0.15), rgba(167, 139, 250, 0.15));
  padding: 10px 20px;
  border-radius: 25px;
  font-weight: 600;
  color: #8B5CF6;
  border: 2px solid rgba(139, 92, 246, 0.2);
  box-shadow: 0 4px 15px rgba(139, 92, 246, 0.1);
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
  margin-right: 15px;
  display: inline-flex;
  align-items: center;
  position: relative;
  overflow: hidden;
}

.user-info::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
  transition: left 0.6s ease;
}

.user-info:hover {
  background: linear-gradient(135deg, rgba(139, 92, 246, 0.25), rgba(167, 139, 250, 0.25));
  border-color: rgba(139, 92, 246, 0.4);
  box-shadow: 0 6px 20px rgba(139, 92, 246, 0.2);
  transform: translateY(-2px);
}

.user-info:hover::before {
  left: 100%;
}

/* 价格显示样式 */
.product-price {
  margin-top: 12px;
  padding: 8px 12px;
  background: linear-gradient(135deg, #f0f9ff, #e0f2fe);
  border-radius: 8px;
  border-left: 4px solid #3b82f6;
  display: flex;
  align-items: center;
  gap: 8px;
}

.price-label {
  font-size: 14px;
  color: #64748b;
  font-weight: 500;
}

.price-value {
  font-size: 16px;
  color: #1e40af;
  font-weight: 700;
}

/* 表单提示样式 */
.form-tip {
  font-size: 12px;
  color: #6b7280;
  margin-top: 4px;
  line-height: 1.4;
}

/* 价格输入框样式 */
.el-input-number {
  width: 100%;
}

.el-input__wrapper {
  border-radius: 10px;
}

/* 选项卡样式 */
.el-tabs {
  background: rgba(255, 255, 255, 0.98);
  border-radius: 20px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(20px);
  overflow: hidden;
}

.el-tabs__header {
  margin: 0;
  background: linear-gradient(135deg, rgba(139, 92, 246, 0.1), rgba(167, 139, 250, 0.1));
  border-bottom: 2px solid rgba(139, 92, 246, 0.2);
  padding: 0 20px;
}

.el-tabs__nav-wrap {
  padding: 15px 0;
}

.el-tabs__item {
  color: #6b7280;
  font-weight: 600;
  font-size: 16px;
  padding: 0 25px;
  height: 50px;
  line-height: 50px;
  border-radius: 12px 12px 0 0;
  transition: all 0.3s ease;
  margin-right: 10px;
}

.el-tabs__item:hover {
  color: #8B5CF6;
  background: rgba(139, 92, 246, 0.1);
}

.el-tabs__item.is-active {
  color: #8B5CF6;
  background: rgba(255, 255, 255, 0.95);
  border-bottom: 3px solid #8B5CF6;
  box-shadow: 0 2px 8px rgba(139, 92, 246, 0.2);
}

.el-tabs__content {
  padding: 30px;
}

/* 购物车样式 - 全新设计 */
.cart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  padding: 25px 30px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 20px;
  box-shadow: 0 10px 30px rgba(102, 126, 234, 0.3);
  position: relative;
  overflow: hidden;
}

.cart-header::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(45deg, rgba(255, 255, 255, 0.1), transparent);
  pointer-events: none;
}

.cart-title {
  font-size: 28px;
  font-weight: 800;
  color: white;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 15px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.cart-title .el-icon {
  font-size: 32px;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2));
}

.cart-summary {
  display: flex;
  align-items: center;
  gap: 20px;
}

.cart-count, .cart-total {
  padding: 12px 20px;
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  color: white;
  border-radius: 25px;
  font-size: 15px;
  font-weight: 700;
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.cart-count:hover, .cart-total:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
}

.cart-items {
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-bottom: 30px;
}

.cart-item {
  display: flex;
  align-items: center;
  padding: 25px;
  background: white;
  border-radius: 20px;
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.08);
  border: 1px solid rgba(139, 92, 246, 0.08);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
}

.cart-item::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(139, 92, 246, 0.03), transparent);
  transition: left 0.8s ease;
  pointer-events: none;
  z-index: 0;
}

.cart-item > * {
  position: relative;
  z-index: 1;
}

.cart-item:hover {
  transform: translateY(-5px) scale(1.02);
  box-shadow: 0 15px 40px rgba(139, 92, 246, 0.15);
  border-color: rgba(139, 92, 246, 0.2);
}

.cart-item:hover::before {
  left: 100%;
}

/* 禁用可能导致闪烁的过渡效果 */
.cart-item * {
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.cart-item-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.cart-item-name {
  font-size: 18px;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 5px;
  line-height: 1.3;
}

.cart-item-meta {
  display: flex;
  gap: 15px;
  font-size: 13px;
  color: #6b7280;
}

.cart-item-meta span {
  display: flex;
  align-items: center;
  gap: 5px;
}

.cart-item-meta .el-icon {
  font-size: 14px;
  color: #9ca3af;
}

.cart-item-price {
  font-size: 20px;
  font-weight: 800;
  color: #10b981;
  margin-top: 8px;
  padding: 8px 12px;
  background: linear-gradient(135deg, #d1fae5, #a7f3d0);
  border-radius: 10px;
  border-left: 4px solid #10b981;
  display: inline-block;
}

.cart-item-actions {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 15px;
}

.quantity-controls {
  display: flex;
  align-items: center;
  gap: 8px;
  background: linear-gradient(135deg, #f8fafc, #f1f5f9);
  border-radius: 12px;
  padding: 6px;
  border: 1px solid rgba(139, 92, 246, 0.15);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.quantity-controls .el-button {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  font-weight: 700;
  background: white;
  border: 1px solid rgba(139, 92, 246, 0.2);
  color: #8B5CF6;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.quantity-controls .el-button:hover {
  background: linear-gradient(135deg, #8B5CF6, #A78BFA);
  color: white;
  transform: scale(1.1) rotate(5deg);
  box-shadow: 0 4px 12px rgba(139, 92, 246, 0.3);
}

.quantity-controls .el-button:active {
  transform: scale(0.95);
}

.quantity-display {
  min-width: 50px;
  text-align: center;
  font-weight: 700;
  color: #1f2937;
  font-size: 18px;
  padding: 8px 12px;
  background: white;
  border-radius: 8px;
  border: 1px solid rgba(139, 92, 246, 0.1);
}

.cart-item-remove {
  background: linear-gradient(135deg, #ef4444, #f87171);
  color: white;
  border: none;
  border-radius: 10px;
  padding: 10px 16px;
  font-size: 14px;
  font-weight: 700;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 4px 12px rgba(239, 68, 68, 0.2);
  display: flex;
  align-items: center;
  gap: 6px;
}

.cart-item-remove:hover {
  background: linear-gradient(135deg, #dc2626, #ef4444);
  transform: translateY(-3px) scale(1.05);
  box-shadow: 0 6px 20px rgba(239, 68, 68, 0.4);
}

.cart-item-remove:active {
  transform: translateY(-1px) scale(0.98);
}

.cart-empty {
  text-align: center;
  padding: 80px 20px;
  color: #6b7280;
  background: linear-gradient(135deg, #f9fafb, #f3f4f6);
  border-radius: 20px;
  border: 2px dashed #d1d5db;
  margin: 20px 0;
}

.cart-empty .el-icon {
  font-size: 80px;
  color: #d1d5db;
  margin-bottom: 20px;
  opacity: 0.6;
}

.cart-empty h3 {
  font-size: 24px;
  font-weight: 700;
  color: #374151;
  margin: 0 0 10px 0;
}

.cart-empty p {
  font-size: 16px;
  color: #6b7280;
  margin: 0;
}

.cart-footer {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 20px;
  padding: 30px;
  box-shadow: 0 10px 30px rgba(102, 126, 234, 0.3);
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: relative;
  overflow: hidden;
}

.cart-footer::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(45deg, rgba(255, 255, 255, 0.1), transparent);
  pointer-events: none;
}

.cart-footer-left {
  display: flex;
  align-items: center;
  gap: 20px;
}

.cart-total-price {
  color: white;
  font-size: 18px;
  font-weight: 600;
}

.cart-total-price span {
  font-size: 28px;
  font-weight: 800;
  margin-left: 8px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.cart-footer-actions {
  display: flex;
  gap: 15px;
}

.clear-cart-btn {
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 12px;
  padding: 12px 24px;
  font-size: 15px;
  font-weight: 600;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

.clear-cart-btn:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
}

.checkout-btn {
  background: linear-gradient(135deg, #10b981, #34d399);
  color: white;
  border: none;
  border-radius: 12px;
  padding: 14px 32px;
  font-size: 16px;
  font-weight: 700;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 6px 20px rgba(16, 185, 129, 0.3);
  display: flex;
  align-items: center;
  gap: 8px;
}

.checkout-btn:hover {
  background: linear-gradient(135deg, #059669, #10b981);
  transform: translateY(-3px) scale(1.05);
  box-shadow: 0 8px 25px rgba(16, 185, 129, 0.4);
}

.checkout-btn:active {
  transform: translateY(-1px) scale(0.98);
}

/* 购物车响应式设计 */
@media (max-width: 1200px) {
  .cart-header {
    padding: 20px 25px;
  }

  .cart-title {
    font-size: 24px;
  }

  .cart-item {
    padding: 20px;
  }
}

@media (max-width: 768px) {
  .cart-header {
    flex-direction: column;
    gap: 15px;
    padding: 20px;
    text-align: center;
  }

  .cart-title {
    font-size: 22px;
    justify-content: center;
  }

  .cart-summary {
    justify-content: center;
    flex-wrap: wrap;
  }

  .cart-item {
    flex-direction: column;
    text-align: center;
    padding: 20px 15px;
    gap: 15px;
  }

  .cart-item-info {
    align-items: center;
  }

  .cart-item-actions {
    align-items: center;
    justify-content: center;
    width: 100%;
  }

  .cart-footer {
    flex-direction: column;
    gap: 20px;
    padding: 25px 20px;
    text-align: center;
  }

  .cart-footer-left {
    flex-direction: column;
    gap: 10px;
  }

  .cart-footer-actions {
    flex-direction: column;
    width: 100%;
  }

  .clear-cart-btn,
  .checkout-btn {
    width: 100%;
    justify-content: center;
  }
}

@media (max-width: 480px) {
  .cart-header {
    padding: 15px;
  }

  .cart-title {
    font-size: 20px;
  }

  .cart-item {
    padding: 15px 10px;
  }

  .cart-item-name {
    font-size: 16px;
  }

  .cart-item-price {
    font-size: 18px;
  }

  .quantity-controls {
    gap: 6px;
  }

  .quantity-controls .el-button {
    width: 32px;
    height: 32px;
    font-size: 16px;
  }

  .quantity-display {
    min-width: 40px;
    font-size: 16px;
    padding: 6px 10px;
  }

  .cart-footer {
    padding: 20px 15px;
  }

  .cart-total-price {
    font-size: 16px;
  }

  .cart-total-price span {
    font-size: 24px;
  }

  .cart-empty {
    padding: 60px 15px;
  }

  .cart-empty .el-icon {
    font-size: 60px;
  }

  .cart-empty h3 {
    font-size: 20px;
  }
}

/* 购物车动画效果 */
@keyframes cartItemSlideIn {
  from {
    opacity: 0;
    transform: translateX(-30px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes cartHeaderSlideDown {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes cartFooterSlideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes cartEmptyBounce {
  0%, 20%, 50%, 80%, 100% {
    transform: translateY(0);
  }
  40% {
    transform: translateY(-10px);
  }
  60% {
    transform: translateY(-5px);
  }
}

.cart-header {
  animation: cartHeaderSlideDown 0.6s ease-out;
}

.cart-item {
  animation: cartItemSlideIn 0.5s ease-out;
  animation-fill-mode: both;
}

/* 只在首次加载时应用动画，避免重复触发 */
.cart-item:not(.cart-item-animated) {
  animation: cartItemSlideIn 0.5s ease-out;
  animation-fill-mode: both;
}

.cart-item.cart-item-animated {
  animation: none;
}

.cart-item:not(.cart-item-animated):nth-child(1) { animation-delay: 0.1s; }
.cart-item:not(.cart-item-animated):nth-child(2) { animation-delay: 0.2s; }
.cart-item:not(.cart-item-animated):nth-child(3) { animation-delay: 0.3s; }
.cart-item:not(.cart-item-animated):nth-child(4) { animation-delay: 0.4s; }
.cart-item:not(.cart-item-animated):nth-child(5) { animation-delay: 0.5s; }

.cart-footer {
  animation: cartFooterSlideUp 0.6s ease-out;
}

.cart-empty {
  animation: cartEmptyBounce 1s ease-out;
}

/* 购物车加载动画 */
.cart-loading {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 40px;
}

.cart-loading .el-loading-spinner {
  font-size: 40px;
  color: #8B5CF6;
}

/* 购物车成功提示动画 */
@keyframes cartSuccessPulse {
  0% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.05);
    opacity: 0.8;
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

.cart-success-animation {
  animation: cartSuccessPulse 0.6s ease-in-out;
}

/* ==================== 现代化购物车样式 ==================== */

/* 加载动画 */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border-radius: 20px;
  margin: 20px 0;
}

.loading-animation {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  margin-bottom: 20px;
}

.loading-spinner {
  width: 50px;
  height: 50px;
  border: 4px solid rgba(139, 92, 246, 0.1);
  border-top: 4px solid #8B5CF6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.loading-dots {
  display: flex;
  gap: 8px;
}

.loading-dots span {
  width: 8px;
  height: 8px;
  background: #8B5CF6;
  border-radius: 50%;
  animation: bounce 1.4s ease-in-out infinite both;
}

.loading-dots span:nth-child(1) { animation-delay: -0.32s; }
.loading-dots span:nth-child(2) { animation-delay: -0.16s; }
.loading-dots span:nth-child(3) { animation-delay: 0; }

.loading-text {
  font-size: 16px;
  color: #64748b;
  font-weight: 500;
  margin: 0;
}

/* 空购物车现代化样式 */
.empty-cart-modern {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 80px 20px;
  background: linear-gradient(135deg, #fafbfc 0%, #f8fafc 100%);
  border-radius: 24px;
  margin: 20px 0;
  position: relative;
  overflow: hidden;
}

.empty-cart-modern::before {
  content: '';
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle, rgba(139, 92, 246, 0.05) 0%, transparent 70%);
  animation: rotate 30s linear infinite;
}

.empty-illustration {
  position: relative;
  margin-bottom: 40px;
}

.empty-cart-icon {
  width: 120px;
  height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #f3f4f6, #e5e7eb);
  border-radius: 50%;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  position: relative;
  z-index: 2;
}

.empty-cart-icon svg {
  color: #9ca3af;
}

.empty-particles {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 200px;
  height: 200px;
  pointer-events: none;
}

.particle {
  position: absolute;
  width: 6px;
  height: 6px;
  background: #8B5CF6;
  border-radius: 50%;
  opacity: 0.3;
  animation: float 3s ease-in-out infinite;
}

.particle:nth-child(1) {
  top: 20%;
  left: 20%;
  animation-delay: 0s;
}

.particle:nth-child(2) {
  top: 60%;
  left: 70%;
  animation-delay: 1s;
}

.particle:nth-child(3) {
  top: 80%;
  left: 30%;
  animation-delay: 2s;
}

.empty-content {
  text-align: center;
  position: relative;
  z-index: 2;
}

.empty-title {
  font-size: 28px;
  font-weight: 700;
  color: #1f2937;
  margin: 0 0 12px 0;
  background: linear-gradient(135deg, #8B5CF6, #A78BFA);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.empty-description {
  font-size: 16px;
  color: #6b7280;
  margin: 0 0 30px 0;
  line-height: 1.6;
}

.shop-now-modern {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  background: linear-gradient(135deg, #8B5CF6, #A78BFA);
  color: white;
  border: none;
  border-radius: 12px;
  padding: 14px 28px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 4px 15px rgba(139, 92, 246, 0.3);
  position: relative;
  overflow: hidden;
}

.shop-now-modern::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  transition: left 0.5s;
}

.shop-now-modern:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(139, 92, 246, 0.4);
}

.shop-now-modern:hover::before {
  left: 100%;
}

.shop-now-modern:active {
  transform: translateY(0);
}

/* 现代化购物车主体 */
.cart-modern {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  border-radius: 24px;
  overflow: hidden;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.2);
  margin: 20px 0;
}

/* 购物车头部 */
.cart-header-modern {
  background: linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%);
  padding: 24px 30px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: relative;
  overflow: hidden;
}

.cart-header-modern::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(45deg, rgba(255, 255, 255, 0.1), transparent);
  pointer-events: none;
}

.header-info {
  display: flex;
  align-items: center;
  gap: 20px;
}

.cart-title {
  display: flex;
  align-items: center;
  gap: 12px;
  color: white;
  font-size: 20px;
  font-weight: 700;
}

.cart-title svg {
  width: 28px;
  height: 28px;
  color: rgba(255, 255, 255, 0.9);
}

.cart-stats {
  display: flex;
  align-items: center;
  gap: 8px;
  color: rgba(255, 255, 255, 0.8);
  font-size: 14px;
  font-weight: 500;
}

.separator {
  color: rgba(255, 255, 255, 0.5);
}

.total-preview {
  color: white;
  font-weight: 700;
  font-size: 16px;
}

.clear-cart-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 10px;
  padding: 10px 16px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.clear-cart-btn:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: translateY(-1px);
}

/* 商品列表 */
.cart-items-modern {
  padding: 20px;
  max-height: 600px;
  overflow-y: auto;
}

.cart-items-modern::-webkit-scrollbar {
  width: 6px;
}

.cart-items-modern::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 3px;
}

.cart-items-modern::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 3px;
}

.cart-items-modern::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}

.cart-item-modern {
  margin-bottom: 16px;
  animation: slideInUp 0.5s ease-out;
  animation-fill-mode: both;
  animation-delay: var(--delay);
}

.item-card {
  background: white;
  border-radius: 16px;
  padding: 20px;
  display: flex;
  gap: 20px;
  border: 1px solid #e5e7eb;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.item-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, #8B5CF6, #A78BFA);
  transform: scaleX(0);
  transition: transform 0.3s ease;
}

.item-card:hover {
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.item-card:hover::before {
  transform: scaleX(1);
}

.item-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.item-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.item-info {
  flex: 1;
}

.item-name {
  font-size: 18px;
  font-weight: 700;
  color: #1f2937;
  margin: 0 0 8px 0;
  line-height: 1.3;
}

.item-meta {
  display: flex;
  gap: 16px;
  font-size: 13px;
  color: #6b7280;
}

.item-id {
  font-weight: 600;
  color: #8B5CF6;
}

.item-price-tag {
  display: flex;
  align-items: baseline;
  gap: 2px;
  font-weight: 700;
  color: #1f2937;
}

.price-symbol {
  font-size: 16px;
  color: #6b7280;
}

.price-value {
  font-size: 24px;
  color: #8B5CF6;
}

.item-description {
  color: #6b7280;
  font-size: 14px;
  line-height: 1.5;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.item-controls {
  display: flex;
  align-items: center;
  gap: 24px;
  padding-top: 8px;
}

.quantity-control,
.item-subtotal {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.control-label {
  font-size: 12px;
  color: #6b7280;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.quantity-stepper {
  display: flex;
  align-items: center;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  overflow: hidden;
}

.stepper-btn {
  width: 32px;
  height: 32px;
  border: none;
  background: white;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
  color: #6b7280;
}

.stepper-btn:hover:not(:disabled) {
  background: #8B5CF6;
  color: white;
}

.stepper-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.quantity-value {
  width: 50px;
  text-align: center;
}

.quantity-input {
  width: 100%;
  border: none;
  background: transparent;
  text-align: center;
  font-weight: 600;
  color: #1f2937;
  font-size: 14px;
}

.quantity-input:focus {
  outline: none;
}

.subtotal-amount {
  display: flex;
  align-items: baseline;
  gap: 2px;
  font-weight: 700;
  color: #1f2937;
}

.subtotal-symbol {
  font-size: 14px;
  color: #6b7280;
}

.subtotal-value {
  font-size: 18px;
  color: #8B5CF6;
}

.remove-item-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  background: #fef2f2;
  color: #ef4444;
  border: 1px solid #fecaca;
  border-radius: 8px;
  padding: 8px 12px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.remove-item-btn:hover {
  background: #ef4444;
  color: white;
  border-color: #ef4444;
}

/* 购物车底部 */
.cart-footer-modern {
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  padding: 24px 30px;
  border-top: 1px solid #e5e7eb;
}

.footer-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.summary-card {
  background: white;
  border-radius: 12px;
  padding: 20px 24px;
  border: 1px solid #e5e7eb;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.summary-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.summary-item:last-child {
  margin-bottom: 0;
}

.summary-item:not(.total) {
  font-size: 14px;
  color: #6b7280;
}

.summary-item.total {
  font-size: 18px;
  font-weight: 700;
  color: #1f2937;
  padding-top: 12px;
  border-top: 1px solid #e5e7eb;
}

.summary-divider {
  height: 1px;
  background: #e5e7eb;
  margin: 12px 0;
}

.total-amount {
  display: flex;
  align-items: baseline;
  gap: 4px;
  font-size: 24px;
  font-weight: 800;
  color: #8B5CF6;
}

.currency {
  font-size: 16px;
  color: #6b7280;
}

.footer-actions {
  display: flex;
  gap: 12px;
}

.continue-shopping-modern,
.checkout-modern {
  display: flex;
  align-items: center;
  gap: 8px;
  border-radius: 10px;
  padding: 12px 20px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  border: none;
}

.continue-shopping-modern {
  background: white;
  color: #6b7280;
  border: 1px solid #e5e7eb;
}

.continue-shopping-modern:hover {
  background: #f8fafc;
  border-color: #8B5CF6;
  color: #8B5CF6;
}

.checkout-modern {
  background: linear-gradient(135deg, #8B5CF6, #A78BFA);
  color: white;
  box-shadow: 0 4px 15px rgba(139, 92, 246, 0.3);
}

.checkout-modern:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(139, 92, 246, 0.4);
}

/* 动画 */
@keyframes spin {
  to { transform: rotate(360deg); }
}

@keyframes bounce {
  0%, 80%, 100% {
    transform: scale(0);
  }
  40% {
    transform: scale(1);
  }
}

@keyframes float {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-20px);
  }
}

@keyframes rotate {
  to { transform: rotate(360deg); }
}

@keyframes slideInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .cart-header-modern {
    padding: 20px;
    flex-direction: column;
    gap: 16px;
    align-items: flex-start;
  }

  .header-info {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }

  .item-card {
    flex-direction: column;
    gap: 16px;
  }

  .item-controls {
    flex-wrap: wrap;
    gap: 16px;
  }

  .footer-content {
    flex-direction: column;
    gap: 20px;
  }

  .footer-actions {
    width: 100%;
    flex-direction: column;
  }

  .continue-shopping-modern,
  .checkout-modern {
    width: 100%;
    justify-content: center;
  }
}
</style>
