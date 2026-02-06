# Claude Agent 聊天应用

这是一个基于 Claude Agent SDK 的全栈聊天应用，包含后端 API 服务器和 React 前端界面。

## 项目结构

```
claude-agent-project/
├── backend/            # Express 后端服务器
│   ├── src/
│   │   ├── index.ts           # 服务器入口
│   │   ├── mcps/              # MCP 服务器配置
│   │   ├── tools/             # 工具定义
│   │   └── utils/             # 工具实现
│   └── package.json
├── frontend/           # React 前端应用
│   ├── src/
│   │   ├── components/        # React 组件
│   │   ├── services/          # API 服务
│   │   ├── types/             # TypeScript 类型定义
│   │   ├── App.tsx            # 主应用组件
│   │   └── main.tsx           # 应用入口
│   └── package.json
└── README.md
```

## 技术栈

### 后端
- **Node.js + TypeScript**: 运行时和语言
- **Express**: Web 框架
- **Claude Agent SDK**: AI Agent 核心功能
- **SSE (Server-Sent Events)**: 流式通信
- **MCP (Model Context Protocol)**: 工具协议
- **mathjs**: 数学计算工具

### 前端
- **React 18**: UI 框架
- **TypeScript**: 类型安全
- **Vite**: 构建工具
- **Ant Design**: UI 组件库
- **Fetch API**: HTTP 客户端

## 功能特性

✅ **实时流式对话**: 使用 SSE 实现 AI 响应的实时流式显示
✅ **会话管理**: 支持多轮对话，自动维护会话上下文
✅ **工具集成**: 集成计算器工具，支持数学表达式计算
✅ **美观界面**: 使用 Ant Design 构建的现代化聊天界面
✅ **响应式设计**: 适配桌面和移动设备
✅ **工具调用可视化**: 显示工具使用过程和结果

## 快速开始

### 前置要求

- Node.js >= 18.0.0
- npm 或 yarn
- Anthropic API Key

### 环境配置

1. 设置 Anthropic API Key:

```bash
# Windows
set ANTHROPIC_API_KEY=your_api_key_here

# Linux/Mac
export ANTHROPIC_API_KEY=your_api_key_here
```

### 安装依赖

#### 方式一：分别安装（推荐用于开发）

```bash
# 安装后端依赖
cd backend
npm install

# 安装前端依赖
cd ../frontend
npm install
```

#### 方式二：使用根目录脚本

```bash
# 一键安装所有依赖
npm run install:all
```

### 启动应用

#### 方式一：分别启动

```bash
# 终端 1 - 启动后端服务器
cd backend
npm run dev

# 终端 2 - 启动前端应用
cd frontend
npm run dev
```

#### 方式二：使用根目录脚本（推荐）

```bash
# 同时启动前后端
npm run dev
```

### 访问应用

- **前端界面**: http://localhost:3000
- **后端 API**: http://localhost:3001
- **健康检查**: http://localhost:3001/health

## API 接口

### POST /api/chat

发送消息到 AI Agent，使用 SSE 返回流式响应。

**请求体**:
```json
{
  "message": "你好",
  "sessionId": "session_xxx" // 可选，用于恢复会话
}
```

**SSE 响应消息类型**:

| 类型 | 说明 | 数据字段 |
|------|------|---------|
| `init` | 连接初始化 | `message` |
| `session` | 会话ID | `sessionId` |
| `text` | AI 文本响应 | `content` |
| `tool_use` | 工具调用 | `toolName`, `toolInput` |
| `tool_result` | 工具结果 | `content` |
| `result` | 执行结果 | `subtype`, `usage` |
| `done` | 流式响应完成 | - |
| `error` | 错误消息 | `message` |

### GET /health

健康检查接口。

**响应**:
```json
{
  "status": "ok",
  "message": "Claude Agent Backend is running"
}
```

## 使用示例

### 基础对话

```
用户: 你好，请介绍一下你自己
AI: 你好！我是 Claude，一个 AI 助手...
```

### 使用计算器工具

```
用户: 帮我计算 123 * 456 + 789
系统: 使用工具: calculator
      输入: {"expression": "123 * 456 + 789"}
系统: 工具结果: 56877
AI: 计算结果是 56877
```

### 多轮对话

```
用户: 请帮我计算 100 的平方根
AI: 100 的平方根是 10

用户: 那它的立方是多少？
AI: 10 的立方是 1000
```

## 开发指南

### 添加新工具

1. 在 `backend/src/utils/` 中实现工具逻辑
2. 在 `backend/src/tools/` 中使用 `tool()` 函数定义工具
3. 在 `backend/src/mcps/` 中注册工具到 MCP 服务器
4. 在 `backend/src/index.ts` 中的 `allowedTools` 数组中添加工具名称

示例：

```typescript
// utils/myTool.ts
export function myToolFunction(input: string): string {
  return `Processed: ${input}`;
}

// tools/my-tool.ts
import { tool } from "@anthropic-ai/claude-agent-sdk";
import { z } from "zod";
import { myToolFunction } from "../utils/myTool";

export const myTool = tool(
  "my_tool",
  "Description of what this tool does",
  {
    input: z.string().describe("Input parameter")
  },
  async (args) => {
    const result = myToolFunction(args.input);
    return {
      content: [{ type: "text", text: result }]
    };
  }
);

// mcps/mcp-example-server.ts
import { myTool } from "../tools/my-tool";

export const utilitiesServer = createSdkMcpServer({
  name: "utilities",
  version: "1.0.0",
  tools: [calcTool, myTool], // 添加新工具
});
```

### 自定义前端样式

修改 `frontend/src/components/ChatInterface.css` 来自定义聊天界面样式。

### 修改 AI 系统提示

在 `backend/src/index.ts` 中修改 `systemPrompt` 参数：

```typescript
const result = query({
  prompt: message,
  options: {
    systemPrompt: "你自定义的系统提示...",
    // ...其他选项
  }
});
```

## 构建生产版本

### 后端

```bash
cd backend
npm run build
npm start
```

### 前端

```bash
cd frontend
npm run build
npm run preview
```

## 项目配置

### 后端配置

- **端口**: 默认 3001，可通过环境变量 `PORT` 修改
- **CORS**: 已启用，允许所有来源
- **模型**: 默认使用 `claude-sonnet-4-5-20250929`

### 前端配置

- **端口**: 默认 3000
- **API 代理**: `/api` 请求自动代理到 `http://localhost:3001`
- **语言**: 默认中文 (zh-CN)

## 故障排除

### 后端无法启动

1. 检查 `ANTHROPIC_API_KEY` 环境变量是否设置
2. 确认端口 3001 未被占用
3. 检查依赖是否正确安装

### 前端无法连接后端

1. 确认后端服务已启动
2. 检查浏览器控制台是否有 CORS 错误
3. 验证代理配置 `vite.config.ts`

### SSE 连接中断

1. 检查网络连接
2. 查看后端日志是否有错误
3. 确认 API Key 有效且有足够配额

## 许可证

MIT

## 相关资源

- [Claude Agent SDK 文档](https://github.com/anthropics/anthropic-sdk-typescript)
- [Ant Design 文档](https://ant.design/)
- [Express 文档](https://expressjs.com/)
- [Vite 文档](https://vitejs.dev/)

## 贡献

欢迎提交 Issue 和 Pull Request！

## 联系方式

如有问题，请提交 Issue 或联系项目维护者。
