# Claude Agent 项目架构

## 系统架构图

```
┌─────────────────────────────────────────────────────────────┐
│                        浏览器 (Browser)                        │
│                                                               │
│  ┌─────────────────────────────────────────────────────┐    │
│  │          React Frontend (Port 3000)                  │    │
│  │                                                       │    │
│  │  ┌─────────────┐  ┌──────────────┐  ┌──────────┐   │    │
│  │  │ ChatInterface│  │ ChatService  │  │  Types   │   │    │
│  │  │  (Ant Design)│  │  (SSE Client)│  │          │   │    │
│  │  └─────────────┘  └──────────────┘  └──────────┘   │    │
│  │         │                  │                         │    │
│  │         └──────────────────┘                         │    │
│  │                     │                                │    │
│  └─────────────────────┼────────────────────────────────┘    │
│                        │                                      │
└────────────────────────┼──────────────────────────────────────┘
                         │ HTTP/SSE
                         │
┌────────────────────────┼──────────────────────────────────────┐
│              Node.js Backend (Port 3001)                       │
│                        │                                       │
│  ┌─────────────────────┴────────────────────────────────┐    │
│  │          Express Server + SSE                         │    │
│  │                                                        │    │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────┐   │    │
│  │  │  API Routes  │  │ MCP Servers  │  │  Tools   │   │    │
│  │  │  /api/chat   │  │  (utilities) │  │(calculator)│  │    │
│  │  │  /health     │  │              │  │          │   │    │
│  │  └──────────────┘  └──────────────┘  └──────────┘   │    │
│  │         │                  │                │         │    │
│  │         └──────────────────┴────────────────┘         │    │
│  │                            │                           │    │
│  └────────────────────────────┼───────────────────────────┘    │
│                               │                                │
└───────────────────────────────┼────────────────────────────────┘
                                │
                                │ Claude Agent SDK API
                                │
┌───────────────────────────────┼────────────────────────────────┐
│                     Anthropic API                              │
│                               │                                │
│  ┌────────────────────────────┴───────────────────────────┐   │
│  │              Claude AI Model                            │   │
│  │         (claude-sonnet-4-5-20250929)                    │   │
│  │                                                          │   │
│  │  - 自然语言理解                                           │   │
│  │  - 多轮对话管理                                           │   │
│  │  - 工具调用决策                                           │   │
│  │  - 流式响应生成                                           │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                │
└────────────────────────────────────────────────────────────────┘
```

## 数据流图

```
用户输入消息
    │
    ▼
┌──────────────────┐
│ React Frontend   │
│ ChatInterface    │
└──────┬───────────┘
       │ POST /api/chat
       │ {message, sessionId}
       ▼
┌──────────────────┐
│ Express Backend  │
│ SSE Handler      │
└──────┬───────────┘
       │ query()
       │
       ▼
┌──────────────────┐
│ Claude Agent SDK │
│ - 解析用户意图    │
│ - 决定是否使用工具│
└──────┬───────────┘
       │
       ▼
┌──────────────────┐
│ Anthropic API    │
│ Claude AI        │
└──────┬───────────┘
       │
       ├─► 需要工具? ──Yes──┐
       │                    ▼
       │            ┌──────────────┐
       │            │ MCP Server   │
       │            │ Calculator   │
       │            └──────┬───────┘
       │                   │
       │            ┌──────▼───────┐
       │            │ Tool Handler │
       │            │ mathjs.eval()│
       │            └──────┬───────┘
       │                   │
       │            ◄──────┘
       │            Tool Result
       ▼
┌──────────────────┐
│ SSE Stream       │
│ - init           │
│ - session        │
│ - text           │
│ - tool_use       │
│ - tool_result    │
│ - done           │
└──────┬───────────┘
       │
       ▼
┌──────────────────┐
│ React Frontend   │
│ 渲染消息         │
└──────────────────┘
```

## 技术栈详解

### Frontend Stack
```
React 18
  ├─ Vite (构建工具)
  ├─ TypeScript (类型系统)
  ├─ Ant Design (UI组件)
  │   ├─ Input / TextArea
  │   ├─ Button
  │   ├─ Card
  │   ├─ Typography
  │   ├─ Tag
  │   └─ Spin
  └─ Fetch API (HTTP客户端)
      └─ SSE (Server-Sent Events)
```

