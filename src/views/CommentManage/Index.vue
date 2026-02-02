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
        <h1>评论管理系统</h1>
        <div>
          <span class="user-info">欢迎，{{ username }}</span>
          <el-button type="danger" @click="handleLogout">登出</el-button>
        </div>
      </el-header>
      <el-main>
        <div v-if="viewMode === 'product' && selectedProductId">
          <h3>商品ID: {{ selectedProductId }} 的评论</h3>
          <el-button type="primary" @click="openAddDialog">添加评论</el-button>
          <div v-if="filteredComments.length === 0" class="empty-state">
            <div class="empty-icon">📝</div>
            <p class="empty-text">当前无评论</p>
            <p class="empty-description">
              该商品还没有收到任何评论，您可以添加第一条评论。
            </p>
          </div>
          <el-table v-else :data="filteredComments" style="width: 100%; margin-top: 20px;">
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column prop="content" label="评论内容" />
            <el-table-column prop="userId" label="用户ID" />
            <el-table-column label="用户名">
              <template #default="scope">
                {{ getUserNameById(scope.row.userId) }}
              </template>
            </el-table-column>
            <el-table-column prop="productId" label="商品ID" />
            <el-table-column label="商品名称">
              <template #default="scope">
                {{ getProductNameById(scope.row.productId) }}
              </template>
            </el-table-column>
            <el-table-column prop="createTime" label="创建时间" />
            <el-table-column label="操作" width="200">
              <template #default="scope">
                <el-button
                    size="small"
                    @click="openEditDialog(scope.row)"
                    :disabled="!canEditComment(scope.row.userId)"
                >编辑</el-button>
                <el-button
                    size="small"
                    type="danger"
                    @click="deleteComment(scope.row.id)"
                    :disabled="!canEditComment(scope.row.userId)"
                >删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
        <div v-else-if="viewMode === 'user'">
          <h3>{{ isAdminUser ? '所有商品的评论' : '我的商品的评论' }}</h3>
          <div v-if="groupedComments.length === 0" class="empty-state">
            <div class="empty-icon">📝</div>
            <p class="empty-text">当前无评论</p>
            <p class="empty-description" v-if="!isAdminUser">
              您的商品还没有收到任何评论，当用户对您的商品进行评价后会在这里显示。
            </p>
            <p class="empty-description" v-else>
              系统中暂时没有任何评论数据。
            </p>
          </div>
          <div v-else v-for="group in groupedComments" :key="group.productId" class="comment-group">
            <h4>商品ID: {{ group.productId }} ({{ getProductNameById(group.productId) }})</h4>
            <el-table :data="group.comments" style="width: 100%; margin-top: 10px;">
              <el-table-column prop="id" label="ID" width="80" />
              <el-table-column prop="content" label="评论内容" />
              <el-table-column prop="userId" label="用户ID" />
              <el-table-column label="用户名">
                <template #default="scope">
                  {{ getUserNameById(scope.row.userId) }}
                </template>
              </el-table-column>
              <el-table-column prop="createTime" label="创建时间" />
              <el-table-column label="操作" width="200">
                <template #default="scope">
                  <el-button
                      size="small"
                      @click="openEditDialog(scope.row)"
                      :disabled="!canEditComment(scope.row.userId)"
                  >编辑</el-button>
                  <el-button
                      size="small"
                      type="danger"
                      @click="deleteComment(scope.row.id)"
                      :disabled="!canEditComment(scope.row.userId)"
                  >删除</el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
        <div v-else>
          <p>加载中...</p>
        </div>
      </el-main>
    </el-container>
  </el-container>

  <!-- 添加/编辑评论弹窗 -->
  <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑评论' : '添加评论'"
      width="500px"
  >
    <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="100px"
    >
      <el-form-item label="评论内容" prop="content">
        <el-input v-model="form.content" type="textarea" />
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
      
      <!-- 显示商品信息（只读） -->
      <el-form-item label="商品" v-if="isEdit">
        <el-input v-model="currentProductLabel" disabled />
      </el-form-item>
      
      <!-- 添加评论时，管理员可以选择商品 -->
      <el-form-item label="商品" prop="productId" v-if="!isEdit && isAdminUser && viewMode === 'user'">
        <el-select 
          v-model="form.productId" 
          placeholder="请选择商品"
          style="width: 100%"
        >
          <el-option
            v-for="product in productStore.products"
            :key="product.id"
            :label="`${product.id} - ${product.name}`"
            :value="product.id"
          >
            <span style="float: left">{{ product.id }}</span>
            <span style="float: right; color: #8492a6; font-size: 13px">{{ product.name }}</span>
          </el-option>
        </el-select>
      </el-form-item>
      <!-- 添加评论时，商品页面查看评论时，显示当前商品信息 -->
      <el-form-item label="商品" v-if="!isEdit && viewMode === 'product' && selectedProductId">
        <el-input v-model="currentProductLabel" disabled />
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
import { ref, reactive, computed, watch } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useCommentStore } from '@/store/comment';
import { useProductStore } from '@/store/product';
import { useUserStore } from '@/store/user';
import { useRoute, useRouter } from 'vue-router';
import { isAdmin, getUsername, getUserRole, logout } from '@/utils/auth';

