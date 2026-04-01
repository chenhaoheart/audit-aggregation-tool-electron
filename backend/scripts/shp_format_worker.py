#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
SHP 格式化工作脚本

由 ArcGIS Python 子进程执行
功能：
1. 读取字段映射配置
2. 遍历输入目录中的所有 SHP 文件
3. 应用字段映射
4. 导出到输出目录
"""

import os
import sys
import json
import arcpy
from typing import List, Dict, Any


def log(message: str):
    """输出日志"""
    print(message)
    sys.stdout.flush()


def get_field_mapping(rules: List[Dict], filename: str) -> Dict[str, str]:
    """
    根据文件名获取字段映射规则
    
    Args:
        rules: 规则列表
        filename: 文件名
    
    Returns:
        字段映射字典 {输出字段：源字段}
    """
    for rule in rules:
        for keyword in rule['keywords']:
            if keyword in filename:
                return rule['field_mapping']
    return {}


def find_matching_field(source_fields: List[str], candidates: List[str]) -> str:
    """
    在源字段列表中查找匹配的字段
    
    Args:
        source_fields: 源字段列表
        candidates: 候选字段名列表
    
    Returns:
        匹配的字段名或空字符串
    """
    source_fields_upper = [f.upper() for f in source_fields]
    
    for candidate in candidates:
        if candidate.upper() in source_fields_upper:
            idx = source_fields_upper.index(candidate.upper())
            return source_fields[idx]
    
    # 模糊匹配（包含）
    for candidate in candidates:
        for source in source_fields:
            if candidate.upper() in source.upper() or source.upper() in candidate.upper():
                return source
    
    return ''


def process_shp(input_shp: str, output_shp: str, field_mapping: Dict[str, List[str]]) -> Dict[str, Any]:
    """
    处理单个 SHP 文件
    
    Args:
        input_shp: 输入 SHP 路径
        output_shp: 输出 SHP 路径
        field_mapping: 字段映射 {输出字段：[候选源字段]}
    
    Returns:
        处理结果
    """
    result = {
        'input_file': input_shp,
        'output_file': output_shp,
        'record_count': 0,
        'status': '成功',
        'errors': []
    }
    
    try:
        # 获取源字段列表
        source_fields = [f.name for f in arcpy.ListFields(input_shp)]
        log(f"  源字段：{len(source_fields)} 个")
        
        # 构建实际字段映射
        actual_mapping = {}
        for output_field, candidates in field_mapping.items():
            matching = find_matching_field(source_fields, candidates)
            if matching:
                actual_mapping[output_field] = matching
                log(f"  映射：{output_field} <- {matching}")
        
        # 复制要素类
        arcpy.CopyFeatures_management(input_shp, output_shp)
        log(f"  已复制要素类")
        
        # 添加缺失字段
        field_types = {
            '名称': 'TEXT',
            '编号': 'TEXT',
            '类别': 'TEXT',
            '河流名称': 'TEXT',
            '河流代码': 'TEXT',
            '代码': 'TEXT',
            '人口': 'DOUBLE'
        }
        
        for output_field in actual_mapping.keys():
            existing_fields = [f.name for f in arcpy.ListFields(output_shp)]
            if output_field not in existing_fields:
                field_type = field_types.get(output_field, 'TEXT')
                arcpy.AddField_management(output_shp, output_field, field_type)
                log(f"  添加字段：{output_field}")
        
        # 计算字段值
        with arcpy.da.UpdateCursor(output_shp, list(actual_mapping.values()) + list(actual_mapping.keys())) as cursor:
            for row in cursor:
                # 读取源字段值
                for i, (output_field, source_field) in enumerate(actual_mapping.items()):
                    source_idx = list(actual_mapping.values()).index(source_field)
                    target_idx = len(actual_mapping.values()) + i
                    
                    if row[source_idx] is not None:
                        row[target_idx] = row[source_idx]
                
                cursor.updateRow(row)
        
        # 统计记录数
        result['record_count'] = int(arcpy.GetCount_management(output_shp)[0])
        log(f"  记录数：{result['record_count']}")
        
    except Exception as e:
        result['status'] = '失败'
        result['errors'].append(str(e))
        log(f"  错误：{e}")
    
    return result


def main():
    """主函数"""
    import argparse
    
    parser = argparse.ArgumentParser(description='SHP 格式化工具')
    parser.add_argument('--input', required=True, help='输入根目录')
    parser.add_argument('--output', required=True, help='输出根目录')
    parser.add_argument('--rules', required=True, help='规则文件路径')
    
    args = parser.parse_args()
    
    log("=" * 60)
    log("SHP 格式化工具启动")
    log("=" * 60)
    
    # 加载规则
    with open(args.rules, 'r', encoding='utf-8') as f:
        rules = json.load(f)
    
    log(f"加载规则：{len(rules)} 条")
    
    # 遍历输入目录
    results = []
    basins = []
    
    for basin_name in os.listdir(args.input):
        basin_path = os.path.join(args.input, basin_name)
        if not os.path.isdir(basin_path):
            continue
        
        log(f"\n处理流域：{basin_name}")
        basins.append(basin_name)
        
        # 创建输出目录
        output_basin = os.path.join(args.output, basin_name)
        os.makedirs(output_basin, exist_ok=True)
        
        # 查找 SHP 文件
        for root, dirs, files in os.walk(basin_path):
            for file in files:
                if file.endswith('.shp'):
                    input_shp = os.path.join(root, file)
                    output_shp = os.path.join(output_basin, file)
                    
                    log(f"\n处理文件：{file}")
                    
                    # 获取字段映射
                    field_mapping = get_field_mapping(rules, file)
                    
                    if field_mapping:
                        result = process_shp(input_shp, output_shp, field_mapping)
                        result['basin'] = basin_name
                        results.append(result)
                    else:
                        log(f"  跳过：无匹配规则")
    
    # 输出结果
    log("\n" + "=" * 60)
    log("处理完成")
    log("=" * 60)
    
    # 以 JSON 格式输出结果（供父进程读取）
    print(f"RESULT:{json.dumps(results, ensure_ascii=False)}")
    
    # 统计
    success_count = sum(1 for r in results if r['status'] == '成功')
    log(f"\n总计：{len(results)} 个文件，成功 {success_count} 个")


if __name__ == "__main__":
    main()