### Backend Stack
```
Node.js
  ├─ Express (Web框架)
  │   ├─ CORS (跨域支持)
  │   └─ JSON Body Parser
  ├─ TypeScript (类型系统)
  ├─ Claude Agent SDK
  │   ├─ query() API
  │   ├─ MCP Protocol
  │   └─ Tool System
  ├─ Zod (Schema验证)
  └─ mathjs (数学计算)
```

### Communication Protocol
```
Client ←──SSE Stream──→ Server ←──REST API──→ Claude API
         (实时流式)              (请求/响应)
```

## 核心组件说明

### 前端组件

| 组件/模块 | 文件 | 职责 |
|----------|------|------|
| **ChatInterface** | ChatInterface.tsx | 主聊天界面组件，管理消息显示和用户输入 |
| **ChatService** | chatService.ts | 封装与后端的SSE通信逻辑 |
| **Types** | types/index.ts | TypeScript类型定义 |
| **App** | App.tsx | 应用根组件，配置全局设置 |

### 后端组件

| 组件/模块 | 文件 | 职责 |
|----------|------|------|
| **Express Server** | index.ts | HTTP服务器和SSE端点 |
| **MCP Server** | mcps/mcp-example-server.ts | 工具服务器配置 |
| **Calculator Tool** | tools/calc-tool.ts | 计算器工具定义 |
| **Calculator Logic** | utils/calculator.ts | 数学计算实现 |

## 消息流转示例

### 场景：用户请求计算 123 * 456

```
1. 用户输入: "帮我计算 123 * 456"

2. Frontend → Backend
   POST /api/chat
   {
     "message": "帮我计算 123 * 456",
     "sessionId": null
   }

3. Backend → Claude Agent SDK
   query({
     prompt: "帮我计算 123 * 456",
     options: {...}
   })

4. Claude Agent SDK → Anthropic API
   识别需要使用计算器工具

5. SSE Event: tool_use
   data: {
     type: "tool_use",
     toolName: "calculator",
     toolInput: {"expression": "123 * 456"}
   }

6. Backend → MCP Tool
   执行: mathjs.evaluate("123 * 456")
   结果: 56088

7. SSE Event: tool_result
   data: {
     type: "tool_result",
     content: "56088"
   }

8. Claude AI 生成最终响应

9. SSE Event: text
   data: {
     type: "text",
     content: "计算结果是 56088"
   }

10. SSE Event: done
    data: { type: "done" }

11. Frontend 渲染完整对话
```

## 安全性考虑

1. **API Key 安全**:
   - API Key 仅存储在服务器端
   - 前端无法访问敏感凭证

2. **CORS 配置**:
   - 生产环境应限制允许的域名
   - 当前开发环境允许所有来源

3. **输入验证**:
   - 后端验证消息不为空
   - Zod schema 验证工具输入

4. **错误处理**:
   - 统一的错误消息格式
   - 避免泄露敏感信息

## 扩展性设计

### 添加新工具
1. 在 `backend/src/utils/` 实现逻辑
2. 在 `backend/src/tools/` 定义工具
3. 在 MCP 服务器注册
4. 在 `allowedTools` 中添加

### 添加新功能
- **文件上传**: 扩展 API 支持 multipart/form-data
- **语音输入**: 集成 Web Speech API
- **主题切换**: 使用 Ant Design 主题定制
- **用户认证**: 添加 JWT 或 OAuth

### 性能优化
- **消息缓存**: 使用 Redis 缓存会话
- **负载均衡**: 使用 Nginx 反向代理
- **CDN**: 静态资源使用 CDN 加速
- **数据库**: 持久化聊天历史

## 部署建议

### 开发环境
```bash
npm run dev  # 本地开发
```

### 生产环境
```bash
# 构建
npm run build

# 后端: 使用 PM2
pm2 start backend/dist/index.js

# 前端: 使用 Nginx 托管静态文件
nginx -c frontend/nginx.conf
```

### Docker 部署
```dockerfile
# 可创建 Dockerfile 进行容器化部署
FROM node:18
WORKDIR /app
COPY . .
RUN npm run install:all
RUN npm run build
CMD ["npm", "start"]
```

## 监控和日志

建议添加:
- **日志系统**: Winston / Bunyan
- **监控**: Prometheus + Grafana
- **错误追踪**: Sentry
- **性能分析**: New Relic / DataDog
