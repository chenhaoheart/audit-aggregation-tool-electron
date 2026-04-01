/**
 * 侧边栏导航组件
 * 
 * 功能：
 * 1. 显示应用标题和副标题
 * 2. 提供页面导航按钮
 * 3. 支持折叠/展开
 * 4. 显示版本信息
 * 
 * Props:
 * - currentPage: 当前激活的页面
 * - onPageChange: 页面切换回调
 * - collapsed: 是否折叠
 * - onToggleCollapse: 折叠切换回调
 */

import React from 'react'

interface SidebarProps {
  /** 当前激活的页面 */
  currentPage: string
  /** 页面切换回调 */
  onPageChange: (page: string) => void
  /** 是否折叠 */
  collapsed: boolean
  /** 折叠切换回调 */
  onToggleCollapse: () => void
}

/**
 * 导航项配置
 */
const navItems = [
  { id: 'check', icon: '🔍', label: '空间数据检查' },
  { id: 'report', icon: '📊', label: '成果报表展示' },
  { id: 'format', icon: '🛠️', label: 'SHP 属性格式化' }
]

/**
 * 侧边栏组件
 */
export function Sidebar({ currentPage, onPageChange, collapsed, onToggleCollapse }: SidebarProps) {
  return (
    // 侧边栏容器：渐变背景，支持过渡动画
    <aside 
      className={`
        bg-gradient-to-b from-slate-800 to-slate-900
        transition-all duration-300 ease-in-out
        flex flex-col h-full
        ${collapsed ? 'w-[60px]' : 'w-[200px]'}
      `}
    >
      {/* ========== 标题区域 ========== */}
      {!collapsed && (
        <div className="p-4 text-center border-b border-slate-700">
          <h1 className="text-white text-lg font-bold">🌏 审核汇集</h1>
          <p className="text-slate-400 text-xs mt-1">风险隐患调查成果审核工具</p>
        </div>
      )}

      {/* ========== 导航按钮区域 ========== */}
      <nav className="flex-1 py-4">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onPageChange(item.id)}
            className={`
              w-full px-4 py-3 text-left
              transition-all duration-200
              flex items-center
              ${currentPage === item.id 
                ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold' 
                : 'text-slate-300 hover:bg-white/10 hover:text-white'}
              ${collapsed ? 'justify-center text-xl px-0' : ''}
            `}
            title={collapsed ? item.label : undefined}
          >
            {/* 图标 */}
            <span className={`${collapsed ? '' : 'mr-3'}`}>{item.icon}</span>
            
            {/* 文字标签（展开时显示） */}
            {!collapsed && (
              <span className="text-sm">{item.label}</span>
            )}
          </button>
        ))}
      </nav>

      {/* ========== 底部区域：折叠按钮 + 版本 ========== */}
      <div className="p-2 border-t border-slate-700">
        {/* 折叠按钮 */}
        <button
          onClick={onToggleCollapse}
          className="w-full px-3 py-2 text-slate-400 hover:text-white hover:bg-white/10 rounded text-sm transition-colors"
        >
          {collapsed ? '▶' : '◀ 收起侧栏'}
        </button>
        
        {/* 版本信息（展开时显示） */}
        {!collapsed && (
          <p className="text-center text-slate-500 text-xs mt-2">Version 2.0.0</p>
        )}
      </div>
    </aside>
  )
}

export default Sidebar
