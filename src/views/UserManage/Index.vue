<template>
  <el-container class="manage-container">
    <el-aside width="220px">
      <el-menu
          :default-active="$route.path"
          class="menu"
          router
      >
        <el-menu-item index="/products">商品管理</el-menu-item>
        <el-menu-item index="/users">用户管理</el-menu-item>
        <el-menu-item index="/comments">评论管理</el-menu-item>
      </el-menu>
    </el-aside>
    <el-container>
      <el-header>
        <h1>用户管理系统</h1>
        <div>
          <span class="user-info">欢迎，{{ username }}</span>
          <el-button type="danger" @click="handleLogout">登出</el-button>
        </div>
      </el-header>
      <el-main>
        <el-button type="primary" @click="openAddDialog">添加用户</el-button>
        <el-table :data="users" style="width: 100%; margin-top: 20px;">
          <el-table-column prop="id" label="ID" width="80" />
          <el-table-column prop="username" label="用户名" />
          <el-table-column prop="role" label="角色" />
          <el-table-column prop="createTime" label="创建时间" />
          <el-table-column label="操作" width="200">
            <template #default="scope">
              <el-button
                  size="small"
                  @click="openEditDialog(scope.row)"
              >编辑</el-button>
              <el-button
                  size="small"
                  type="danger"
                  @click="deleteUser(scope.row.id)"
              >删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-main>
    </el-container>
  </el-container>

  <!-- 添加/编辑用户弹窗 -->
  <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑用户' : '添加用户'"
      width="500px"
  >
    <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="100px"
    >
      <el-form-item label="用户名" prop="username">
        <el-input v-model="form.username" />
      </el-form-item>
      <el-form-item label="密码" prop="password" v-if="!isEdit">
        <el-input v-model="form.password" type="password" />
      </el-form-item>
      <el-form-item label="角色" prop="role">
        <el-input v-model="form.role" />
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
import { ref, reactive, computed, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useUserStore } from '@/store/user';
import { useRouter } from 'vue-router';
import { isAdmin, getUsername, getUserRole, logout } from '@/utils/auth';

// 检查是否是管理员，如果不是则重定向到商品管理页面
import { onBeforeMount } from 'vue';

const router = useRouter();
onBeforeMount(() => {
  if (!isAdmin()) {
    router.push('/products');
  }
});

const userStore = useUserStore();
const formRef = ref(null);
const dialogVisible = ref(false);
const isEdit = ref(false);
const form = reactive({
  id: '',
  username: '',
  password: '',
  role: '',
});

// 用户信息
const userRole = computed(() => getUserRole());
const username = computed(() => getUsername());

const users = computed(() => userStore.users);

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
  role: [{ required: true, message: '请输入角色', trigger: 'blur' }],
};

// 获取用户列表
userStore.fetchUsers();

// 打开添加弹窗
const openAddDialog = () => {
  isEdit.value = false;
  form.id = '';
  form.username = '';
  form.password = '';
  form.role = '';
  dialogVisible.value = true;
};

// 打开编辑弹窗
const openEditDialog = (row) => {
  isEdit.value = true;
  form.id = row.id;
  form.username = row.username;
  form.password = '';
  form.role = row.role;
  dialogVisible.value = true;
};

// 提交表单
const submitForm = () => {
  formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        if (isEdit.value) {
          // 编辑用户
          await userStore.updateUser(form.id, {
            username: form.username,
            role: form.role
          });
          ElMessage.success('编辑成功');
        } else {
          await userStore.createUser(form);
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

// 删除用户
const deleteUser = (id) => {
  ElMessageBox.confirm(
      '确定要删除该用户吗？',
      '提示',
      {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'warning',
      }
  ).then(async () => {
    try {
      await userStore.deleteUser(id);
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
</style>