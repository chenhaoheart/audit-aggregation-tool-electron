"""
报表数据读取器

功能：
1. 扫描文件夹查找 Excel 文件
2. 解析附表 1/2/3
3. 提取合并单元格信息
4. 处理复杂表头（3 行表头）
"""

import os
import pandas as pd
from typing import Dict, List, Any, Optional
from loguru import logger

try:
    from openpyxl import load_workbook
except ImportError:
    load_workbook = None


def find_file(folder: str, keywords: List[str]) -> Optional[str]:
    """
    在文件夹中查找包含关键词的文件
    
    Args:
        folder: 文件夹路径
        keywords: 关键词列表
    
    Returns:
        文件路径或 None
    """
    for root, dirs, files in os.walk(folder):
        for file in files:
            if file.endswith(('.xlsx', '.xls')):
                for keyword in keywords:
                    if keyword in file:
                        return os.path.join(root, file)
    return None


def extract_merge_cells(file_path: str) -> List[tuple]:
    """
    提取 Excel 中的合并单元格信息
    
    Args:
        file_path: Excel 文件路径
    
    Returns:
        合并单元格列表：[(起始行，起始列，行数，列数), ...]
    """
    if not load_workbook:
        logger.warning("openpyxl 未安装，无法提取合并单元格")
        return []
    
    try:
        wb = load_workbook(file_path, read_only=True)
        ws = wb.active
        merge_cells = []
        
        for merged_range in ws.merged_cells.ranges:
            # 转换为 (min_row-3, min_col-1, row_span, col_span)
            # 减 3 是因为数据从第 4 行开始（3 行表头）
            min_row = merged_range.min_row - 3
            min_col = merged_range.min_col - 1
            row_span = merged_range.max_row - merged_range.min_row + 1
            col_span = merged_range.max_col - merged_range.min_col + 1
            
            if min_row >= 0:  # 只保留数据行的合并
                merge_cells.append((min_row, min_col, row_span, col_span))
        
        wb.close()
        return merge_cells
        
    except Exception as e:
        logger.error(f"提取合并单元格失败：{e}")
        return []


def parse_fubiao1(file_path: str) -> Dict[str, Any]:
    """
    解析附表 1: 防治对象名录
    
    特点：
    - 3 行合并表头
    - 29 列数据
    - 包含勾选列（☑/☒）
    """
    logger.info(f"解析附表 1: {file_path}")
    
    try:
        # 读取数据（跳过 3 行表头）
        df = pd.read_excel(file_path, header=None, skiprows=3)
        
        # 定义列名
        columns = [
            '序号', '1.县（区、市、旗）名称', '2.县（区、市、旗）代码',
            '3.乡镇名称', '4.乡镇代码', '5.名称', '6.代码',
            '7.类型', '8.人口', '9.河流名称', '10.河流代码',
            '11.名称', '12.编码', '13.名称', '14.编码',
            '15.河流名称', '16.河流代码',
            '17.束窄', '18.急弯', '19.低洼地', '20.临河滑坡', '21.泥石流',
            '22.沟滩占地', '23.溃决', '24.壅水', '25.顶托', '26.改道', '27.漫流',
            '28.备注'
        ]
        
        # 设置列名
        df.columns = columns[:len(df.columns)]
        
        # 转换为记录列表
        records = df.to_dict('records')
        
        # 提取合并单元格信息
        merge_cells = extract_merge_cells(file_path)
        
        logger.info(f"附表 1 解析完成：{len(records)} 条记录")
        
        return {
            'records': records,
            'headers': columns,
            'merge_info': {'merge_cells': merge_cells}
        }
        
    except Exception as e:
        logger.error(f"解析附表 1 失败：{e}")
        return {'records': [], 'headers': [], 'merge_info': {}}


def parse_fubiao2(file_path: str) -> Dict[str, Any]:
    """解析附表 2: 跨沟道路桥涵"""
    logger.info(f"解析附表 2: {file_path}")
    
    try:
        df = pd.read_excel(file_path)
        records = df.to_dict('records')
        headers = list(df.columns)
        
        logger.info(f"附表 2 解析完成：{len(records)} 条记录")
        return {
            'records': records,
            'headers': headers
        }
    except Exception as e:
        logger.error(f"解析附表 2 失败：{e}")
        return {'records': [], 'headers': []}


def parse_fubiao3(file_path: str) -> Dict[str, Any]:
    """解析附表 3: 沟滩占地"""
    logger.info(f"解析附表 3: {file_path}")
    
    try:
        df = pd.read_excel(file_path)
        records = df.to_dict('records')
        headers = list(df.columns)
        
        logger.info(f"附表 3 解析完成：{len(records)} 条记录")
        return {
            'records': records,
            'headers': headers
        }
    except Exception as e:
        logger.error(f"解析附表 3 失败：{e}")
        return {'records': [], 'headers': []}


def load_all_reports(folder: str) -> Dict[str, Any]:
    """
    加载所有报表文件
    
    Args:
        folder: 报表文件夹路径
    
    Returns:
        报表数据字典
    """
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
    
    # 查找附表 2
    fubiao2_file = find_file(folder, ['附表 2', '跨沟道路'])
    if fubiao2_file:
        result['fubiao2'] = parse_fubiao2(fubiao2_file)
    else:
        result['missing'].append('附表 2')
    
    # 查找附表 3
    fubiao3_file = find_file(folder, ['附表 3', '沟滩占地'])
    if fubiao3_file:
        result['fubiao3'] = parse_fubiao3(fubiao3_file)
    else:
        result['missing'].append('附表 3')
    
    return result


# 测试
if __name__ == "__main__":
    data = load_all_reports("/path/to/reports")
    print(f"加载完成：{len(data['fubiao1']['records'])} 条记录")
