# 审核汇集工具 - Electron + React + FastAPI 架构迁移文档

> 从 PySide6 桌面应用到现代化 Electron 架构的完整迁移指南  
> 版本：1.0.0 | 创建日期：2026-04-01

---

## 📋 目录

1. [项目概述](#1-项目概述)
2. [架构对比](#2-架构对比)
3. [技术栈详解](#3-技术栈详解)
4. [项目结构](#4-项目结构)
5. [核心模块详解](#5-核心模块详解)
6. [代码实现](#6-代码实现)
7. [API 接口设计](#7-api-接口设计)
8. [构建与打包](#8-构建与打包)
9. [开发指南](#9-开发指南)
10. [常见问题](#10-常见问题)

---

## 1. 项目概述

### 1.1 项目背景

**审核汇集工具** 是用于青海省空间数据检查的桌面应用程序，主要功能包括：

- **空间数据检查**：验证 SHP 文件与水系数据的匹配关系
- **成果报表展示**：加载、展示和导出 Excel 报表数据
- **SHP 属性格式化**：批量格式化 SHP 文件属性表

### 1.2 迁移目标

| 目标 | 说明 |
|------|------|
| **跨平台支持** | Windows/macOS/Linux 统一体验 |
| **现代化 UI** | React + Tailwind 实现响应式设计 |
| **前后端分离** | FastAPI 提供 RESTful API |
| **可维护性** | TypeScript 类型安全，组件化开发 |
| **性能优化** | 多进程架构，避免 UI 阻塞 |

### 1.3 核心功能保持不变

```
┌─────────────────────────────────────────────────────────────┐
│                      用户可见功能                            │
├─────────────────────────────────────────────────────────────┤
│  ✅ 空间数据检查（水系匹配验证）                              │
│  ✅ 成果报表加载与展示（3 个附表）                             │
│  ✅ 数据检查结果导出（Excel）                                 │
│  ✅ SHP 属性格式化（ArcGIS 依赖）                              │
│  ✅ 字段映射配置（自定义映射规则）                            │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. 架构对比

### 2.1 原架构 (PySide6)

```
┌─────────────────────────────────────────────────────────────┐
│                      main.py (Qt 应用)                       │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────┐ │
│  │  ui/            │  │  core/          │  │  utils/     │ │
│  │  main_window.py │  │  checker.py     │  │  data_      │ │
│  │  report_page.py │  │  shp_formatter  │  │  checker.py │ │
│  │  format_page.py │  │  config_mgr.py  │  │  ...        │ │
│  └─────────────────┘  └─────────────────┘  └─────────────┘ │
├─────────────────────────────────────────────────────────────┤
│                    PySide6 (Qt6)                             │
├─────────────────────────────────────────────────────────────┤
│                    Python 3.10+                              │
└─────────────────────────────────────────────────────────────┘
```

**架构特点：**
- 单进程架构，UI 和业务逻辑在同一进程
- Qt Signals/Slots 进行组件通信
- PyInstaller 打包为单文件 exe
- 样式使用 Qt Stylesheet

**局限性：**
- Windows only（macOS/Linux 支持有限）
- UI 组件定制困难
- 无法利用现代 Web 生态
- 打包体积大（~200MB）

### 2.2 新架构 (Electron + React + FastAPI)

```
┌─────────────────────────────────────────────────────────────────────┐
│                         Electron 主进程                              │
│  ┌─────────────────────────────────────────────────────────────────┐│
│  │  main.ts - 创建窗口、管理生命周期、IPC 通信                        ││
│  └─────────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────────┘
                              ↕ IPC
┌─────────────────────────────────────────────────────────────────────┐
│                       React 渲染进程                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────────┐  │
│  │  Sidebar.tsx │  │  CheckPage   │  │  ReportPage.tsx          │  │
│  │  侧边栏导航   │  │  空间数据检查  │  │  成果报表展示             │  │
│  └──────────────┘  └──────────────┘  └──────────────────────────┘  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────────┐  │
│  │  FormatPage  │  │  API Service │  │  TypeScript Types        │  │
│  │  SHP 格式化   │  │  请求封装     │  │  接口定义                 │  │
│  └──────────────┘  └──────────────┘  └──────────────────────────┘  │
├─────────────────────────────────────────────────────────────────────┤
│                    Vite + React 18 + Tailwind                       │
└─────────────────────────────────────────────────────────────────────┘
                              ↕ HTTP/REST
┌─────────────────────────────────────────────────────────────────────┐
│                      FastAPI 后端进程                                │
│  ┌────────────────────────────────────────────────────────────────┐ │
│  │  routers/           │  core/            │  utils/              │ │
│  │  checker.py         │  checker.py       │  file_utils.py       │ │
│  │  report.py          │  report_reader.py │  encoding.py         │ │
│  │  formatter.py       │  shp_formatter.py │  config.py           │ │
│  └────────────────────────────────────────────────────────────────┘ │
├─────────────────────────────────────────────────────────────────────┤
│                    Python 3.10+ + FastAPI + Uvicorn                 │
└─────────────────────────────────────────────────────────────────────┘
```

**架构优势：**
- 三进程分离（主进程/渲染进程/后端进程）
- 前后端完全解耦
- 利用 Web 生态（npm 包、React 组件）
- 跨平台一致体验
- 打包体积优化（~100MB）

---

## 3. 技术栈详解

### 3.1 Electron (桌面容器)

**作用：** 提供跨平台桌面应用容器，集成 Chromium 和 Node.js

**核心模块：**
```typescript
// electron/main.ts
import { app, BrowserWindow, ipcMain } from 'electron'
import path from 'path'

// 创建主窗口
function createWindow() {
  const win = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  })
  
  // 加载 Vite 开发的页面
  if (process.env.VITE_DEV_SERVER_URL) {
    win.loadURL(process.env.VITE_DEV_SERVER_URL)
  } else {
    win.loadFile(path.join(__dirname, '../dist/index.html'))
  }
}
```

**关键配置：**
- `contextIsolation: true` - 安全隔离
- `preload` 脚本 - IPC 桥接
- `nodeIntegration: false` - 禁用 Node 集成（安全）

### 3.2 React 18 + TypeScript (前端框架)

**作用：** 构建组件化、类型安全的用户界面

**核心特性：**
- **组件化开发**：每个页面/功能都是独立组件
- **TypeScript 类型安全**：编译时检查，减少运行时错误
- **Hooks API**：状态管理和副作用处理
- **Virtual DOM**：高效渲染更新

**示例组件：**
```typescript
// src/components/CheckPage.tsx
import { useState } from 'react'
import { api } from '../services/api'

interface CheckResult {
  file_name: string
  status: '通过' | '不通过'
  total_records: number
  valid_records: number
}

export function CheckPage() {
  const [folderPath, setFolderPath] = useState('')
  const [results, setResults] = useState<CheckResult[]>([])
  const [loading, setLoading] = useState(false)

  const handleCheck = async () => {
    setLoading(true)
    try {
      const data = await api.checkSpaceData(folderPath)
      setResults(data.results)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6">
      <input 
        value={folderPath}
        onChange={(e) => setFolderPath(e.target.value)}
        className="border rounded px-4 py-2"
      />
      <button 
        onClick={handleCheck}
        disabled={loading}
        className="bg-blue-500 text-white px-6 py-2 rounded"
      >
        {loading ? '检查中...' : '开始检查'}
      </button>
    </div>
  )
}
```

### 3.3 Tailwind CSS (样式框架)

**作用：** 原子化 CSS，快速构建一致的设计系统

**核心优势：**
- **无需写 CSS 文件**：直接在 JSX 中使用类名
- **设计系统**：内置颜色、间距、字体等 token
- **响应式**：`md:`, `lg:` 前缀实现断点
- **自定义配置**：`tailwind.config.js` 扩展主题

**样式对照表：**

| Qt Stylesheet | Tailwind CSS | 说明 |
|--------------|--------------|------|
| `background: qlineargradient(...)` | `bg-gradient-to-r from-blue-500 to-purple-600` | 渐变背景 |
| `border-radius: 8px` | `rounded-lg` | 圆角 |
| `padding: 10px 20px` | `px-5 py-2.5` | 内边距 |
| `font-weight: bold` | `font-semibold` | 粗体 |
| `color: #2c3e50` | `text-slate-700` | 文字颜色 |

### 3.4 FastAPI (后端 API)

**作用：** 提供高性能 RESTful API，处理业务逻辑

**核心特性：**
- **自动文档**：Swagger UI (`/docs`) 和 ReDoc (`/redoc`)
- **类型验证**：Pydantic 模型自动验证请求/响应
- **异步支持**：`async/await` 非阻塞 I/O
- **依赖注入**：可复用的依赖系统

**API 示例：**
```python
# backend/routers/checker.py
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from backend.core.checker import WaterSystemChecker

router = APIRouter(prefix='/api/checker', tags=['空间数据检查'])

class CheckRequest(BaseModel):
    folder_path: str
    water_system_shp: str

class CheckResponse(BaseModel):
    success: bool
    results: list
    message: str

@router.post('/start', response_model=CheckResponse)
async def start_check(request: CheckRequest):
    """开始空间数据检查"""
    try:
        checker = WaterSystemChecker(
            folder_path=request.folder_path,
            water_system_shp=request.water_system_shp
        )
        results = checker.process_all()
        return CheckResponse(
            success=True,
            results=results,
            message='检查完成'
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
```

### 3.5 Vite (构建工具)

**作用：** 快速开发和构建 React 应用

**核心优势：**
- **极速启动**：基于 ESM 的按需编译
- **热更新 (HMR)**：修改代码即时反映
- **优化构建**：Rollup 打包，代码分割
- **插件生态**：丰富的插件支持

**配置文件：**
```typescript
// vite.config.ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  },
  base: './',
  build: {
    outDir: 'dist',
    sourcemap: true
  }
})
```

---

## 4. 项目结构

### 4.1 完整目录树

```
audit-aggregation-tool-electron/
│
├── 📄 package.json              # Node.js 项目配置
├── 📄 requirements.txt          # Python 依赖
├── 📄 electron-builder.yml      # Electron 打包配置
├── 📄 vite.config.ts            # Vite 构建配置
├── 📄 tailwind.config.js        # Tailwind 配置
├── 📄 tsconfig.json             # TypeScript 配置
│
├── 📁 electron/                 # Electron 主进程
│   ├── main.ts                  # 主进程入口
│   ├── preload.ts               # 预加载脚本 (IPC 桥接)
│   └── electron-env.d.ts        # 类型定义
│
├── 📁 src/                      # React 前端源码
│   ├── main.tsx                 # React 入口
│   ├── App.tsx                  # 根组件
│   ├── index.css                # 全局样式
│   │
│   ├── 📁 components/           # UI 组件
│   │   ├── Sidebar.tsx          # 侧边栏导航
│   │   ├── CheckPage.tsx        # 空间数据检查页面
│   │   ├── ReportPage.tsx       # 成果报表页面
│   │   ├── FormatPage.tsx       # SHP 格式化页面
│   │   ├── DataTable.tsx        # 通用数据表格
│   │   ├── FilterBar.tsx        # 筛选工具栏
│   │   └── StatusBadge.tsx      # 状态徽章
│   │
│   ├── 📁 hooks/                # 自定义 Hooks
│   │   ├── useCheck.ts          # 检查逻辑 Hook
│   │   ├── useReport.ts         # 报表逻辑 Hook
│   │   └── useFormat.ts         # 格式化逻辑 Hook
│   │
│   ├── 📁 services/             # API 服务
│   │   ├── api.ts               # HTTP 客户端封装
│   │   └── electron.ts          # Electron IPC 封装
│   │
│   ├── 📁 types/                # TypeScript 类型
│   │   ├── checker.ts           # 检查相关类型
│   │   ├── report.ts            # 报表相关类型
│   │   └── common.ts            # 通用类型
│   │
│   └── 📁 utils/                # 工具函数
│       ├── formatters.ts        # 数据格式化
│       └── validators.ts        # 数据验证
│
├── 📁 backend/                  # Python FastAPI 后端
│   ├── main.py                  # FastAPI 入口
│   ├── config.py                # 配置管理
│   │
│   ├── 📁 routers/              # API 路由
│   │   ├── checker.py           # 检查接口
│   │   ├── report.py            # 报表接口
│   │   └── formatter.py         # 格式化接口
│   │
│   ├── 📁 core/                 # 核心业务逻辑
│   │   ├── checker.py           # 空间数据检查器
│   │   ├── report_reader.py     # 报表读取器
│   │   ├── shp_formatter.py     # SHP 格式化器
│   │   └── config_manager.py    # 配置管理
│   │
│   ├── 📁 models/               # Pydantic 模型
│   │   ├── checker.py           # 检查请求/响应模型
│   │   ├── report.py            # 报表模型
│   │   └── common.py            # 通用模型
│   │
│   └── 📁 utils/                # 工具函数
│       ├── file_utils.py        # 文件操作
│       ├── encoding.py          # 编码处理
│       └── excel_export.py      # Excel 导出
│
├── 📁 public/                   # 静态资源
│   ├── icon.ico                 # 应用图标
│   └── icon.png
│
└── 📁 scripts/                  # 构建脚本
    ├── build-win.sh             # Windows 构建
    └── build-mac.sh             # macOS 构建
```

### 4.2 文件详细说明

#### 4.2.1 配置文件

| 文件 | 作用 | 关键配置项 |
|------|------|-----------|
| `package.json` | Node 项目配置 | 依赖、脚本、Electron 入口 |
| `requirements.txt` | Python 依赖 | FastAPI、geopandas、openpyxl |
| `electron-builder.yml` | 打包配置 | 输出格式、文件包含、签名 |
| `vite.config.ts` | Vite 构建 | 别名、代理、输出目录 |
| `tailwind.config.js` | Tailwind 主题 | 颜色、字体、断点扩展 |
| `tsconfig.json` | TypeScript | 严格模式、路径映射 |

#### 4.2.2 Electron 主进程

| 文件 | 作用 | 核心功能 |
|------|------|---------|
| `main.ts` | 主进程入口 | 创建窗口、IPC 处理、生命周期 |
| `preload.ts` | 预加载脚本 | 暴露安全 API 给渲染进程 |
| `electron-env.d.ts` | 类型定义 | TypeScript 类型声明 |

#### 4.2.3 React 前端

| 文件/目录 | 作用 | 核心功能 |
|----------|------|---------|
| `main.tsx` | React 入口 | 渲染根组件、注册 Service Worker |
| `App.tsx` | 根组件 | 路由、布局、全局状态 |
| `components/` | UI 组件 | 可复用的界面元素 |
| `hooks/` | 自定义 Hooks | 封装业务逻辑 |
| `services/` | API 服务 | HTTP 请求封装 |
| `types/` | TypeScript 类型 | 接口定义、类型安全 |

#### 4.2.4 FastAPI 后端

| 文件/目录 | 作用 | 核心功能 |
|----------|------|---------|
| `main.py` | FastAPI 入口 | 注册路由、CORS、中间件 |
| `routers/` | API 路由 | RESTful 端点定义 |
| `core/` | 核心逻辑 | 业务规则、数据处理 |
| `models/` | Pydantic 模型 | 请求/响应验证 |
| `utils/` | 工具函数 | 文件、编码、导出 |

---

## 5. 核心模块详解

### 5.1 空间数据检查模块

#### 5.1.1 功能概述

检查空间数据（SHP 文件）与水系数据的匹配关系，验证数据完整性和一致性。

#### 5.1.2 检查规则

| 图层类型 | 检查项 | 规则说明 |
|---------|--------|---------|
| **水系图层** | 河流代码长度 | 必须为 17 位 |
| | 河流代码唯一性 | 不能重复 |
| **断面平面位置 L.shp** | 河流代码 | 17 位，必须在水系中 |
| | 河流名称 | 必须与水系一致 |
| | 编号 | 23 位，前 17 位=河流代码，后 5 位=断面名称后 5 位 |
| | 名称格式 | 河流名称+CS+3 位数字 |
| **防治对象分布 P.shp** | 河流代码 | 17 位，必须在水系中 |
| | 河流名称 | 必须与水系一致 |
| | 代码唯一性 | 不能重复 |
| **隐患要素分布 L.shp** | 河流代码 | 17 位，必须在水系中 |
| | 河流名称 | 必须与水系一致 |
| | 编号 | 28 位，前 6 位=政区代码，7-23 位=河流代码 |
| | 编号唯一性 | 不能重复 |

#### 5.1.3 数据流

```
用户选择文件夹和水系文件
        ↓
前端发送 POST /api/checker/start
        ↓
后端创建 WaterSystemChecker 实例
        ↓
加载水系数据 (load_water_system)
        ↓
递归查找所有包含目标 SHP 的文件夹
        ↓
逐个处理 SHP 文件 (process_single_shp)
        ↓
应用校验规则 (validate_*)
        ↓
收集检查结果
        ↓
返回 JSON 响应
        ↓
前端展示结果表格
```

#### 5.1.4 核心代码

```python
# backend/core/checker.py
class WaterSystemChecker:
    def __init__(self, folder_path: str, water_system_shp: str):
        self.folder_path = folder_path
        self.water_system_shp = water_system_shp
        self.water_codes = set()  # 有效河流代码集合
        self.water_names = set()  # 有效河流名称集合
        self.water_code_to_name = {}  # 代码→名称映射
        self.results = []  # 检查结果
        self.all_records = []  # 所有记录

    def process_all(self) -> list:
        """执行完整检查流程"""
        # 1. 加载水系数据
        if not self.load_water_system():
            raise Exception("水系数据加载失败")
        
        # 2. 查找所有待检查的文件夹
        folders = self.find_folders_with_shp(self.folder_path)
        
        # 3. 处理每个文件夹
        for folder in folders:
            for layer_config in self.layer_configs:
                result = self.process_single_shp(...)
                self.results.append(result)
        
        return self.results

    def validate_duanmian(self, row: dict) -> tuple[dict, bool]:
        """断面平面位置校验"""
        error_msgs = []
        
        # 检查河流代码长度
        if len(rvcd) != 17:
            error_msgs.append(f'河流代码长度{len(rvcd)}位 (应为 17 位)')
        
        # 检查河流代码是否在水系中
        if rvcd.upper() not in self.water_codes:
            error_msgs.append(f'河流代码 [{rvcd}] 不在水系中')
        
        # 检查编号格式
        if len(bh) != 23:
            error_msgs.append(f'编号长度{len(bh)}位 (应为 23 位)')
        
        is_valid = len(error_msgs) == 0
        return {
            '验证状态': '通过' if is_valid else '不通过',
            '错误信息': '; '.join(error_msgs)
        }, is_valid
```

### 5.2 成果报表展示模块

#### 5.2.1 功能概述

加载、展示和导出 Excel 格式的防治对象成果报表，支持数据检查和空间数据校验。

#### 5.2.2 附表结构

**附表 1: 防治对象名录**
- 29 列数据
- 3 行合并表头
- 包含风险隐患要素类别和影响类型

**附表 2: 跨沟道路桥涵**
- 标准表格结构
- 包含经度、纬度坐标

**附表 3: 沟滩占地**
- 标准表格结构
- 包含占地类型和面积

#### 5.2.3 数据流

```
用户选择报表文件夹
        ↓
前端发送 POST /api/report/load
        ↓
后端扫描文件夹查找 Excel 文件
        ↓
读取每个 Excel (load_all_reports)
        ↓
解析表头和数据行
        ↓
提取合并单元格信息
        ↓
返回结构化数据
        ↓
前端展示表格
```

#### 5.2.4 核心代码

```python
# backend/core/report_reader.py
def load_all_reports(folder: str) -> dict:
    """加载所有报表文件"""
    result = {
        'fubiao1': {'records': [], 'headers': [], 'merge_info': {}},
        'fubiao2': {'records': [], 'headers': []},
        'fubiao3': {'records': [], 'headers': []},
        'missing': []
    }
    
    # 查找附表 1
    fubiao1_file = find_file(folder, ['附表 1', '防治对象名录'])
    if fubiao1_file:
        result['fubiao1'] = parse_fubiao1(fubiao1_file)
    else:
        result['missing'].append('附表 1')
    
    return result

def parse_fubiao1(file_path: str) -> dict:
    """解析附表 1（复杂表头）"""
    df = pd.read_excel(file_path, header=None)
    
    # 提取 3 行表头
    header_row1 = df.iloc[0].tolist()
    header_row2 = df.iloc[1].tolist()
    header_row3 = df.iloc[2].tolist()
    
    # 提取数据行（从第 4 行开始）
    data_rows = df.iloc[3:]
    
    # 提取合并单元格信息
    merge_cells = extract_merge_cells(file_path)
    
    return {
        'records': data_rows.to_dict('records'),
        'merge_info': {'merge_cells': merge_cells}
    }
```

### 5.3 SHP 属性格式化模块

#### 5.3.1 功能概述

批量格式化 SHP 文件属性表，统一字段命名规范，依赖 ArcGIS Python 环境。

#### 5.3.2 处理流程

```
用户选择输入/输出目录
        ↓
前端发送 POST /api/formatter/process
        ↓
后端启动子进程 (ArcGIS Python)
        ↓
加载字段映射配置
        ↓
遍历所有 SHP 文件
        ↓
对每个 SHP:
  - 读取属性表
  - 应用字段映射
  - 导出新 SHP
        ↓
收集处理结果
        ↓
返回结果列表
```

#### 5.3.3 字段映射配置

```json
{
  "output_name": "防治对象分布 P.shp",
  "keywords": ["防治对象", "保护对象"],
  "field_mapping": {
    "名称": ["NAME", "Name", "name", "名称", "行政区"],
    "代码": ["PID", "代码", "pid", "行政_1"],
    "人口": ["PCOUNT", "POPULATION", "人口"],
    "河流名称": ["RVNM", "RVNAME", "河流名称"],
    "河流代码": ["RVCD", "rvcd", "河流代码"]
  }
}
```

#### 5.3.4 核心代码

```python
# backend/core/shp_formatter.py
class ShpFormatter:
    def process_folder(self, input_root: str, output_root: str) -> list:
        """处理整个文件夹"""
        # 获取 ArcGIS Python 路径
        python_exe = get_arcgis_python_path()
        if not python_exe:
            raise Exception("未配置 ArcGIS Python 路径")
        
        # 启动子进程
        cmd = [
            python_exe, "-u", worker_script,
            "--input", input_root,
            "--output", output_root,
            "--rules", temp_rules_file
        ]
        
        process = subprocess.Popen(
            cmd,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True
        )
        
        # 实时读取输出
        results = []
        for line in process.stdout:
            if line.startswith("RESULT:"):
                results = json.loads(line[7:])
        
        return results
```

---

## 6. 代码实现

### 6.1 Electron 主进程

#### 6.1.1 main.ts - 主进程入口

```typescript
/**
 * Electron 主进程入口
 * 负责：创建窗口、管理生命周期、IPC 通信、启动后端服务
 */

import { app, BrowserWindow, ipcMain, dialog } from 'electron'
import path from 'path'
import { spawn } from 'child_process'

let mainWindow: BrowserWindow | null = null
let backendProcess: any = null

/**
 * 创建主窗口
 */
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1200,
    minHeight: 800,
    title: '审核汇集工具',
    icon: path.join(__dirname, '../public/icon.png'),
    webPreferences: {
      // 预加载脚本（IPC 桥接）
      preload: path.join(__dirname, 'preload.js'),
      // 安全隔离（必须为 true）
      contextIsolation: true,
      // 禁用 Node 集成（安全）
      nodeIntegration: false,
      // 允许渲染进程访问文件系统（通过 IPC）
      sandbox: false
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

  // 窗口关闭事件
  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

/**
 * 启动 FastAPI 后端服务
 */
function startBackend() {
  const backendPath = path.join(__dirname, '../backend')
  const pythonScript = path.join(backendPath, 'main.py')
  
  backendProcess = spawn('python', [pythonScript], {
    cwd: backendPath,
    env: { ...process.env, PYTHONIOENCODING: 'utf-8' }
  })

  backendProcess.stdout.on('data', (data: Buffer) => {
    console.log(`[Backend] ${data.toString()}`)
  })

  backendProcess.stderr.on('data', (data: Buffer) => {
    console.error(`[Backend Error] ${data.toString()}`)
  })
}

/**
 * 注册 IPC 处理器
 */
function registerIpcHandlers() {
  // 选择文件夹
  ipcMain.handle('dialog:openFolder', async () => {
    const result = await dialog.showOpenDialog(mainWindow!, {
      properties: ['openDirectory']
    })
    return result.filePaths[0] || null
  })

  // 选择文件
  ipcMain.handle('dialog:openFile', async (_, filters) => {
    const result = await dialog.showOpenDialog(mainWindow!, {
      properties: ['openFile'],
      filters
    })
    return result.filePaths[0] || null
  })

  // 保存文件
  ipcMain.handle('dialog:saveFile', async (_, defaultPath) => {
    const result = await dialog.showSaveDialog(mainWindow!, {
      defaultPath
    })
    return result.filePath || null
  })
}

// 应用就绪时创建窗口
app.whenReady().then(() => {
  startBackend()
  registerIpcHandlers()
  createWindow()
})

// 所有窗口关闭时退出应用
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

// macOS 激活时重新创建窗口
app.on('activate', () => {
  if (mainWindow === null) {
    createWindow()
  }
})

// 应用退出前清理
app.on('will-quit', () => {
  if (backendProcess) {
    backendProcess.kill()
  }
})
```

**代码详解：**

| 函数 | 作用 | 关键参数 |
|------|------|---------|
| `createWindow()` | 创建浏览器窗口 | width/height、webPreferences |
| `startBackend()` | 启动 Python 后端 | spawn 子进程 |
| `registerIpcHandlers()` | 注册 IPC 处理器 | dialog 相关 API |

**安全考虑：**
- `contextIsolation: true` - 防止原型污染攻击
- `nodeIntegration: false` - 禁用 Node.js API 直接访问
- `preload` 脚本 - 仅暴露必要的 API

#### 6.1.2 preload.ts - 预加载脚本

```typescript
/**
 * Electron 预加载脚本
 * 作用：在安全隔离环境下暴露必要的 API 给渲染进程
 */

import { contextBridge, ipcRenderer } from 'electron'

// 暴露给渲染进程的 API
contextBridge.exposeInMainWorld('electronAPI', {
  // 对话框 API
  dialog: {
    openFolder: () => ipcRenderer.invoke('dialog:openFolder'),
    openFile: (filters: any) => ipcRenderer.invoke('dialog:openFile', filters),
    saveFile: (defaultPath: string) => ipcRenderer.invoke('dialog:saveFile', defaultPath)
  },
  
  // 系统 API
  platform: process.platform,
  versions: process.versions
})

// 类型声明（供 TypeScript 使用）
export interface ElectronAPI {
  dialog: {
    openFolder: () => Promise<string | null>
    openFile: (filters: any) => Promise<string | null>
    saveFile: (defaultPath: string) => Promise<string | null>
  }
  platform: string
  versions: any
}

declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}
```

**代码详解：**

| API | 作用 | 返回值 |
|-----|------|-------|
| `dialog.openFolder()` | 打开文件夹选择对话框 | 文件夹路径或 null |
| `dialog.openFile()` | 打开文件选择对话框 | 文件路径或 null |
| `dialog.saveFile()` | 打开保存文件对话框 | 保存路径或 null |

**为什么需要 preload 脚本？**
- 渲染进程运行在 Chromium 沙箱中，无法直接访问 Node.js API
- preload 脚本运行在独立上下文，可以安全地桥接 IPC
- `contextBridge.exposeInMainWorld` 只暴露必要的 API，最小化攻击面

### 6.2 React 前端组件

#### 6.2.1 App.tsx - 根组件

```typescript
/**
 * 应用根组件
 * 作用：路由管理、布局结构、全局状态
 */

import { useState } from 'react'
import { Sidebar } from './components/Sidebar'
import { CheckPage } from './components/CheckPage'
import { ReportPage } from './components/ReportPage'
import { FormatPage } from './components/FormatPage'

type Page = 'check' | 'report' | 'format'

export function App() {
  const [currentPage, setCurrentPage] = useState<Page>('check')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  // 渲染当前页面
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

  return (
    <div className="flex h-screen bg-gray-100">
      {/* 左侧边栏 */}
      <Sidebar
        currentPage={currentPage}
        onPageChange={setCurrentPage}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />
      
      {/* 右侧内容区 */}
      <main className="flex-1 overflow-auto">
        <div className="p-6">
          {renderPage()}
        </div>
      </main>
    </div>
  )
}
```

**代码详解：**

| 状态 | 作用 | 更新方式 |
|------|------|---------|
| `currentPage` | 当前页面标识 | `setCurrentPage()` |
| `sidebarCollapsed` | 侧边栏折叠状态 | `setSidebarCollapsed()` |

**布局结构：**
```
┌────────────────────────────────────────────┐
│ Sidebar │                                  │
│         │           Main Content           │
│         │                                  │
│         │                                  │
└────────────────────────────────────────────┘
```

#### 6.2.2 Sidebar.tsx - 侧边栏导航

```typescript
/**
 * 侧边栏导航组件
 * 作用：页面切换、应用信息展示
 */

interface SidebarProps {
  currentPage: string
  onPageChange: (page: string) => void
  collapsed: boolean
  onToggleCollapse: () => void
}

export function Sidebar({ currentPage, onPageChange, collapsed, onToggleCollapse }: SidebarProps) {
  // 导航项配置
  const navItems = [
    { id: 'check', icon: '🔍', label: '空间数据检查' },
    { id: 'report', icon: '📊', label: '成果报表展示' },
    { id: 'format', icon: '🛠️', label: 'SHP 属性格式化' }
  ]

  return (
    <aside 
      className={`
        bg-gradient-to-b from-slate-800 to-slate-900
        transition-all duration-300 ease-in-out
        ${collapsed ? 'w-[60px]' : 'w-[200px]'}
      `}
    >
      <div className="flex flex-col h-full">
        {/* 标题区域 */}
        {!collapsed && (
          <div className="p-4 text-center">
            <h1 className="text-white text-lg font-bold">🌏 审核汇集</h1>
            <p className="text-slate-400 text-xs mt-1">风险隐患调查成果审核工具</p>
          </div>
        )}

        {/* 导航按钮 */}
        <nav className="flex-1 py-4">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onPageChange(item.id)}
              className={`
                w-full px-4 py-3 text-left
                transition-colors duration-200
                ${currentPage === item.id 
                  ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold' 
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'}
                ${collapsed ? 'text-center text-xl' : ''}
              `}
              title={collapsed ? item.label : undefined}
            >
              <span className="mr-2">{item.icon}</span>
              {!collapsed && <span>{item.label}</span>}
            </button>
          ))}
        </nav>

        {/* 底部：折叠按钮 + 版本 */}
        <div className="p-2 border-t border-slate-700">
          <button
            onClick={onToggleCollapse}
            className="w-full px-3 py-2 text-slate-400 hover:text-white hover:bg-white/10 rounded text-sm"
          >
            {collapsed ? '▶' : '◀ 收起侧栏'}
          </button>
          {!collapsed && (
            <p className="text-center text-slate-500 text-xs mt-2">Version 2.0.0</p>
          )}
        </div>
      </div>
    </aside>
  )
}
```

**Tailwind 类名解析：**

| 类名 | 作用 | 等价 CSS |
|------|------|---------|
| `bg-gradient-to-b from-slate-800 to-slate-900` | 垂直渐变背景 | `background: linear-gradient(to bottom, #1e293b, #0f172a)` |
| `transition-all duration-300` | 所有属性过渡 300ms | `transition: all 0.3s` |
| `hover:bg-white/10` | 悬停时白色 10% 背景 | `:hover { background: rgba(255,255,255,0.1) }` |
| `text-slate-300` | 浅灰色文字 | `color: #cbd5e1` |

#### 6.2.3 CheckPage.tsx - 空间数据检查页面

```typescript
/**
 * 空间数据检查页面
 * 作用：配置检查参数、执行检查、展示结果
 */

import { useState } from 'react'
import { api } from '../services/api'

interface CheckResult {
  file_name: string
  status: '通过' | '不通过' | '文件未找到'
  total_records: number
  valid_records: number
  invalid_records: number
  duplicate_records: number
}

export function CheckPage() {
  // 状态管理
  const [folderPath, setFolderPath] = useState('')
  const [waterSystemPath, setWaterSystemPath] = useState('')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<CheckResult[]>([])
  const [logs, setLogs] = useState<string[]>([])
  const [showLogs, setShowLogs] = useState(false)

  // 选择文件夹
  const handleSelectFolder = async () => {
    const path = await window.electronAPI.dialog.openFolder()
    if (path) setFolderPath(path)
  }

  // 选择水系文件
  const handleSelectWaterSystem = async () => {
    const path = await window.electronAPI.dialog.openFile({
      name: 'Shp Files',
      extensions: ['shp']
    })
    if (path) setWaterSystemPath(path)
  }

  // 开始检查
  const handleStartCheck = async () => {
    if (!folderPath || !waterSystemPath) {
      alert('请选择文件夹和水系文件')
      return
    }

    setLoading(true)
    setLogs([])
    
    try {
      const response = await api.checkSpaceData(folderPath, waterSystemPath)
      setResults(response.results)
      setLogs(response.logs || [])
    } catch (error) {
      alert(`检查失败：${error}`)
    } finally {
      setLoading(false)
    }
  }

  // 导出 Excel
  const handleExport = async () => {
    const filePath = await window.electronAPI.dialog.saveFile('检查结果.xlsx')
    if (filePath) {
      await api.exportCheckResults(filePath, results)
      alert('导出完成')
    }
  }

  return (
    <div className="space-y-6">
      {/* 配置区域 */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-slate-700 mb-4">检查配置</h2>
        
        {/* 文件夹选择 */}
        <div className="flex items-center gap-3 mb-4">
          <label className="w-24 font-medium text-slate-600">目标文件夹:</label>
          <input
            type="text"
            value={folderPath}
            readOnly
            className="flex-1 border border-slate-300 rounded px-3 py-2 text-sm"
            placeholder="选择要检查的文件夹..."
          />
          <button
            onClick={handleSelectFolder}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            浏览...
          </button>
        </div>

        {/* 水系文件选择 */}
        <div className="flex items-center gap-3 mb-4">
          <label className="w-24 font-medium text-slate-600">水系文件:</label>
          <input
            type="text"
            value={waterSystemPath}
            readOnly
            className="flex-1 border border-slate-300 rounded px-3 py-2 text-sm"
            placeholder="选择水系 Shp 文件..."
          />
          <button
            onClick={handleSelectWaterSystem}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            浏览...
          </button>
        </div>

        {/* 操作按钮 */}
        <div className="flex gap-3 pt-4 border-t">
          <button
            onClick={handleStartCheck}
            disabled={loading || !folderPath || !waterSystemPath}
            className="px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded font-semibold hover:from-blue-600 hover:to-purple-700 disabled:opacity-50"
          >
            {loading ? '检查中...' : '开始检查'}
          </button>
          
          <button
            onClick={handleExport}
            disabled={results.length === 0}
            className="px-6 py-2 bg-green-500 text-white rounded font-semibold hover:bg-green-600 disabled:opacity-50"
          >
            导出 Excel
          </button>
          
          <button
            onClick={() => setShowLogs(!showLogs)}
            className="px-4 py-2 bg-slate-500 text-white rounded text-sm"
          >
            {showLogs ? '隐藏日志' : '显示日志'}
          </button>
        </div>
      </div>

      {/* 进度条 */}
      {loading && (
        <div className="w-full bg-slate-200 rounded-full h-2">
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full animate-pulse" style={{ width: '100%' }} />
        </div>
      )}

      {/* 日志区域 */}
      {showLogs && (
        <div className="bg-slate-900 rounded-lg p-4 font-mono text-sm text-green-400 max-h-48 overflow-auto">
          {logs.map((log, i) => (
            <div key={i}>{log}</div>
          ))}
        </div>
      )}

      {/* 结果表格 */}
      {results.length > 0 && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">序号</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">文件名</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">状态</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-slate-700">总记录</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-slate-700">有效</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-slate-700">无效</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-slate-700">重复</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-slate-700">有效率</th>
              </tr>
            </thead>
            <tbody>
              {results.map((result, i) => (
                <tr key={i} className="border-t hover:bg-slate-50">
                  <td className="px-4 py-3 text-sm">{i + 1}</td>
                  <td className="px-4 py-3 text-sm">{result.file_name}</td>
                  <td className="px-4 py-3 text-sm">
                    <span className={`px-2 py-1 rounded text-xs ${
                      result.status === '通过' ? 'bg-green-100 text-green-700' :
                      result.status === '不通过' ? 'bg-red-100 text-red-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>
                      {result.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-right">{result.total_records}</td>
                  <td className="px-4 py-3 text-sm text-right">{result.valid_records}</td>
                  <td className="px-4 py-3 text-sm text-right">{result.invalid_records}</td>
                  <td className="px-4 py-3 text-sm text-right">{result.duplicate_records}</td>
                  <td className="px-4 py-3 text-sm text-right">
                    {result.total_records > 0 
                      ? `${(result.valid_records / result.total_records * 100).toFixed(1)}%` 
                      : 'N/A'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
```

**状态管理流程图：**

```
┌─────────────────────────────────────────────────────────────┐
│                      CheckPage 状态                          │
├─────────────────────────────────────────────────────────────┤
│  folderPath     → 用户选择的目标文件夹路径                   │
│  waterSystemPath → 用户选择的水系 SHP 文件路径                 │
│  loading        → 是否正在检查中                             │
│  results        → 检查结果数组                               │
│  logs           → 检查日志数组                               │
│  showLogs       → 是否显示日志区域                           │
└─────────────────────────────────────────────────────────────┘
```

**用户交互流程：**

```
1. 点击"浏览..."选择目标文件夹
        ↓
2. 点击"浏览..."选择水系 SHP 文件
        ↓
3. 点击"开始检查"
        ↓
4. 显示进度条和日志
        ↓
5. 检查完成后展示结果表格
        ↓
6. 可选：点击"导出 Excel"保存结果
```

---

## 7. API 接口设计

### 7.1 接口总览

| 接口 | 方法 | 路径 | 说明 |
|------|------|------|------|
| 开始检查 | POST | `/api/checker/start` | 执行空间数据检查 |
| 加载报表 | POST | `/api/report/load` | 加载 Excel 报表数据 |
| 导出报表 | POST | `/api/report/export` | 导出检查结果 |
| 开始格式化 | POST | `/api/formatter/process` | SHP 属性格式化 |
| 获取配置 | GET | `/api/config/fields` | 获取字段映射配置 |
| 保存配置 | POST | `/api/config/fields` | 保存字段映射配置 |

### 7.2 接口详情

#### 7.2.1 开始检查

**请求：**
```http
POST /api/checker/start
Content-Type: application/json

{
  "folder_path": "/path/to/folder",
  "water_system_shp": "/path/to/water.shp"
}
```

**响应：**
```json
{
  "success": true,
  "data": {
    "results": [
      {
        "file_name": "断面平面位置 L.shp",
        "status": "通过",
        "total_records": 150,
        "valid_records": 145,
        "invalid_records": 5,
        "duplicate_records": 0
      }
    ],
    "logs": ["加载水系数据...", "检查完成"]
  }
}
```

#### 7.2.2 加载报表

**请求：**
```http
POST /api/report/load
Content-Type: application/json

{
  "folder_path": "/path/to/reports"
}
```

**响应：**
```json
{
  "success": true,
  "data": {
    "fubiao1": {
      "records": [...],
      "headers": [...],
      "merge_info": {...}
    },
    "fubiao2": {
      "records": [...],
      "headers": [...]
    },
    "fubiao3": {
      "records": [...],
      "headers": [...]
    },
    "missing": []
  }
}
```

---

## 8. 构建与打包

### 8.1 开发模式

```bash
# 1. 安装依赖
npm install
pip install -r requirements.txt

# 2. 启动开发服务器（同时启动 Vite 和 FastAPI）
npm run dev
```

### 8.2 生产打包

```bash
# Windows
npm run build:win

# macOS
npm run build:mac

# Linux
npm run build:linux
```

### 8.3 electron-builder 配置

```yaml
# electron-builder.yml
appId: com.audit.aggregation
productName: 审核汇集工具
directories:
  output: release
files:
  - dist/**/*
  - electron/**/*
  - backend/**/*
  - requirements.txt
win:
  target: nsis
  icon: public/icon.ico
mac:
  target: dmg
  icon: public/icon.png
linux:
  target: AppImage
```

---

## 9. 开发指南

### 9.1 添加新页面

1. 在 `src/components/` 创建新组件 `NewPage.tsx`
2. 在 `App.tsx` 中添加路由
3. 在 `Sidebar.tsx` 中添加导航项
4. 在 `backend/routers/` 中添加 API 路由

### 9.2 调试技巧

**前端调试：**
- 开发模式自动打开 DevTools
- 使用 React Developer Tools 检查组件

**后端调试：**
- 查看终端输出的 `[Backend]` 日志
- 访问 `http://localhost:8000/docs` 查看 Swagger UI

### 9.3 代码规范

- TypeScript 严格模式
- ESLint + Prettier 自动格式化
- 组件函数式写法，避免 class 组件

---

## 10. 常见问题

### Q1: 打包后无法启动后端？

**解决：** 确保 `requirements.txt` 包含所有依赖，打包时包含 `backend/` 目录。

### Q2: 中文路径乱码？

**解决：** 设置环境变量 `PYTHONIOENCODING=utf-8`，文件读写时指定 `encoding='utf-8'`。

### Q3: ArcGIS 环境检测失败？

**解决：** 在设置中手动指定 ArcGIS Python 路径（如 `C:\Python27\ArcGIS10.8\python.exe`）。

---

## 附录

### A. 依赖清单

**Node.js 依赖 (package.json):**
```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "axios": "^1.6.0"
  },
  "devDependencies": {
    "electron": "^28.0.0",
    "vite": "^5.0.0",
    "tailwindcss": "^3.4.0",
    "typescript": "^5.3.0"
  }
}
```

**Python 依赖 (requirements.txt):**
```
fastapi>=0.104.0
uvicorn>=0.24.0
geopandas>=0.14.0
pandas>=2.0.0
openpyxl>=3.1.0
pydantic>=2.0.0
```

### B. 资源链接

- [Electron 官方文档](https://www.electronjs.org/docs)
- [React 官方文档](https://react.dev)
- [FastAPI 官方文档](https://fastapi.tiangolo.com)
- [Tailwind CSS 文档](https://tailwindcss.com/docs)

---

*文档版本：1.0.0 | 最后更新：2026-04-01*
