/**
 * 应用根组件
 * 
 * 核心功能：
 * 1. 管理全局状态（当前页面、侧边栏折叠状态）
 * 2. 渲染布局（侧边栏 + 内容区）
 * 3. 页面路由切换
 * 
 * 状态管理：
 * - currentPage: 当前激活的页面标识
 * - sidebarCollapsed: 侧边栏是否折叠
 */

import { useState } from 'react'
import { Sidebar } from './components/Sidebar'
import { CheckPage } from './components/CheckPage'
import { ReportPage } from './components/ReportPage'
import { FormatPage } from './components/FormatPage'

/**
 * 页面类型枚举
 */
type Page = 'check' | 'report' | 'format'

/**
 * 应用根组件
 */
export default function App() {
  // ========== 状态管理 ==========
  
  /** 当前激活的页面 */
  const [currentPage, setCurrentPage] = useState<Page>('check')
  
  /** 侧边栏是否折叠 */
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  // ========== 页面渲染 ==========
  
  /**
   * 根据 currentPage 渲染对应的页面组件
   * 
   * @returns JSX.Element 页面组件
   */
  const renderPage = () => {
    switch (currentPage) {
      case 'check':
        return <CheckPage />
      case 'report':
        return <ReportPage />
      case 'format':
        return <FormatPage />
      default:
        return <CheckPage />
    }
  }

  // ========== 渲染布局 ==========
  
  return (
    // 主容器：flex 布局，占满全屏
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      
      {/* 左侧边栏导航 */}
      <Sidebar
        currentPage={currentPage}
        onPageChange={setCurrentPage}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />
      
      {/* 右侧内容区 */}
      <main className="flex-1 overflow-auto">
        {/* 内容内边距 */}
        <div className="p-6 min-h-full">
          {/* 渲染当前页面 */}
          {renderPage()}
        </div>
      </main>
    </div>
  )
}
