# Vue 3 电商管理系统

这是一个基于 Vue 3 + Element Plus + Pinia 的电商管理系统，包含商品管理、购物车、评论管理和用户管理功能。

## 🚀 快速开始

### 环境要求

- Node.js >= 14.0.0
- npm >= 6.0.0

### 安装步骤

1. **克隆项目**
   
   ```bash
   git clone [项目地址]
   cd webappvue
   ```
   
2. **安装依赖**
   
   ```bash
   npm install
   ```
   
3. **启动开发服务器**
   ```bash
   npm run serve
   ```
   
   应用将在 http://localhost:3000/ 运行

4. **构建生产版本**
   ```bash
   npm run build
   ```

## 📁 项目结构

```
src/
├── api/           # API 接口
│   ├── index.js   # axios 配置
│   ├── user.js    # 用户接口
│   ├── product.js # 商品接口
│   ├── cart.js    # 购物车接口
│   └── comment.js # 评论接口
├── store/         # Pinia 状态管理
│   ├── user.js    # 用户状态
│   ├── product.js # 商品状态
│   ├── cart.js    # 购物车状态
│   └── comment.js # 评论状态
├── utils/         # 工具函数
│   └── auth.js    # 认证工具
├── views/         # 页面组件
│   ├── Auth.vue           # 登录注册页面
│   ├── ProductManage/     # 商品管理
│   ├── CartManage/        # 购物车管理
│   ├── CommentManage/     # 评论管理
│   └── UserManage/        # 用户管理
├── router/        # 路由配置
├── App.vue        # 根组件
└── main.js        # 入口文件
```

## 🔧 技术栈

- **前端框架**: Vue 3
- **UI 组件库**: Element Plus
- **状态管理**: Pinia
- **路由管理**: Vue Router 4
- **HTTP 客户端**: Axios
- **构建工具**: Vue CLI

## 📋 功能模块

### 1. 用户认证
- 用户登录/注册
- 基于角色的权限控制（管理员/普通用户）

### 2. 商品管理
- 商品列表展示
- 商品增删改查
- 按用户筛选商品
- 商品搜索

### 3. 购物车管理
- 添加商品到购物车
- 修改商品数量
- 删除购物车商品
- 清空购物车

### 4. 评论管理
- 商品评论展示
- 评论增删改查
- 按商品筛选评论

### 5. 用户管理
- 用户列表展示
- 用户信息管理
- 权限分配

## 🎯 默认用户

系统预设以下测试账户：

**管理员账户：**
- 用户名：admin
- 密码：admin123
- 权限：管理员（可访问所有功能）

**普通用户账户：**
- 用户名：user
- 密码：user123
- 权限：普通用户（只能管理自己的数据）

## 🔌 API 接口

项目假设后端 API 运行在 `http://localhost:8080` 端口，路径为 `/api`，主要接口包括：

- **用户**: `/api/users/*`
- **商品**: `/api/products/*`
- **购物车**: `/api/cart/*`
- **评论**: `/api/comments/*`

### 开发环境配置

1. **代理配置**: Vue CLI开发服务器已配置代理，将 `/api` 请求转发到 `http://localhost:3000/api`
2. **环境变量**: 可通过 `.env` 文件覆盖默认配置

## 🛠️ 开发说明

### 代理配置

如果后端 API 运行在不同端口，需要在 `vue.config.js` 中配置代理：

```javascript
module.exports = {
  devServer: {
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true
      }
    }
  }
}
```

### 环境变量

可以通过 `.env` 文件配置环境变量：

```env
VUE_APP_API_BASE_URL=http://localhost:3000/api
```

## 🔧 依赖验证

项目提供了依赖验证脚本来确保所有依赖正确安装：

### Windows 用户
```powershell
# 运行 PowerShell 脚本
powershell -ExecutionPolicy Bypass -File ".\check-deps.ps1"
```

### Linux/Mac 用户
```bash
# 运行 Shell 脚本
chmod +x check-deps.sh
./check-deps.sh
```

### 验证内容
- ✅ 检查 package.json 和 package-lock.json 完整性
- ✅ 验证核心依赖（Vue、Element Plus、Pinia、Vue Router、Axios）
- ✅ 确认已删除的 Vuex 依赖完全清理
- ✅ 检查 node_modules 目录状态

## 📦 部署

1. **构建项目**
   ```bash
   npm run build
   ```

2. **部署 dist 目录**
   将 `dist` 目录部署到 Web 服务器

3. **配置服务器**
   确保服务器配置了 API 代理或 CORS

## 🐛 常见问题

### 1. 安装依赖失败
```bash
# 清除缓存重新安装
npm cache clean --force
npm install
```

### 2. 端口被占用
```bash
# 使用其他端口
npm run serve -- --port 8081
```

### 3. API 请求失败
- 检查后端服务是否启动
- 确认 API 地址配置正确
- 检查 CORS 配置

## 📄 许可证

MIT License

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！
