"""
FastAPI 路由 - 空间数据检查

功能：
1. 开始检查接口
2. 导出检查结果
3. 进度查询（WebSocket）
"""

from fastapi import APIRouter, HTTPException, BackgroundTasks
from pydantic import BaseModel
from typing import List, Dict, Any
from backend.core.checker import WaterSystemChecker
from loguru import logger
import os

router = APIRouter(prefix="/checker", tags=["空间数据检查"])


class CheckRequest(BaseModel):
    """检查请求模型"""
    folder_path: str
    water_system_shp: str


class CheckResult(BaseModel):
    """检查结果项"""
    file_name: str
    file_path: str
    folder_name: str
    total_records: int
    valid_records: int
    invalid_records: int
    duplicate_records: int
    status: str
    errors: List[str]


class CheckResponse(BaseModel):
    """检查响应模型"""
    results: List[CheckResult]
    water_records: List[Dict[str, Any]]
    all_records: List[Dict[str, Any]]
    logs: List[str]


@router.post("/start", response_model=Dict[str, Any])
async def start_check(request: CheckRequest):
    """
    开始空间数据检查
    
    请求体：
    - folder_path: 目标文件夹路径
    - water_system_shp: 水系 SHP 文件路径
    
    返回：
    - results: 检查结果列表
    - water_records: 水系记录
    - all_records: 所有详细记录
    - logs: 检查日志
    """
    logger.info(f"开始检查：folder={request.folder_path}, water={request.water_system_shp}")
    
    # 验证路径
    if not os.path.exists(request.folder_path):
        raise HTTPException(status_code=400, detail=f"文件夹不存在：{request.folder_path}")
    
    if not os.path.exists(request.water_system_shp):
        raise HTTPException(status_code=400, detail=f"水系文件不存在：{request.water_system_shp}")
    
    try:
        # 创建检查器
        checker = WaterSystemChecker(
            folder_path=request.folder_path,
            water_system_shp=request.water_system_shp
        )
        
        # 收集日志
        logs = []
        def log_callback(msg: str):
            logs.append(msg)
            logger.info(msg)
        
        checker.progress_callback = log_callback
        
        # 执行检查
        results = checker.process_all()
        
        # 构建响应
        response = {
            "success": True,
            "data": {
                "results": results,
                "water_records": checker.water_records,
                "all_records": checker.all_records,
                "logs": logs
            }
        }
        
        logger.info(f"检查完成：{len(results)} 个文件")
        return response
        
    except Exception as e:
        logger.error(f"检查失败：{str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/export")
async def export_results(request: Dict[str, Any]):
    """
    导出检查结果为 Excel
    
    请求体：
    - file_path: 保存路径
    - results: 检查结果数据
    """
    from backend.utils.excel_export import export_check_to_excel
    
    file_path = request.get("file_path")
    results = request.get("results", [])
    
    try:
        export_check_to_excel(file_path, results)
        return {"success": True, "message": f"已导出到：{file_path}"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"导出失败：{str(e)}")
