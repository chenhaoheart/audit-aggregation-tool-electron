"""
FastAPI 路由 - 成果报表

功能：
1. 加载报表数据
2. 检查报表数据
3. 导出检查结果
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Any
from loguru import logger
import os

router = APIRouter(prefix="/report", tags=["成果报表"])


class ReportLoadRequest(BaseModel):
    """报表加载请求"""
    folder_path: str


@router.post("/load")
async def load_report(request: ReportLoadRequest):
    """
    加载报表数据
    
    扫描文件夹中的 Excel 文件，解析附表 1/2/3
    """
    from backend.core.report_reader import load_all_reports
    
    logger.info(f"加载报表：{request.folder_path}")
    
    if not os.path.exists(request.folder_path):
        raise HTTPException(status_code=400, detail="文件夹不存在")
    
    try:
        report_data = load_all_reports(request.folder_path)
        
        # 统计记录数
        total = (
            len(report_data.get('fubiao1', {}).get('records', [])) +
            len(report_data.get('fubiao2', {}).get('records', [])) +
            len(report_data.get('fubiao3', {}).get('records', []))
        )
        
        logger.info(f"加载完成：共 {total} 条记录")
        
        return {
            "success": True,
            "data": {
                "data": report_data,
                "stats": {"total": total}
            }
        }
        
    except Exception as e:
        logger.error(f"加载失败：{str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/check")
async def check_report(request: Dict[str, str]):
    """
    检查报表数据
    
    验证格式错误和一致性错误
    """
    from backend.core.data_validator import DataValidator
    
    folder_path = request.get("folder_path")
    
    try:
        validator = DataValidator(folder_path)
        errors = validator.check_all()
        
        format_count = sum(1 for e in errors if e['错误类型'] == '格式错误')
        consist_count = sum(1 for e in errors if e['错误类型'] == '一致性错误')
        
        return {
            "success": True,
            "data": {
                "errors": errors,
                "stats": {
                    "total": len(errors),
                    "format_errors": format_count,
                    "consistency_errors": consist_count
                }
            }
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/export")
async def export_report(request: Dict[str, Any]):
    """导出检查报告"""
    from backend.utils.excel_export import export_report_to_excel
    
    file_path = request.get("file_path")
    data = request.get("data")
    
    try:
        export_report_to_excel(file_path, data)
        return {"success": True, "message": f"已导出到：{file_path}"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
