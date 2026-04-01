/**
 * Electron 主进程入口文件
 * 
 * 核心功能：
 * 1. 创建和管理浏览器窗口
 * 2. 启动 FastAPI 后端服务（Python 子进程）
 * 3. 注册 IPC 处理器（对话框、文件操作等）
 * 4. 管理应用生命周期
 * 
 * 安全配置：
 * - contextIsolation: true - 隔离上下文，防止原型污染攻击
 * - nodeIntegration: false - 禁用 Node.js API 直接访问
 * - preload 脚本 - 仅暴露必要的 API 给渲染进程
 */

import { app, BrowserWindow, ipcMain, dialog, shell } from 'electron'
import path from 'path'
import { spawn, ChildProcess } from 'child_process'
import { fileURLToPath } from 'url'

// 获取当前文件目录（ESM 模块兼容）
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// 全局变量
let mainWindow: BrowserWindow | null = null
let backendProcess: ChildProcess | null = null

/**
 * 创建主窗口
 * 
 * 窗口配置说明：
 * - width/height: 默认窗口尺寸 1400x900
 * - minWidth/minHeight: 最小窗口尺寸 1200x800
 * - title: 窗口标题
 * - icon: 应用图标
 * - webPreferences: 安全相关配置
 */
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1200,
    minHeight: 800,
    title: '审核汇集工具',
    icon: path.join(__dirname, '../public/icon.png'),
    show: false, // 先隐藏，加载完成后显示
    backgroundColor: '#f0f2f5', // 背景色，避免白屏闪烁
    webPreferences: {
      // 预加载脚本路径（IPC 桥接）
      preload: path.join(__dirname, 'preload.js'),
      // 安全隔离（必须为 true，防止原型污染）
      contextIsolation: true,
      // 禁用 Node 集成（安全，防止 XSS 攻击）
      nodeIntegration: false,
      // 允许渲染进程访问文件系统（通过 IPC）
      sandbox: false,
      // 启用远程模块（可选，如需使用 remote 模块）
      enableRemoteModule: false
    }
  })

  // 加载页面
  if (process.env.VITE_DEV_SERVER_URL) {
    // 开发模式：加载 Vite 开发服务器
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL)
    // 打开开发者工具
    mainWindow.webContents.openDevTools()
  } else {
    // 生产模式：加载打包后的 HTML
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }

  // 窗口准备好后显示
  mainWindow.once('ready-to-show', () => {
    mainWindow?.show()
  })

  // 处理窗口中的外部链接（在默认浏览器中打开）
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      shell.openExternal(url)
      return { action: 'deny' }
    }
    return { action: 'allow' }
  })

  // 窗口关闭事件
  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

/**
 * 启动 FastAPI 后端服务
 * 
 * 启动流程：
 * 1. 确定 Python 解释器路径
 * 2. 定位后端 main.py 脚本
 * 3. 启动子进程
 * 4. 监听子进程输出
 * 
 * 注意：打包后需要正确定位 backend 目录
 */
function startBackend() {
  // 确定后端目录（支持打包后路径）
  const backendPath = app.isPackaged
    ? path.join(process.resourcesPath, 'backend')
    : path.join(__dirname, '../backend')
  
  const pythonScript = path.join(backendPath, 'main.py')
  
  // 确定 Python 解释器
  let pythonExe = 'python'
  if (process.platform === 'win32') {
    // Windows 尝试多个 Python 路径
    const possiblePaths = [
      'python',
      'python3',
      'python3.10',
      'python3.11',
      path.join(process.env.LOCALAPPDATA || '', 'Programs', 'Python', 'Python311', 'python.exe'),
      path.join(process.env.LOCALAPPDATA || '', 'Programs', 'Python', 'Python310', 'python.exe')
    ]
    // 使用第一个可用的路径
    pythonExe = possiblePaths[0]
  }
  
  console.log(`[Main] Starting backend from: ${backendPath}`)
  console.log(`[Main] Python script: ${pythonScript}`)
  console.log(`[Main] Python executable: ${pythonExe}`)
  
  // 启动子进程
  backendProcess = spawn(pythonExe, [pythonScript], {
    cwd: backendPath,
    env: { 
      ...process.env, 
      PYTHONIOENCODING: 'utf-8',
      PYTHONPATH: backendPath
    },
    shell: process.platform === 'win32' // Windows 需要使用 shell
  })

  // 监听标准输出
  backendProcess.stdout?.on('data', (data: Buffer) => {
    console.log(`[Backend] ${data.toString()}`)
  })

  // 监听错误输出
  backendProcess.stderr?.on('data', (data: Buffer) => {
    console.error(`[Backend Error] ${data.toString()}`)
  })

  // 监听进程退出
  backendProcess.on('exit', (code, signal) => {
    console.log(`[Backend] Process exited with code ${code}, signal ${signal}`)
    backendProcess = null
  })

  // 监听进程错误
  backendProcess.on('error', (err) => {
    console.error(`[Backend] Failed to start backend: ${err.message}`)
  })
}

