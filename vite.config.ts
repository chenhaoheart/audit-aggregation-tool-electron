/**
 * Vite 配置文件
 * 
 * 功能说明：
 * 1. 配置 React 插件支持 JSX/TSX
 * 2. 设置路径别名 @ 指向 src 目录
 * 3. 配置 Electron 主进程和预加载脚本的构建
 * 4. 开发服务器代理配置（转发 API 请求到 FastAPI 后端）
 */

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import electron from 'vite-plugin-electron'
import renderer from 'vite-plugin-electron-renderer'

export default defineConfig({
  plugins: [
    react(),
    // Electron 主进程插件
    electron([
      {
        // 主进程入口
        entry: 'electron/main.ts',
        vite: {
          build: {
            outDir: 'dist-electron',
            rollupOptions: {
              external: ['electron']
            }
          }
        }
      },
      {
        // 预加载脚本入口
        entry: 'electron/preload.ts',
        onstart(options) {
          // 通知 Electron 重新加载页面
          options.reload()
        },
        vite: {
          build: {
            outDir: 'dist-electron'
          }
        }
      }
    ]),
    // Electron 渲染进程插件
    renderer()
  ],
  resolve: {
    alias: {
      // 设置 @ 别名指向 src 目录，简化导入路径
      '@': path.resolve(__dirname, './src')
    }
  },
  base: './',
  server: {
    port: 5173,
    // 代理配置：将 /api 请求转发到 FastAPI 后端
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        secure: false
      }
    }
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'index.html')
      }
    }
  }
})
