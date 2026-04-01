/**
 * Electron 环境类型声明文件
 * 
 * 作用：
 * 1. 为 TypeScript 提供 Electron API 的类型定义
 * 2. 声明全局变量和接口
 * 3. 确保类型安全
 */

/// <reference types="vite/client" />

/**
 * 导入预加载脚本的类型
 */
import type { ElectronAPI } from './preload'

/**
 * 扩展全局 Window 接口
 * 
 * 添加 electronAPI 属性，使 TypeScript 能识别 window.electronAPI
 */
declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}

/**
 * Vite 环境变量
 * 
 * 开发模式下 VITE_DEV_SERVER_URL 会被设置
 */
interface ImportMetaEnv {
  readonly VITE_DEV_SERVER_URL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

/**
 * Electron IPC 类型
 */
declare module 'electron' {
  export interface IpcMain {
    handle(channel: string, listener: (event: IpcMainInvokeEvent, ...args: any[]) => Promise<any> | any): void
  }
  
  export interface IpcRenderer {
    invoke(channel: string, ...args: any[]): Promise<any>
  }
}
