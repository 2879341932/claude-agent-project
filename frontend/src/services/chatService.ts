import { SSEMessage } from '../types';

export class ChatService {
  private baseUrl: string;

  constructor(baseUrl: string = '/api') {
    this.baseUrl = baseUrl;
  }

  async sendMessage(
    message: string,
    sessionId: string | null,
    onMessage: (message: SSEMessage) => void,
    onError: (error: Error) => void,
    onComplete: () => void
  ): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message,
          sessionId,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error('Response body is not readable');
      }

      let buffer = ''; // 缓冲区用于处理不完整的数据块

      while (true) {
        const { done, value } = await reader.read();

        // 如果有数据，先处理数据
        if (value) {
          // 将新数据添加到缓冲区
          buffer += decoder.decode(value, { stream: true });

          // 按行分割，保留最后一个可能不完整的部分
          const lines = buffer.split('\n');
          buffer = lines.pop() || ''; // 保存最后一个可能不完整的行

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const data = JSON.parse(line.substring(6));
                onMessage(data as SSEMessage);
              } catch (e) {
                console.error('Error parsing SSE message:', e, 'Line:', line);
              }
            }
          }
        }

        // 流结束，处理缓冲区中的剩余数据
        if (done) {
          if (buffer.trim() && buffer.startsWith('data: ')) {
            try {
              const data = JSON.parse(buffer.substring(6));
              onMessage(data as SSEMessage);
            } catch (e) {
              console.error('Error parsing final SSE message:', e);
            }
          }
          onComplete();
          break;
        }
      }
    } catch (error) {
      onError(error as Error);
    }
  }

  async checkHealth(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl.replace('/api', '')}/health`);
      return response.ok;
    } catch {
      return false;
    }
  }
}

export const chatService = new ChatService();
