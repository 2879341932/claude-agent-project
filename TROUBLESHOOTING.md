# 🔧 故障排除指南

## 前端无法访问后端接口的解决方案

### 快速诊断清单

#### ✅ 1. 检查后端服务器是否运行

```bash
# Windows PowerShell
netstat -ano | findstr ":3001"
```

如果没有输出，说明后端没有运行。请执行：

```bash
cd backend
npm run dev
```

#### ✅ 2. 检查前端服务器是否运行

```bash
# Windows PowerShell
netstat -ano | findstr ":3000"
```

如果没有输出，说明前端没有运行。请执行：

```bash
cd frontend
npm run dev
```

#### ✅ 3. 检查环境变量（最常见问题！）

**这是最常见的问题原因！**

打开终端，输入：

```bash
# Windows CMD
echo %ANTHROPIC_API_KEY%

# Windows PowerShell
echo $env:ANTHROPIC_API_KEY

# Linux/Mac
echo $ANTHROPIC_API_KEY
```

如果返回空值或者原样返回变量名，说明环境变量没有设置。

**解决方法：**

```bash
# Windows PowerShell（推荐）
$env:ANTHROPIC_API_KEY="sk-ant-api03-你的API密钥"

# Windows CMD
set ANTHROPIC_API_KEY=sk-ant-api03-你的API密钥

# Linux/Mac
export ANTHROPIC_API_KEY=sk-ant-api03-你的API密钥
```

⚠️ **重要**: 设置环境变量后，必须**重启后端服务器**！

```bash
# 1. 停止后端服务器 (Ctrl+C)
# 2. 重新启动
cd backend
npm run dev
```

#### ✅ 4. 测试后端健康检查

在浏览器中访问: http://localhost:3001/health

应该看到：
```json
{"status":"ok","message":"Claude Agent Backend is running"}
```

如果无法访问，说明后端有问题。

#### ✅ 5. 检查浏览器控制台错误

1. 打开浏览器（Chrome/Edge）
2. 访问 http://localhost:3000
3. 按 F12 打开开发者工具
4. 切换到 "Console"（控制台）标签
5. 查看是否有红色错误信息

常见错误信息及解决方法：

| 错误信息 | 原因 | 解决方法 |
|---------|------|---------|
| `Failed to fetch` | 后端未运行 | 启动后端服务器 |
| `CORS error` | 跨域问题 | 确保后端已启用CORS |
| `404 Not Found` | 路由不匹配 | 检查API路径配置 |
| `500 Internal Server Error` | 后端错误 | 查看后端控制台日志 |

#### ✅ 6. 检查后端控制台日志

查看运行后端的终端窗口，是否有错误信息：

```
❌ 常见错误：
Error: Missing API key
→ 解决：设置 ANTHROPIC_API_KEY 环境变量

Error: EADDRINUSE (端口被占用)
→ 解决：关闭占用 3001 端口的程序

Error: Cannot find module
→ 解决：重新安装依赖 npm install
```

---

## 完整的重启流程

如果问题仍然存在，按照以下步骤完整重启：

### 步骤 1: 停止所有服务

在运行前后端的终端窗口中按 `Ctrl+C` 停止服务。

### 步骤 2: 设置环境变量

```bash
# Windows PowerShell
$env:ANTHROPIC_API_KEY="你的API密钥"

# 验证设置成功
echo $env:ANTHROPIC_API_KEY
```

### 步骤 3: 启动后端

打开新的终端窗口：

```bash
cd d:\project\aliyun\claude-agent-project\backend
npm run dev
```

等待看到：
```
🚀 Claude Agent Backend server is running on http://localhost:3001
📡 SSE chat endpoint: http://localhost:3001/api/chat
💚 Health check: http://localhost:3001/health
```

### 步骤 4: 启动前端

打开另一个新的终端窗口：

```bash
cd d:\project\aliyun\claude-agent-project\frontend
npm run dev
```

等待看到：
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:3000/
```

### 步骤 5: 测试连接

1. 访问 http://localhost:3000
2. 在聊天框输入 "你好"
3. 查看是否收到 AI 回复

---

## 详细问题排查

### 问题 1: 前端显示 "Failed to fetch"

**原因**: 后端服务器未运行或端口不正确

**解决**:
1. 确认后端正在运行 `netstat -ano | findstr ":3001"`
2. 确认后端监听在 3001 端口
3. 检查防火墙设置

### 问题 2: 后端启动报错 "Missing API key"

**原因**: ANTHROPIC_API_KEY 环境变量未设置

**解决**:
```bash
# PowerShell
$env:ANTHROPIC_API_KEY="sk-ant-api03-你的密钥"