/**
 * 注册 IPC 处理器
 * 
 * IPC（Inter-Process Communication）用于主进程和渲染进程之间的通信
 * 
 * 暴露的 API：
 * 1. dialog:openFolder - 打开文件夹选择对话框
 * 2. dialog:openFile - 打开文件选择对话框
 * 3. dialog:saveFile - 打开保存文件对话框
 */
function registerIpcHandlers() {
  /**
   * 打开文件夹选择对话框
   * @returns 文件夹路径或 null
   */
  ipcMain.handle('dialog:openFolder', async () => {
    const result = await dialog.showOpenDialog(mainWindow!, {
      properties: ['openDirectory', 'createDirectory']
    })
    return result.filePaths[0] || null
  })

  /**
   * 打开文件选择对话框
   * @param _event IPC 事件
   * @param filters 文件类型过滤器
   * @returns 文件路径或 null
   */
  ipcMain.handle('dialog:openFile', async (_event, filters) => {
    const result = await dialog.showOpenDialog(mainWindow!, {
      properties: ['openFile'],
      filters: filters || []
    })
    return result.filePaths[0] || null
  })

  /**
   * 打开保存文件对话框
   * @param _event IPC 事件
   * @param defaultPath 默认路径
   * @returns 保存路径或 null
   */
  ipcMain.handle('dialog:saveFile', async (_event, defaultPath) => {
    const result = await dialog.showSaveDialog(mainWindow!, {
      defaultPath: defaultPath || ''
    })
    return result.filePath || null
  })

  /**
   * 获取应用信息
   * @returns 应用版本、平台等信息
   */
  ipcMain.handle('app:getInfo', async () => {
    return {
      version: app.getVersion(),
      platform: process.platform,
      arch: process.arch,
      isPackaged: app.isPackaged
    }
  })

  /**
   * 打开外部链接
   * @param _event IPC 事件
   * @param url 链接地址
   */
  ipcMain.handle('app:openExternal', async (_event, url: string) => {
    shell.openExternal(url)
  })
}

// ========== 应用生命周期事件 ==========

/**
 * 应用就绪时创建窗口
 * 
 * 启动顺序：
 * 1. 启动后端服务
 * 2. 注册 IPC 处理器
 * 3. 创建主窗口
 */
app.whenReady().then(() => {
  console.log('[Main] Application ready')
  startBackend()
  registerIpcHandlers()
  createWindow()
})

/**
 * 所有窗口关闭时退出应用
 * 
 * macOS 除外：关闭窗口不会退出应用（Dock 图标仍在）
 */
app.on('window-all-closed', () => {
  console.log('[Main] All windows closed')
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

/**
 * macOS 激活时重新创建窗口
 * 
 * 当用户点击 Dock 图标时，如果窗口已关闭则重新创建
 */
app.on('activate', () => {
  console.log('[Main] Application activated')
  if (mainWindow === null) {
    createWindow()
  }
})

/**
 * 应用退出前清理
 * 
 * 清理工作：
 * 1. 终止后端 Python 进程
 * 2. 释放资源
 */
app.on('will-quit', (event) => {
  console.log('[Main] Application will quit')
  
  if (backendProcess) {
    console.log('[Main] Terminating backend process...')
    
    // 优雅终止（给进程清理时间）
    backendProcess.on('exit', () => {
      console.log('[Main] Backend process terminated')
    })
    
    // Windows 使用 taskkill，Unix 使用 SIGTERM
    if (process.platform === 'win32') {
      spawn('taskkill', ['/pid', backendProcess.pid!.toString(), '/f', '/t'])
    } else {
      backendProcess.kill('SIGTERM')
    }
  }
})

/**
 * 第二个实例启动时聚焦到主窗口
 * 
 * 防止用户启动多个应用实例
 */
const gotTheLock = app.requestSingleInstanceLock()
if (!gotTheLock) {
  console.log('[Main] Another instance is running, quitting...')
  app.quit()
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) {
        mainWindow.restore()
      }
      mainWindow.focus()
    }
  })
}

// ========== 导出类型 ==========

export interface ElectronAPI {
  dialog: {
    openFolder: () => Promise<string | null>
    openFile: (filters: any) => Promise<string | null>
    saveFile: (defaultPath: string) => Promise<string | null>
  }
  app: {
    getInfo: () => Promise<{ version: string; platform: string; arch: string; isPackaged: boolean }>
    openExternal: (url: string) => Promise<void>
  }
}
