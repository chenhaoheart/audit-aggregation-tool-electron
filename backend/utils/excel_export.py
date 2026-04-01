"""
Excel 导出工具

功能：
1. 导出空间数据检查结果
2. 导出报表检查结果
3. 保持原始格式（合并单元格、表头等）
"""

from typing import List, Dict, Any
from loguru import logger

try:
    from openpyxl import Workbook
    from openpyxl.styles import Font, PatternFill, Border, Side, Alignment
    from openpyxl.utils import get_column_letter
except ImportError:
    logger.warning("openpyxl 未安装，Excel 导出功能不可用")


def export_check_to_excel(file_path: str, results: List[Dict[str, Any]]):
    """
    导出空间数据检查结果
    
    Args:
        file_path: 保存路径
        results: 检查结果列表
    """
    logger.info(f"导出检查结果到：{file_path}")
    
    wb = Workbook()
    
    # 样式
    header_font = Font(bold=True)
    header_fill = PatternFill(start_color="E0E0E0", end_color="E0E0E0", fill_type="solid")
    header_alignment = Alignment(horizontal='center', vertical='center')
    thin_border = Border(
        left=Side(style='thin'),
        right=Side(style='thin'),
        top=Side(style='thin'),
        bottom=Side(style='thin')
    )
    
    # 汇总统计表
    ws = wb.active
    ws.title = '汇总统计'
    
    headers = ['序号', '文件名', '状态', '总记录', '有效', '无效', '重复', '有效率']
    ws.append(headers)
    
    for cell in ws[1]:
        cell.font = header_font
        cell.fill = header_fill
        cell.border = thin_border
        cell.alignment = header_alignment
    
    for i, result in enumerate(results, 1):
       有效率 = f"{result['valid_records'] / result['total_records'] * 100:.1f}%" if result['total_records'] > 0 else "N/A"
        row = [
            i,
            result['file_name'],
            result['status'],
            result['total_records'],
            result['valid_records'],
            result['invalid_records'],
            result.get('duplicate_records', 0),
            有效率
        ]
        ws.append(row)
    
    # 设置边框
    for row in ws.iter_rows(min_row=2, max_row=ws.max_row, max_col=len(headers)):
        for cell in row:
            cell.border = thin_border
    
    # 自动调整列宽
    for column in ws.columns:
        max_length = 0
        column = [cell for cell in column]
        for cell in column:
            try:
                if len(str(cell.value)) > max_length:
                    max_length = len(str(cell.value))
            except:
                pass
        adjusted_width = min(max_length + 2, 50)
        ws.column_dimensions[get_column_letter(column[0].column)].width = adjusted_width
    
    wb.save(file_path)
    logger.info(f"检查结果已导出：{file_path}")


def export_report_to_excel(file_path: str, data: Dict[str, Any]):
    """
    导出报表检查结果
    
    Args:
        file_path: 保存路径
        data: 报表数据
    """
    logger.info(f"导出报表到：{file_path}")
    
    wb = Workbook()
    
    header_font = Font(bold=True)
    header_fill = PatternFill(start_color="E0E0E0", end_color="E0E0E0", fill_type="solid")
    header_alignment = Alignment(horizontal='center', vertical='center')
    thin_border = Border(
        left=Side(style='thin'),
        right=Side(style='thin'),
        top=Side(style='thin'),
        bottom=Side(style='thin')
    )
    
    # 导出附表 1
    if 'fubiao1' in data:
        ws1 = wb.active
        ws1.title = '附表 1-防治对象名录'
        
        records = data['fubiao1'].get('records', [])
        headers = data['fubiao1'].get('headers', [])
        
        if headers:
            ws1.append(headers)
            for cell in ws1[1]:
                cell.font = header_font
                cell.fill = header_fill
                cell.border = thin_border
                cell.alignment = header_alignment
            
            for record in records:
                row = [record.get(h, '') for h in headers]
                ws1.append(row)
            
            # 设置边框
            for row in ws1.iter_rows(min_row=2, max_row=ws1.max_row, max_col=len(headers)):
                for cell in row:
                    cell.border = thin_border
    
    # 导出附表 2
    if 'fubiao2' in data:
        ws2 = wb.create_sheet('附表 2-跨沟道路桥涵')
        records = data['fubiao2'].get('records', [])
        headers = data['fubiao2'].get('headers', [])
        
        if headers:
            ws2.append(headers)
            for record in records:
                ws2.append([record.get(h, '') for h in headers])
    
    # 导出附表 3
    if 'fubiao3' in data:
        ws3 = wb.create_sheet('附表 3-沟滩占地')
        records = data['fubiao3'].get('records', [])
        headers = data['fubiao3'].get('headers', [])
        
        if headers:
            ws3.append(headers)
            for record in records:
                ws3.append([record.get(h, '') for h in headers])
    
    wb.save(file_path)
    logger.info(f"报表已导出：{file_path}")
