import React, { useState, useEffect, useRef } from 'react';
import { Input, Button, message as antMessage, Spin } from 'antd';
import { SendOutlined, RobotOutlined, UserOutlined, ToolOutlined, ThunderboltOutlined, CodeOutlined, BookOutlined, QuestionCircleOutlined } from '@ant-design/icons';
import { ChatMessage, SSEMessage } from '../types';
import { chatService } from '../services/chatService';
import './ChatInterface.scss';

const { TextArea } = Input;

// 快捷问题列表
const quickQuestions = [
  { icon: <ThunderboltOutlined />, text: '解释一下什么是人工智能' },
  { icon: <CodeOutlined />, text: '帮我写一个Python排序算法' },
  { icon: <BookOutlined />, text: '总结一篇文章的要点' },
  { icon: <QuestionCircleOutlined />, text: '帮我做一道数学计算题' },
];

export const ChatInterface: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const currentAssistantMessageRef = useRef<string>('');
  const currentAssistantMessageIdRef = useRef<string | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const addMessage = (message: ChatMessage) => {
    setMessages(prev => [...prev, message]);
  };

  const updateLastMessage = (content: string) => {
    currentAssistantMessageRef.current += content;

    setMessages(prev => {
      const newMessages = [...prev];
      const messageIndex = newMessages.findIndex(m => m.id === currentAssistantMessageIdRef.current);

      if (messageIndex !== -1) {
        newMessages[messageIndex] = {
          ...newMessages[messageIndex],
          content: currentAssistantMessageRef.current,
        };
      }
      return newMessages;
    });
  };

  const handleSend = async (text?: string) => {
    const messageText = text || inputValue;
    if (!messageText.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: messageText,
      timestamp: Date.now(),
    };

    addMessage(userMessage);
    setInputValue('');
    setIsLoading(true);
    currentAssistantMessageRef.current = '';

    const assistantMessageId = (Date.now() + 1).toString();
    const assistantMessage: ChatMessage = {
      id: assistantMessageId,
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
    };
    currentAssistantMessageIdRef.current = assistantMessageId;
    addMessage(assistantMessage);

    try {
      await chatService.sendMessage(
        userMessage.content,
        sessionId,
        (sseMessage: SSEMessage) => {
          handleSSEMessage(sseMessage);
        },
        (error: Error) => {
          antMessage.error(`错误: ${error.message}`);
          setIsLoading(false);
        },
        () => {
          setIsLoading(false);
        }
      );
    } catch (error) {
      antMessage.error('发送消息失败');
      setIsLoading(false);
    }
  };

  const handleSSEMessage = (sseMessage: SSEMessage) => {
    switch (sseMessage.type) {
      case 'session':
        if (sseMessage.sessionId) {
          setSessionId(sseMessage.sessionId);
        }
        break;

      case 'text':
        if (sseMessage.content) {
          updateLastMessage(sseMessage.content);
        }
        break;

      case 'tool_use':
        if (sseMessage.toolName) {
          const toolMessage: ChatMessage = {
            id: Date.now().toString(),
            role: 'tool',
            content: `使用工具: ${sseMessage.toolName}`,
            timestamp: Date.now(),
            toolName: sseMessage.toolName,
            toolInput: sseMessage.toolInput,
          };
          addMessage(toolMessage);
        }
        break;

      case 'tool_result':
        if (sseMessage.content) {
          const toolResultMessage: ChatMessage = {
            id: Date.now().toString(),
            role: 'tool',
            content: `工具结果: ${sseMessage.content}`,
            timestamp: Date.now(),
          };
          addMessage(toolResultMessage);
        }
        break;

      case 'error':
        antMessage.error(sseMessage.message || '发生错误');
        break;

      case 'done':
        setIsLoading(false);
        break;
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleQuickQuestion = (question: string) => {
    handleSend(question);
  };

  const renderToolMessage = (msg: ChatMessage) => (
    <div key={msg.id} className="tool-message">
      <div className="tool-card">
        <ToolOutlined className="tool-icon" />
        <div className="tool-content">
          <span className="tool-name">{msg.content}</span>
          {msg.toolInput && (
            <pre className="tool-input">{JSON.stringify(msg.toolInput, null, 2)}</pre>
          )}
        </div>
      </div>
    </div>
  );

  const renderMessage = (msg: ChatMessage) => {
    const isUser = msg.role === 'user';
    const isTool = msg.role === 'tool';

    if (isTool) {
      return renderToolMessage(msg);
    }

    return (
      <div key={msg.id} className={`message-row ${isUser ? 'user' : 'assistant'}`}>
        <div className="message-avatar">
          {isUser ? <UserOutlined /> : <RobotOutlined />}
        </div>
        <div className="message-content">
          <div className="message-bubble">
            {msg.content || (
              <div className="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderWelcome = () => (
    <div className="welcome-container">
      <div className="welcome-logo">
        <RobotOutlined />
      </div>
      <h1 className="welcome-title">Claude Agent</h1>
      <p className="welcome-subtitle">智能AI助手，随时为您解答问题</p>

      <div className="quick-actions">
        {quickQuestions.map((item, index) => (
          <button
            key={index}
            className="quick-action-btn"
            onClick={() => handleQuickQuestion(item.text)}
          >
            <span className="quick-icon">{item.icon}</span>
            <span className="quick-text">{item.text}</span>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="chat-page">
      {/* 消息区域 */}
      <div className="messages-area">
        <div className="messages-wrapper">
          {messages.length === 0 ? (
            renderWelcome()
          ) : (
            <div className="messages-list">
              {messages.map(renderMessage)}

              {isLoading && messages[messages.length - 1]?.content === '' && (
                <div className="thinking-indicator">
                  <Spin size="small" />
                  <span>正在思考中...</span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>
      </div>

      {/* 输入区域 */}
      <div className="input-area">
        <div className="input-wrapper">
          <TextArea
            value={inputValue}
            onChange={e => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="发送消息..."
            autoSize={{ minRows: 1, maxRows: 6 }}
            disabled={isLoading}
            className="message-input"
          />
          <Button
            type="primary"
            icon={<SendOutlined />}
            onClick={() => handleSend()}
            loading={isLoading}
            disabled={!inputValue.trim()}
            className="send-btn"
          />
        </div>
        <p className="input-hint">按 Enter 发送，Shift + Enter 换行</p>
      </div>
    </div>
  );
};