# 重启后端
cd backend
npm run dev
```

### 问题 3: 前端请求后无响应

**原因**: API Key 无效或余额不足

**解决**:
1. 访问 https://console.anthropic.com/
2. 检查 API Key 是否有效
3. 检查账户余额

### 问题 4: 代理配置问题

**检查前端配置**:

查看 `frontend/vite.config.ts`:

```typescript
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',  // 确保这个地址正确
        changeOrigin: true,
      }
    }
  }
})
```

如果修改了配置，需要重启前端服务器。

### 问题 5: CORS 跨域错误

**检查后端配置**:

确保 `backend/src/index.ts` 中有：

```typescript
app.use(cors());
```

如果需要限制来源：

```typescript
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
```

---

## 使用一键启动脚本（推荐）

### 方法 1: 使用根目录的启动脚本

```bash
# 在项目根目录
cd d:\project\aliyun\claude-agent-project

# 设置环境变量
$env:ANTHROPIC_API_KEY="你的密钥"

# 一键启动前后端
npm run dev
```

这会同时启动前后端服务。

---

## API Key 获取指南

如果还没有 API Key:

1. 访问 https://console.anthropic.com/
2. 注册或登录账户
3. 进入 "API Keys" 页面
4. 点击 "Create Key" 创建新密钥
5. 复制密钥（格式: `sk-ant-api03-...`）
6. 设置为环境变量

---

## 测试 API 连接

创建一个简单的测试脚本来验证后端是否工作：

**test-backend.html** (放在任意位置):

```html
<!DOCTYPE html>
<html>
<head>
    <title>Backend Test</title>
</head>
<body>
    <h1>Backend Connection Test</h1>
    <button onclick="testHealth()">Test Health</button>
    <button onclick="testChat()">Test Chat</button>
    <pre id="output"></pre>

    <script>
        async function testHealth() {
            try {
                const response = await fetch('http://localhost:3001/health');
                const data = await response.json();
                document.getElementById('output').textContent =
                    'Health Check Success:\n' + JSON.stringify(data, null, 2);
            } catch (error) {
                document.getElementById('output').textContent =
                    'Health Check Failed:\n' + error.message;
            }
        }

        async function testChat() {
            try {
                const response = await fetch('http://localhost:3001/api/chat', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ message: '你好', sessionId: null })
                });

                const reader = response.body.getReader();
                const decoder = new TextDecoder();
                let output = 'Chat Test:\n';

                while (true) {
                    const {done, value} = await reader.read();
                    if (done) break;

                    const chunk = decoder.decode(value);
                    output += chunk + '\n';
                }

                document.getElementById('output').textContent = output;
            } catch (error) {
                document.getElementById('output').textContent =
                    'Chat Test Failed:\n' + error.message;
            }
        }
    </script>
</body>
</html>
```

用浏览器打开这个文件，点击按钮测试连接。

---

## 仍然无法解决？

如果尝试了以上所有方法仍然无法解决，请提供以下信息：

1. **浏览器控制台的完整错误信息**
2. **后端控制台的输出**
3. **前端控制台的输出**
4. **环境变量验证结果**
5. **端口监听状态**

---

## 常用命令速查

```bash
# 设置环境变量 (PowerShell)
$env:ANTHROPIC_API_KEY="your_key"

# 验证环境变量
echo $env:ANTHROPIC_API_KEY

# 查看端口占用
netstat -ano | findstr ":3001"
netstat -ano | findstr ":3000"

# 启动后端
cd backend
npm run dev

# 启动前端
cd frontend
npm run dev

# 一键启动
npm run dev  # 在根目录

# 安装依赖
npm run install:all  # 在根目录
```

---

## 快速检查脚本

将以下内容保存为 `check.ps1`:

```powershell
Write-Host "=== Claude Agent 诊断工具 ===" -ForegroundColor Green

Write-Host "`n1. 检查环境变量..." -ForegroundColor Yellow
if ($env:ANTHROPIC_API_KEY) {
    Write-Host "✓ ANTHROPIC_API_KEY 已设置" -ForegroundColor Green
} else {
    Write-Host "✗ ANTHROPIC_API_KEY 未设置" -ForegroundColor Red
}

Write-Host "`n2. 检查端口..." -ForegroundColor Yellow
$port3001 = netstat -ano | findstr ":3001"
$port3000 = netstat -ano | findstr ":3000"

if ($port3001) {
    Write-Host "✓ 后端 (3001) 正在运行" -ForegroundColor Green
} else {
    Write-Host "✗ 后端 (3001) 未运行" -ForegroundColor Red
}

if ($port3000) {
    Write-Host "✓ 前端 (3000) 正在运行" -ForegroundColor Green
} else {
    Write-Host "✗ 前端 (3000) 未运行" -ForegroundColor Red
}

Write-Host "`n3. 测试后端连接..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3001/health" -TimeoutSec 3
    Write-Host "✓ 后端健康检查通过" -ForegroundColor Green
    Write-Host $response.Content
} catch {
    Write-Host "✗ 后端健康检查失败: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n=== 诊断完成 ===" -ForegroundColor Green
```

运行: `powershell -File check.ps1`
