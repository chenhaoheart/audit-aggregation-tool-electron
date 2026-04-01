"""
FastAPI 后端入口文件

功能：
1. 创建 FastAPI 应用实例
2. 配置 CORS（跨域资源共享）
3. 注册路由
4. 启动 Uvicorn 服务器

API 文档：
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc
"""

import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from loguru import logger
import sys

# 配置日志
logger.remove()
logger.add(
    sys.stdout,
    format="<green>{time:HH:mm:ss}</green> | <level>{level: <8}</level> | <cyan>{name}</cyan>:<cyan>{function}</cyan> - <level>{message}</level>",
    level="INFO"
)

# 创建 FastAPI 应用
app = FastAPI(
    title="审核汇集工具 API",
    description="空间数据检查、成果报表展示、SHP 格式化 API",
    version="2.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# ========== CORS 配置 ==========
# 允许 Electron 渲染进程访问 API

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",  # Vite 开发服务器
        "http://localhost:3000",
        "app://-",  # Electron 生产模式
    ],
    allow_credentials=True,
    allow_methods=["*"],  # 允许所有 HTTP 方法
    allow_headers=["*"],  # 允许所有 HTTP 头
)

# ========== 注册路由 ==========

# 导入路由模块
from backend.routers import checker, report, formatter, gis

# 注册路由
app.include_router(checker.router, prefix="/api", tags=["空间数据检查"])
app.include_router(report.router, prefix="/api", tags=["成果报表"])
app.include_router(formatter.router, prefix="/api", tags=["SHP 格式化"])
app.include_router(gis.router, prefix="/api", tags=["GIS 服务"])

# ========== 健康检查接口 ==========

@app.get("/api/health", tags=["健康检查"])
async def health_check():
    """
    健康检查接口
    
    用于检测后端服务是否正常运行
    """
    return {
        "status": "ok",
        "message": "后端服务运行正常"
    }



# ========== 启动服务器 ==========

if __name__ == "__main__":
    logger.info("启动 FastAPI 后端服务...")
    logger.info("Swagger UI: http://localhost:8000/docs")
    logger.info("ReDoc: http://localhost:8000/redoc")
    
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,  # 开发模式启用热重载
        log_level="info"
    )
