<template>
  <div class="auth-container">
    <div class="auth-wrapper">
      <div class="auth-card">
        <div class="auth-header">
          <h1 class="auth-title">欢迎光临</h1>
          <p class="auth-subtitle">请登录或注册您的账户</p>
        </div>
        
        <el-tabs v-model="activeTab" class="auth-tabs" @tab-click="handleTabClick">
          <el-tab-pane label="登录" name="login">
            <el-form
                ref="loginFormRef"
                :model="loginForm"
                :rules="loginRules"
                class="auth-form"
            >
              <el-form-item prop="username">
                <div class="input-wrapper">
                  <el-icon class="input-icon"><User /></el-icon>
                  <el-input
                      v-model="loginForm.username"
                      placeholder="请输入用户名"
                      size="large"
                      clearable
                  />
                </div>
              </el-form-item>
              
              <el-form-item prop="password">
                <div class="input-wrapper">
                  <el-icon class="input-icon"><Lock /></el-icon>
                  <el-input
                      v-model="loginForm.password"
                      type="password"
                      placeholder="请输入密码"
                      size="large"
                      show-password
                      clearable
                  />
                </div>
              </el-form-item>
              
              <el-form-item>
                <el-button
                    type="primary"
                    size="large"
                    class="auth-button"
                    @click="handleLogin"
                    :loading="loading"
                >
                  <span v-if="!loading">登录</span>
                  <span v-else>登录中...</span>
                </el-button>
              </el-form-item>
            </el-form>
          </el-tab-pane>
          
          <el-tab-pane label="注册" name="register">
            <el-form
                ref="registerFormRef"
                :model="registerForm"
                :rules="registerRules"
                class="auth-form"
            >
              <el-form-item prop="username">
                <div class="input-wrapper">
                  <el-icon class="input-icon"><User /></el-icon>
                  <el-input
                      v-model="registerForm.username"
                      placeholder="请输入用户名"
                      size="large"
                      clearable
                  />
                </div>
              </el-form-item>
              
              <el-form-item prop="password">
                <div class="input-wrapper">
                  <el-icon class="input-icon"><Lock /></el-icon>
                  <el-input
                      v-model="registerForm.password"
                      type="password"
                      placeholder="请输入密码"
                      size="large"
                      show-password
                      clearable
                  />
                </div>
              </el-form-item>
              
              <el-form-item prop="confirmPassword">
                <div class="input-wrapper">
                  <el-icon class="input-icon"><Lock /></el-icon>
                  <el-input
                      v-model="registerForm.confirmPassword"
                      type="password"
                      placeholder="请确认密码"
                      size="large"
                      show-password
                      clearable
                  />
                </div>
              </el-form-item>
              
              <el-form-item>
                <el-button
                    type="primary"
                    size="large"
                    class="auth-button"
                    @click="handleRegister"
                    :loading="loading"
                >
                  <span v-if="!loading">注册</span>
                  <span v-else>注册中...</span>
                </el-button>
              </el-form-item>
            </el-form>
          </el-tab-pane>
        </el-tabs>
      </div>
    </div>
    
    <div class="auth-background">
      <div class="bg-shapes">
        <div class="shape shape-1"></div>
        <div class="shape shape-2"></div>
        <div class="shape shape-3"></div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { ElMessage } from 'element-plus';
import { User, Lock } from '@element-plus/icons-vue';
import { useRouter } from 'vue-router';
import userApi from '../api/user';

const router = useRouter();
const activeTab = ref('login');
const loginFormRef = ref(null);
const registerFormRef = ref(null);
const loading = ref(false);

const loginForm = reactive({
  username: '',
  password: ''
});

const registerForm = reactive({
  username: '',
  password: '',
  confirmPassword: ''
});

const loginRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' }
  ]
};

const registerRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, message: '用户名至少3个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码至少6个字符', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' }
  ]
};

function validateConfirmPassword(rule, value, callback) {
  if (value !== registerForm.password) {
    callback(new Error('两次输入的密码不一致'));
  } else {
    callback();
  }
}

const handleTabClick = (tab) => {
  // 清除表单验证状态
  if (loginFormRef.value) {
    loginFormRef.value.clearValidate();
  }
  if (registerFormRef.value) {
    registerFormRef.value.clearValidate();
  }
};