const commentStore = useCommentStore();
const productStore = useProductStore();
const userStore = useUserStore();
const route = useRoute();
const router = useRouter();
const formRef = ref(null);
const dialogVisible = ref(false);
const isEdit = ref(false);
const selectedProductId = ref(null);
const viewMode = ref(''); // 'product' 表示查看特定商品的评论, 'user' 表示查看商品的评论

const form = reactive({
  id: '',
  content: '',
  userId: '',
  productId: '',
});

// 用户信息
const userRole = computed(() => getUserRole());
const username = computed(() => getUsername());
const isAdminUser = computed(() => isAdmin());
const currentUserId = computed(() => localStorage.getItem('userId'));

// 当前用户标签（供普通用户显示）
const currentUserLabel = computed(() => {
  return `${currentUserId.value} - ${username.value}`;
});

// 当前商品标签（供商品页面显示）
const currentProductLabel = computed(() => {
  if (isEdit.value && form.productId) {
    const product = productStore.products.find(p => p.id === form.productId);
    if (product) {
      return `${product.id} - ${product.name}`;
    }
  }
  
  if (viewMode.value === 'product' && selectedProductId.value) {
    const product = productStore.products.find(p => p.id === selectedProductId.value);
    if (product) {
      return `${product.id} - ${product.name}`;
    }
  }
  return '';
});

// 获取用户名
const getUserNameById = (userId) => {
  const user = userStore.users.find(u => u.id === userId);
  return user ? user.username : '未知用户';
};

// 获取商品名称
const getProductNameById = (productId) => {
  const product = productStore.products.find(p => p.id === productId);
  return product ? product.name : '未知商品';
};

// 过滤后的评论列表
const filteredComments = computed(() => {
  if (viewMode.value === 'product' && selectedProductId.value) {
    // 显示特定商品的评论
    return commentStore.comments.filter(comment => comment.productId == selectedProductId.value);
  }
  return commentStore.comments;
});

// 按商品ID分组的评论
const groupedComments = computed(() => {
  if (viewMode.value !== 'user') return [];
  
  let commentsToGroup = [];
  
  if (isAdminUser.value) {
    // 管理员查看所有评论
    commentsToGroup = commentStore.comments;
  } else {
    // 普通用户查看自己商品的评论
    const userProductIds = productStore.userProducts.map(product => product.id);
    commentsToGroup = commentStore.comments.filter(comment => 
      userProductIds.includes(comment.productId)
    );
  }
  
  // 按商品ID分组
  const groups = {};
  commentsToGroup.forEach(comment => {
    const productId = comment.productId;
    if (!groups[productId]) {
      groups[productId] = {
        productId: productId,
        comments: []
      };
    }
    groups[productId].comments.push(comment);
  });
  
  // 转换为数组并按商品ID排序
  return Object.values(groups).sort((a, b) => a.productId - b.productId);
});

const rules = {
  content: [{ required: true, message: '请输入评论内容', trigger: 'blur' }],
  userId: [{ required: true, type: 'number', message: '请选择用户', trigger: 'change' }],
  productId: [{ required: true, type: 'number', message: '请选择商品', trigger: 'change' }],
};

// 判断用户是否可以编辑某个评论
const canEditComment = (commentUserId) => {
  // 管理员可以编辑所有评论
  if (isAdminUser.value) {
    return true;
  }
  // 普通用户只能编辑自己的评论
  return parseInt(commentUserId) === parseInt(currentUserId.value);
};

