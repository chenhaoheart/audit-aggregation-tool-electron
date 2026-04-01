/**
 * React 应用入口文件
 * 
 * 功能：
 * 1. 渲染根组件 App
 * 2. 导入全局样式
 * 3. 配置严格模式
 */

import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

// 获取根 DOM 元素
const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error('Failed to find the root element')
}

// 创建 React 根并渲染应用
// React 18 的 createRoot API 支持并发渲染
const root = ReactDOM.createRoot(rootElement)

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
