# 审核汇集工具 - 快速开始指南

## 📦 安装依赖

### 1. 安装 Node.js 依赖

```bash
cd /Users/chenhao/github_pro/audit-aggregation-tool-electron
npm install
```

### 2. 安装 Python 依赖

```bash
pip install -r requirements.txt
```

**注意：** 如果使用 ArcGIS 相关功能，需要：
- Windows: 安装 ArcGIS Pro 或 ArcGIS Desktop 10.8
- macOS/Linux: 仅支持空间数据检查和报表功能

## 🚀 开发模式

### 方式一：分别启动（推荐）

**终端 1 - 启动 FastAPI 后端：**
```bash
cd backend
python main.py
```
后端将运行在 http://localhost:8000

**终端 2 - 启动 Electron 前端：**
```bash
npm run electron:dev
```

### 方式二：一键启动

```bash
npm run dev:all
```

## 📱 生产打包

### Windows
```bash
npm run electron:build:win
```
输出：`release/审核汇集工具 Setup x.x.x.exe`

### macOS
```bash
npm run electron:build:mac
```
输出：`release/审核汇集工具-x.x.x.dmg`

### Linux
```bash
npm run electron:build:linux
```
输出：`release/审核汇集工具-x.x.x.AppImage`

## 🎯 功能说明

### 1. 空间数据检查
- 选择目标文件夹（包含多个流域子文件夹）
- 选择水系 SHP 文件
- 点击"开始检查"
- 查看检查结果（汇总统计 + 详细数据）
- 导出 Excel 报告

### 2. 成果报表展示
- 选择报表文件夹
- 加载附表 1/2/3
- 查看和筛选数据
- 检查数据质量
- 导出检查报告

### 3. SHP 属性格式化
- 配置 ArcGIS Python 路径
- 选择输入/输出目录
- 配置字段映射
- 批量处理 SHP 文件

## ⚙️ 配置说明

### ArcGIS 配置（仅 SHP 格式化需要）

1. 首次使用会自动检测 ArcGIS 环境
2. 如检测失败，手动配置 Python 路径：
   - ArcGIS Pro: `C:\Program Files\ArcGIS\Pro\bin\Python\envs\arcgispro-py3\python.exe`
   - ArcGIS 10.8: `C:\Python27\ArcGIS10.8\python.exe`

### 字段映射配置

在 `backend/config/field_mapping.json` 中配置字段映射规则。

## 🐛 常见问题

### Q: 后端启动失败？
A: 检查 Python 依赖是否安装完整：`pip install -r requirements.txt`

### Q: 前端无法连接后端？
A: 确保后端已启动，访问 http://localhost:8000/docs 测试

### Q: SHP 处理报错？
A: 确认 ArcGIS Python 路径配置正确，且有 arcpy 模块

### Q: 中文路径乱码？
A: 确保系统编码为 UTF-8，Python 脚本已设置 `PYTHONIOENCODING=utf-8`

## 📚 更多文档

- 架构文档：`ARCHITECTURE.md`
- API 文档：http://localhost:8000/docs

## 🎉 开始使用

```bash
# 安装依赖后，一键启动
npm run electron:dev
```

祝你使用愉快！