// 监听路由参数变化
watch(
  () => route.query,
  async (newQuery) => {
    // 获取所有评论
    await commentStore.fetchAllComments();
    
    // 获取商品列表
    await productStore.fetchProducts();
    
    if (newQuery.productId) {
      // 通过商品页面查看评论
      viewMode.value = 'product';
      selectedProductId.value = parseInt(newQuery.productId);
    } else {
      // 直接进入评论管理页面
      viewMode.value = 'user';
      selectedProductId.value = null;
      // 如果是普通用户，获取当前用户的所有商品
      if (!isAdminUser.value) {
        await productStore.fetchUserProducts(currentUserId.value);
      }
    }
    
    // 获取用户列表
    await userStore.fetchUsers();
  },
  { immediate: true }
);

// 打开添加弹窗
const openAddDialog = () => {
  isEdit.value = false;
  form.id = '';
  form.content = '';
  
  if (viewMode.value === 'product' && selectedProductId.value) {
    // 通过商品页面查看评论时，自动设置商品ID
    form.productId = selectedProductId.value;
  } else {
    // 查看评论时，需要手动选择商品ID（仅管理员）
    form.productId = '';
  }
  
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
  if (!canEditComment(row.userId)) {
    ElMessage.warning('您没有权限编辑此评论');
    return;
  }
  
  isEdit.value = true;
  form.id = row.id;
  form.content = row.content;
  form.userId = row.userId;
  form.productId = row.productId;
  dialogVisible.value = true;
};

