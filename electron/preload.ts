/**
 * Electron 预加载脚本
 * 
 * 核心作用：
 * 1. 在安全隔离环境下暴露必要的 API 给渲染进程
 * 2. 作为主进程和渲染进程之间的安全桥接层
 * 3. 防止渲染进程直接访问 Node.js API（安全）
 * 
 * 安全说明：
 * - 运行在独立的上下文中，与渲染进程隔离
 * - 使用 contextBridge.exposeInMainWorld 仅暴露必要的 API
 * - 渲染进程无法直接访问 require、process 等 Node.js API
 */

import { contextBridge, ipcRenderer } from 'electron'

/**
 * 暴露给渲染进程的 API 对象
 * 
 * 通过 window.electronAPI 访问
 * 
 * 包含的 API：
 * 1. dialog - 对话框相关（文件夹/文件选择、保存）
 * 2. app - 应用相关（获取信息、打开外部链接）
 */
contextBridge.exposeInMainWorld('electronAPI', {
  // ========== 对话框 API ==========
  dialog: {
    /**
     * 打开文件夹选择对话框
     * @returns Promise<string | null> 文件夹路径或 null
     */
    openFolder: () => ipcRenderer.invoke('dialog:openFolder'),
    
    /**
     * 打开文件选择对话框
     * @param filters 文件类型过滤器
     * @returns Promise<string | null> 文件路径或 null
     */
    openFile: (filters: any) => ipcRenderer.invoke('dialog:openFile', filters),
    
    /**
     * 打开保存文件对话框
     * @param defaultPath 默认保存路径
     * @returns Promise<string | null> 保存路径或 null
     */
    saveFile: (defaultPath: string) => ipcRenderer.invoke('dialog:saveFile', defaultPath)
  },
  
  // ========== 应用 API ==========
  app: {
    /**
     * 获取应用信息
     * @returns Promise<{ version: string; platform: string; arch: string; isPackaged: boolean }>
     */
    getInfo: () => ipcRenderer.invoke('app:getInfo'),
    
    /**
     * 在默认浏览器中打开外部链接
     * @param url 链接地址
     */
    openExternal: (url: string) => ipcRenderer.invoke('app:openExternal', url)
  },
  
  // ========== 系统信息 ==========
  /**
   * 当前操作系统平台
   * - 'win32' - Windows
   * - 'darwin' - macOS
   * - 'linux' - Linux
   */
  platform: process.platform,
  
  /**
   * Node.js 版本信息
   */
  versions: process.versions
})

// ========== TypeScript 类型声明 ==========
// 这些类型供渲染进程的 TypeScript 使用

/**
 * 对话框 API 类型定义
 */
export interface DialogAPI {
  openFolder: () => Promise<string | null>
  openFile: (filters: FileFilter[]) => Promise<string | null>
  saveFile: (defaultPath: string) => Promise<string | null>
}

/**
 * 文件类型过滤器
 */
export interface FileFilter {
  name: string
  extensions: string[]
}

/**
 * 应用 API 类型定义
 */
export interface AppAPI {
  getInfo: () => Promise<AppInfo>
  openExternal: (url: string) => Promise<void>
}

/**
 * 应用信息
 */
export interface AppInfo {
  version: string
  platform: string
  arch: string
  isPackaged: boolean
}

/**
 * 完整的 Electron API 类型
 */
export interface ElectronAPI {
  dialog: DialogAPI
  app: AppAPI
  platform: string
  versions: any
}

/**
 * 全局 Window 接口扩展
 * 
 * 通过此声明，TypeScript 能识别 window.electronAPI
 */
declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}

// 导出类型（供其他模块使用）
export type { ElectronAPI, DialogAPI, AppAPI, AppInfo, FileFilter }