const handleLogin = () => {
  loginFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true;
      try {
        const users = await userApi.list();
        const user = users.find(u => u.username === loginForm.username && u.password === loginForm.password);
        
        if (user) {
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('userRole', user.role || 'USER');
          localStorage.setItem('username', user.username);
          localStorage.setItem('userId', user.id);
          ElMessage.success('登录成功');
          router.push('/products');
        } else {
          ElMessage.error('用户名或密码错误');
        }
      } catch (error) {
        console.error('登录失败:', error);
        ElMessage.error('登录失败: ' + (error.message || '未知错误'));
      } finally {
        loading.value = false;
      }
    }
  });
};

const handleRegister = () => {
  registerFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true;
      try {
        const users = await userApi.list();
        const existingUser = users.find(u => u.username === registerForm.username);
        
        if (existingUser) {
          ElMessage.error('用户名已存在');
          return;
        }
        
        const newUser = {
          username: registerForm.username,
          password: registerForm.password,
          role: 'USER'
        };
        
        await userApi.create(newUser);
        ElMessage.success('注册成功，请登录');
        activeTab.value = 'login';
        
        // 清空注册表单
        registerForm.username = '';
        registerForm.password = '';
        registerForm.confirmPassword = '';
      } catch (error) {
        console.error('注册失败:', error);
        ElMessage.error('注册失败: ' + (error.message || '未知错误'));
      } finally {
        loading.value = false;
      }
    }
  });
};
</script>

<style scoped>
.auth-container {
  position: relative;
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  overflow: hidden;
}

.auth-wrapper {
  position: relative;
  z-index: 10;
  width: 100%;
  max-width: 450px;
  padding: 20px;
}

.auth-card {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 40px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.2);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.auth-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 25px 70px rgba(0, 0, 0, 0.35);
}

.auth-header {
  text-align: center;
  margin-bottom: 30px;
}

.auth-title {
  font-size: 28px;
  font-weight: 700;
  color: #2c3e50;
  margin-bottom: 10px;
  background: linear-gradient(135deg, #667eea, #764ba2);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.auth-subtitle {
  color: #7f8c8d;
  font-size: 14px;
  margin: 0;
}

.auth-tabs {
  margin-bottom: 20px;
}

.auth-tabs :deep(.el-tabs__header) {
  margin-bottom: 30px;
}

.auth-tabs :deep(.el-tabs__nav-wrap) {
  display: flex;
  justify-content: center;
}

.auth-tabs :deep(.el-tabs__item) {
  font-size: 16px;
  font-weight: 500;
  color: #7f8c8d;
  padding: 0 30px;
}

.auth-tabs :deep(.el-tabs__item.is-active) {
  color: #667eea;
  font-weight: 600;
}

.auth-tabs :deep(.el-tabs__active-bar) {
  background: linear-gradient(135deg, #667eea, #764ba2);
  height: 3px;
}

.auth-form {
  width: 100%;
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.input-icon {
  position: absolute;
  left: 15px;
  z-index: 10;
  color: #bdc3c7;
  font-size: 18px;
}

.input-wrapper :deep(.el-input__wrapper) {
  padding-left: 45px;
  border-radius: 12px;
  border: 2px solid #e1e8ed;
  transition: all 0.3s ease;
  box-shadow: none;
}

.input-wrapper :deep(.el-input__wrapper:hover) {
  border-color: #667eea;
}

.input-wrapper :deep(.el-input__wrapper.is-focus) {
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.auth-button {
  width: 100%;
  height: 50px;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  background: linear-gradient(135deg, #667eea, #764ba2);
  border: none;
  transition: all 0.3s ease;
  margin-top: 10px;
}

.auth-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 25px rgba(102, 126, 234, 0.3);
}

.auth-button:active {
  transform: translateY(0);
}

.auth-background {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
}

.bg-shapes {
  position: relative;
  width: 100%;
  height: 100%;
}

.shape {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  animation: float 6s ease-in-out infinite;
}

.shape-1 {
  width: 200px;
  height: 200px;
  top: 10%;
  left: 10%;
  animation-delay: 0s;
}

.shape-2 {
  width: 150px;
  height: 150px;
  top: 60%;
  right: 10%;
  animation-delay: 2s;
}

.shape-3 {
  width: 100px;
  height: 100px;
  bottom: 20%;
  left: 20%;
  animation-delay: 4s;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0px) rotate(0deg);
  }
  50% {
    transform: translateY(-20px) rotate(180deg);
  }
}

@media (max-width: 480px) {
  .auth-wrapper {
    padding: 10px;
  }
  
  .auth-card {
    padding: 30px 20px;
  }
  
  .auth-title {
    font-size: 24px;
  }
  
  .auth-tabs :deep(.el-tabs__item) {
    padding: 0 20px;
    font-size: 14px;
  }
}
</style>