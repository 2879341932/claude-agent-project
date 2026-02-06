import React from 'react';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { ChatInterface } from './components/ChatInterface';
import './App.css';

const App: React.FC = () => {
  return (
    <ConfigProvider locale={zhCN}>
      <div className="App">
        <ChatInterface />
      </div>
    </ConfigProvider>
  );
};

export default App;
