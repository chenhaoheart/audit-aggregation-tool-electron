/**
 * 通用类型定义
 * 
 * 包含跨模块使用的通用类型和接口
 */

/**
 * API 响应基础结构
 */
export interface ApiResponse<T = any> {
  /** 是否成功 */
  success: boolean
  /** 响应数据 */
  data?: T
  /** 错误信息 */
  error?: string
  /** 错误详情 */
  detail?: string
}

/**
 * 分页参数
 */
export interface PaginationParams {
  /** 页码（从 1 开始） */
  page: number
  /** 每页数量 */
  page_size: number
}

/**
 * 分页响应
 */
export interface PaginatedResponse<T> {
  /** 数据列表 */
  items: T[]
  /** 总数 */
  total: number
  /** 页码 */
  page: number
  /** 每页数量 */
  page_size: number
  /** 总页数 */
  total_pages: number
}

/**
 * 文件过滤器（用于文件选择对话框）
 */
export interface FileFilter {
  /** 过滤器名称 */
  name: string
  /** 文件扩展名列表（不含点） */
  extensions: string[]
}

/**
 * 进度信息
 */
export interface ProgressInfo {
  /** 当前进度（0-100） */
  percent: number
  /** 当前处理项 */
  current: number
  /** 总项数 */
  total: number
  /** 消息 */
  message: string
}

/**
 * 日志条目
 */
export interface LogEntry {
  /** 时间戳 */
  timestamp: string
  /** 日志级别 */
  level: 'info' | 'warning' | 'error' | 'debug'
  /** 消息 */
  message: string
}

/**
 * 应用配置
 */
export interface AppConfig {
  /** 应用版本 */
  version: string
  /** 后端 API 地址 */
  apiBaseUrl: string
  /** 默认导出路径 */
  defaultExportPath: string
  /** 主题：light/dark */
  theme: 'light' | 'dark'
}

/**
 * 用户设置
 */
export interface UserSettings {
  /** 最近使用的文件夹列表 */
  recentFolders: string[]
  /** 最近使用的文件列表 */
  recentFiles: string[]
  /** 窗口位置 */
  windowPosition?: {
    x: number
    y: number
    width: number
    height: number
  }
  /** 侧边栏是否折叠 */
  sidebarCollapsed: boolean
  /** 日志是否可见 */
  logsVisible: boolean
}