// 提交表单
const submitForm = () => {
  formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        // 确保普通用户不能修改用户ID
        let commentData = { ...form };
        if (!isAdminUser.value) {
          commentData.userId = parseInt(currentUserId.value);
        }
        
        if (isEdit.value) {
          // 再次检查权限
          if (!canEditComment(form.userId)) {
            ElMessage.warning('您没有权限编辑此评论');
            return;
          }
          await commentStore.updateComment(form.id, commentData);
          ElMessage.success('编辑成功');
        } else {
          await commentStore.createComment(commentData);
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

// 删除评论
const deleteComment = (id) => {
  // 获取评论信息以检查权限
  const comment = commentStore.comments.find(c => c.id === id);
  if (!comment || !canEditComment(comment.userId)) {
    ElMessage.warning('您没有权限删除此评论');
    return;
  }
  
  ElMessageBox.confirm(
      '确定要删除该评论吗？',
      '提示',
      {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'warning',
      }
  ).then(async () => {
    try {
      await commentStore.deleteComment(id);
      ElMessage.success('删除成功');
    } catch (error) {
      console.error('删除失败:', error);
      ElMessage.error('删除失败: ' + (error.message || '未知错误'));
    }
  }).catch(() => {
    // 用户取消删除操作
  });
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

/* 标题样式 */
h3 {
  color: #8B5CF6;
  font-size: 20px;
  font-weight: 600;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 2px solid rgba(139, 92, 246, 0.2);
}

h4 {
  color: #A78BFA;
  font-size: 16px;
  font-weight: 500;
  margin-bottom: 15px;
  padding: 10px 15px;
  background: rgba(139, 92, 246, 0.05);
  border-radius: 8px;
  border-left: 4px solid #8B5CF6;
}

/* 按钮样式 */
.el-button {
  border-radius: 12px;
  font-weight: 500;
  transition: all 0.3s ease;
  border: none;
  padding: 12px 24px;
}

.el-button--primary {
  background: linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%);
  box-shadow: 0 4px 15px rgba(139, 92, 246, 0.3);
}

.el-button--primary:hover {
  background: linear-gradient(135deg, #7C3AED 0%, #8B5CF6 100%);
  box-shadow: 0 6px 20px rgba(139, 92, 246, 0.4);
  transform: translateY(-2px);
}

.el-button--info {
  background: linear-gradient(135deg, #A78BFA 0%, #8B5CF6 100%);
  box-shadow: 0 4px 15px rgba(139, 92, 246, 0.3);
}

.el-button--info:hover {
  background: linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%);
  box-shadow: 0 6px 20px rgba(139, 92, 246, 0.4);
  transform: translateY(-2px);
}

.el-button--danger {
  background: linear-gradient(135deg, #EF4444 0%, #DC2626 100%);
  box-shadow: 0 4px 15px rgba(239, 68, 68, 0.3);
}

.el-button--danger:hover {
  background: linear-gradient(135deg, #DC2626 0%, #B91C1C 100%);
  box-shadow: 0 6px 20px rgba(239, 68, 68, 0.4);
  transform: translateY(-2px);
}

/* 表格样式 */
.el-table {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 15px;
  overflow: hidden;
  box-shadow: 0 8px 30px rgba(139, 92, 246, 0.12);
  border: 1px solid rgba(139, 92, 246, 0.1);
  margin-bottom: 20px;
}

.el-table th {
  background: rgba(139, 92, 246, 0.05);
  color: #8B5CF6;
  font-weight: 600;
}

.el-table tr:hover > td {
  background: rgba(139, 92, 246, 0.03);
}

/* 对话框样式 */
.el-dialog {
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
}

.el-dialog__header {
  background: linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%);
  color: white;
  padding: 20px 30px;
  margin: 0;
}

.el-dialog__title {
  color: white;
  font-weight: 600;
  font-size: 18px;
}

.el-dialog__body {
  padding: 30px;
  background: rgba(255, 255, 255, 0.98);
}

.el-dialog__footer {
  padding: 20px 30px;
  background: rgba(249, 250, 251, 0.95);
  border-top: 1px solid rgba(139, 92, 246, 0.1);
}

/* 表单样式 */
.el-form-item__label {
  color: #8B5CF6;
  font-weight: 500;
}

.el-input__wrapper {
  border-radius: 10px;
  border: 1px solid rgba(139, 92, 246, 0.2);
  box-shadow: 0 2px 8px rgba(139, 92, 246, 0.1);
  transition: all 0.3s ease;
}

.el-input__wrapper:hover {
  border-color: rgba(139, 92, 246, 0.3);
  box-shadow: 0 4px 12px rgba(139, 92, 246, 0.15);
}

.el-input__wrapper.is-focus {
  border-color: #8B5CF6;
  box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1);
}

.el-textarea__inner {
  border-radius: 10px;
  border: 1px solid rgba(139, 92, 246, 0.2);
  box-shadow: 0 2px 8px rgba(139, 92, 246, 0.1);
  transition: all 0.3s ease;
}

.el-textarea__inner:hover {
  border-color: rgba(139, 92, 246, 0.3);
  box-shadow: 0 4px 12px rgba(139, 92, 246, 0.15);
}

.el-textarea__inner:focus {
  border-color: #8B5CF6;
  box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1);
}

.el-select .el-input__wrapper {
  cursor: pointer;
}

.el-select-dropdown__item:hover {
  background: rgba(139, 92, 246, 0.1);
  color: #8B5CF6;
}

.el-select-dropdown__item.selected {
  background: rgba(139, 92, 246, 0.15);
  color: #8B5CF6;
  font-weight: 500;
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

/* 操作按钮组样式 */
.el-table .el-button + .el-button {
  margin-left: 8px;
}

/* 评论分组容器样式 */
.el-main > div > div[style*="margin-bottom: 30px;"] {
  background: rgba(255, 255, 255, 0.6);
  border-radius: 15px;
  padding: 20px;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(139, 92, 246, 0.1);
  transition: all 0.3s ease;
}

.el-main > div > div[style*="margin-bottom: 30px;"]:hover {
  box-shadow: 0 8px 25px rgba(139, 92, 246, 0.15);
  border-color: rgba(139, 92, 246, 0.2);
}

/* 加载提示样式 */
p {
  color: #8B5CF6;
  font-size: 16px;
  text-align: center;
  padding: 40px;
  background: rgba(255, 255, 255, 0.6);
  border-radius: 15px;
  backdrop-filter: blur(10px);
}

.comment-group {
  margin-bottom: 30px;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  background-color: #f9f9f9;
  border-radius: 8px;
  margin: 20px 0;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
  opacity: 0.6;
}

.empty-text {
  font-size: 18px;
  color: #666;
  margin-bottom: 12px;
  font-weight: 500;
}

.empty-description {
  font-size: 14px;
  color: #999;
  line-height: 1.6;
  max-width: 400px;
  margin: 0 auto;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .main-content {
    padding: 10px;
  }
  
  .el-table {
    font-size: 12px;
  }
  
  .el-button {
    padding: 5px 8px;
    font-size: 12px;
  }
  
  .empty-state {
    padding: 40px 15px;
  }
  
  .empty-icon {
    font-size: 36px;
  }
  
  .empty-text {
    font-size: 16px;
  }
  
  .empty-description {
    font-size: 13px;
  }
}
</style>