import express, { Request, Response } from 'express';
import cors from 'cors';
import { query } from '@anthropic-ai/claude-agent-sdk';
import { utilitiesServer } from './mcps/mcp-example-server';

const app = express();
const PORT = process.env.PORT || 3001;

// 中间件
app.use(cors());
app.use(express.json());

// 存储会话ID
const sessions = new Map<string, string>();

// 健康检查
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', message: 'Claude Agent Backend is running' });
});

// SSE聊天接口
app.post('/api/chat', async (req: Request, res: Response) => {
  const { message, sessionId } = req.body;

  if (!message) {
    return res.status(400).json({ error: 'Message is required' });
  }

  // 设置SSE headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no'); // 禁用nginx缓冲

  try {
    // 发送初始化消息
    res.write(`data: ${JSON.stringify({ type: 'init', message: 'Connected' })}\n\n`);

    // 调用Claude Agent SDK
    const result = query({
      prompt: message,
      options: {
        resume: sessionId || undefined,
        systemPrompt: "你是一个有帮助的AI助手。你可以使用计算器工具来进行数学计算。",
        mcpServers: {
          utilities: utilitiesServer
        },
        allowedTools: [
          "mcp__utilities__calculator"
        ],
        model: "claude-sonnet-4-5-20250929"
      }
    });

    let currentSessionId = sessionId;

    // 处理消息流
    for await (const msg of result) {
      // 处理系统消息
      if (msg.type === 'system' && msg.subtype === 'init') {
        currentSessionId = msg.session_id;
        res.write(`data: ${JSON.stringify({
          type: 'session',
          sessionId: msg.session_id
        })}\n\n`);
      }

      // 处理assistant消息
      if (msg.type === 'assistant') {
        const content = msg.message?.content;
        if (content && Array.isArray(content)) {
          for (const block of content) {
            if (block.type === 'text') {
              // 实现字符级流式输出，模拟打字效果
              const text = block.text;
              const chunkSize = 3; // 每次发送3个字符
              const delay = 10; // 每次延迟10毫秒

              for (let i = 0; i < text.length; i += chunkSize) {
                const chunk = text.slice(i, i + chunkSize);
                res.write(`data: ${JSON.stringify({
                  type: 'text',
                  content: chunk
                })}\n\n`);

                // 添加小延迟，让流式效果更明显
                if (i + chunkSize < text.length) {
                  await new Promise(resolve => setTimeout(resolve, delay));
                }
              }
            } else if (block.type === 'tool_use') {
              res.write(`data: ${JSON.stringify({
                type: 'tool_use',
                toolName: block.name,
                toolInput: block.input
              })}\n\n`);
            }
          }
        }
      }

      // 处理tool_result消息
      if (msg.type === 'user' && msg.tool_use_result) {
        const result = msg.tool_use_result;
        if (result.content && Array.isArray(result.content)) {
          for (const block of result.content) {
            if (block.type === 'text') {
              res.write(`data: ${JSON.stringify({
                type: 'tool_result',
                content: block.text
              })}\n\n`);
            }
          }
        }
      }

      // 处理result消息
      if (msg.type === 'result') {
        res.write(`data: ${JSON.stringify({
          type: 'result',
          subtype: msg.subtype,
          usage: msg.usage
        })}\n\n`);
      }
    }

    // 发送完成消息
    res.write(`data: ${JSON.stringify({ type: 'done' })}\n\n`);
    res.end();

  } catch (error) {
    console.error('Error in chat endpoint:', error);
    res.write(`data: ${JSON.stringify({
      type: 'error',
      message: error instanceof Error ? error.message : 'Unknown error'
    })}\n\n`);
    res.end();
  }
});

// 获取会话历史
app.get('/api/sessions/:sessionId', (req: Request, res: Response) => {
  const { sessionId } = req.params;
  // 这里可以扩展会话管理功能
  res.json({ sessionId, exists: sessions.has(sessionId) });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`🚀 Claude Agent Backend server is running on http://localhost:${PORT}`);
  console.log(`📡 SSE chat endpoint: http://localhost:${PORT}/api/chat`);
  console.log(`💚 Health check: http://localhost:${PORT}/health`);
});
