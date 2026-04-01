"""
FastAPI 路由 - SHP 格式化

功能：
1. 检查 ArcGIS 环境
2. 保存配置
3. 执行格式化
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Any
from loguru import logger
import os

router = APIRouter(prefix="/formatter", tags=["SHP 格式化"])


class FormatRequest(BaseModel):
    """格式化请求"""
    input_root: str
    output_root: str


class ArcGISConfig(BaseModel):
    """ArcGIS 配置"""
    python_path: str


@router.get("/env-check")
async def check_environment():
    """
    检查 ArcGIS 环境
    
    返回：
    - success: 是否成功
    - message: 消息
    - python_path: Python 路径
    """
    from backend.core.shp_formatter import get_arcgis_python_path, test_arcgis_connection
    
    python_path = get_arcgis_python_path()
    
    if not python_path:
        return {
            "success": False,
            "message": "未配置 ArcGIS Python 路径",
            "python_path": ""
        }
    
    # 测试连接
    success, error = test_arcgis_connection(python_path)
    
    if success:
        return {
            "success": True,
            "message": f"ArcGIS 环境已就绪：{python_path}",
            "python_path": python_path
        }
    else:
        return {
            "success": False,
            "message": f"ArcGIS 环境检测失败：{error}",
            "python_path": python_path
        }


@router.post("/config")
async def save_config(config: ArcGISConfig):
    """保存 ArcGIS 配置"""
    from backend.core.config_manager import ArcGISConfig as Config
    
    arcgis_config = Config()
    success = arcgis_config.save_python_path(config.python_path, verified=True)
    
    if success:
        return {"success": True, "message": "配置已保存"}
    else:
        raise HTTPException(status_code=500, detail="保存配置失败")


@router.post("/process")
async def process_format(request: FormatRequest):
    """
    执行 SHP 格式化
    
    启动子进程调用 ArcGIS Python 执行处理
    """
    from backend.core.shp_formatter import ShpFormatter
    
    logger.info(f"开始格式化：input={request.input_root}, output={request.output_root}")
    
    if not os.path.exists(request.input_root):
        raise HTTPException(status_code=400, detail="输入目录不存在")
    
    try:
        formatter = ShpFormatter()
        
        logs = []
        def log_callback(msg: str):
            logs.append(msg)
            logger.info(msg)
        
        formatter.set_progress_callback(log_callback)
        
        results = formatter.process_folder(request.input_root, request.output_root)
        
        return {
            "success": True,
            "data": {
                "results": results,
                "logs": logs
            }
        }
        
    except Exception as e:
        logger.error(f"格式化失败：{str(e)}")
        raise HTTPException(status_code=500, detail=str(e))
