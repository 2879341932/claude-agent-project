# 快速开始指南

## 1️⃣ 获取 API Key

1. 访问 [Anthropic Console](https://console.anthropic.com/)
2. 注册或登录账户
3. 在 API Keys 页面创建新的 API Key
4. 复制你的 API Key

## 2️⃣ 设置环境变量

### Windows (PowerShell)
```powershell
$env:ANTHROPIC_API_KEY="your_api_key_here"
```

### Windows (CMD)
```cmd
set ANTHROPIC_API_KEY=your_api_key_here
```

### Linux/Mac
```bash
export ANTHROPIC_API_KEY=your_api_key_here
```

💡 **提示**: 要永久设置环境变量，可以将其添加到系统环境变量中。

## 3️⃣ 安装依赖

### 方式一：一键安装（推荐）

```bash
# 安装根目录依赖（用于并行启动）
npm install

# 安装前后端所有依赖
npm run install:all
```

### 方式二：分别安装

```bash
# 安装后端依赖
cd backend
npm install

# 安装前端依赖
cd ../frontend
npm install

# 返回根目录并安装 concurrently
cd ..
npm install
```

## 4️⃣ 启动应用

### 方式一：一键启动（推荐）

```bash
# 在项目根目录下执行
npm run dev
```

这将同时启动：
- 后端服务器 (http://localhost:3001)
- 前端应用 (http://localhost:3000)

### 方式二：分别启动

打开两个终端窗口：

**终端 1 - 后端**
```bash
cd backend
npm run dev
```

**终端 2 - 前端**
```bash
cd frontend
npm run dev
```

## 5️⃣ 访问应用

打开浏览器访问: **http://localhost:3000**

你将看到 Claude Agent 聊天界面！

## 6️⃣ 测试功能

### 测试基础对话

在聊天框中输入：
```
你好，请介绍一下你自己
```

### 测试计算器工具

在聊天框中输入：
```
帮我计算 123 * 456 + 789
```

你将看到 AI 使用计算器工具并返回结果。

### 测试多轮对话

```
用户: 100 的平方根是多少？
AI: [回答]

用户: 那它的 3 次方是多少？
AI: [基于上下文回答]
```

## 🎉 完成！

现在你已经成功运行了 Claude Agent 聊天应用！

## 常见问题

### Q: 启动后端时报错 "API Key not found"
**A**: 确保已正确设置 `ANTHROPIC_API_KEY` 环境变量。

### Q: 前端无法连接后端
**A**:
1. 确认后端已启动并运行在 3001 端口
2. 检查浏览器控制台的错误信息
3. 验证防火墙设置

### Q: npm run dev 无法同时启动
**A**:
1. 确保已在根目录执行 `npm install` 安装 concurrently
2. 或使用"方式二"分别启动

### Q: 端口被占用
**A**: 修改端口配置：
- 后端: 在 `backend/src/index.ts` 中修改 `PORT` 变量
- 前端: 在 `frontend/vite.config.ts` 中修改 `server.port`

## 下一步

- 📖 阅读完整的 [README.md](./README.md) 了解更多功能
- 🛠️ 查看如何添加自定义工具
- 🎨 自定义聊天界面样式
- 🚀 部署到生产环境

需要帮助？请查看项目 Issues 或创建新的 Issue。
