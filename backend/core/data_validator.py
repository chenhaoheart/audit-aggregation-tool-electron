"""
数据验证器

功能：
1. 检查报表数据格式错误
2. 检查数据一致性问题
3. 生成检查报告
"""

from typing import List, Dict, Any, Optional
from loguru import logger


class DataValidator:
    """
    数据验证器
    
    检查报表数据的格式和一致性
    """
    
    def __init__(self, report_data: Dict[str, Any]):
        """
        初始化验证器
        
        Args:
            report_data: 报表数据字典
        """
        self.report_data = report_data
        self.errors = []
    
    def check_all(self) -> List[Dict[str, Any]]:
        """
        执行所有检查
        
        Returns:
            错误列表
        """
        self.errors = []
        
        # 检查附表 1
        self.check_fubiao1()
        
        # 检查附表 2
        self.check_fubiao2()
        
        # 检查附表 3
        self.check_fubiao3()
        
        logger.info(f"数据检查完成：发现 {len(self.errors)} 个错误")
        return self.errors
    
    def check_fubiao1(self):
        """检查附表 1"""
        records = self.report_data.get('fubiao1', {}).get('records', [])
        
        for i, record in enumerate(records, 1):
            # 检查县代码格式（应为 6 位数字）
            county_code = str(record.get('2.县（区、市、旗）代码', ''))
            if county_code and not county_code.isdigit():
                self.add_error('附表 1', i, '县代码', '格式错误', 
                             f'县代码 [{county_code}] 非数字', county_code)
            elif county_code and len(county_code) != 6:
                self.add_error('附表 1', i, '县代码', '格式错误',
                             f'县代码 [{county_code}] 长度不为 6 位', county_code)
            
            # 检查乡镇代码格式（应为 9 位数字）
            township_code = str(record.get('4.乡镇代码', ''))
            if township_code and not township_code.isdigit():
                self.add_error('附表 1', i, '乡镇代码', '格式错误',
                             f'乡镇代码 [{township_code}] 非数字', township_code)
            elif township_code and len(township_code) != 9:
                self.add_error('附表 1', i, '乡镇代码', '格式错误',
                             f'乡镇代码 [{township_code}] 长度不为 9 位', township_code)
            
            # 检查跨沟道路桥涵编码一致性
            if record.get('11.名称') and not record.get('12.编码'):
                self.add_error('附表 1', i, '跨沟道路桥涵', '一致性错误',
                             '有名称但无编码', f"{record.get('11.名称')}")
    
    def check_fubiao2(self):
        """检查附表 2"""
        records = self.report_data.get('fubiao2', {}).get('records', [])
        
        for i, record in enumerate(records, 1):
            # 检查编码格式
            code = str(record.get('6.编码', ''))
            if code and not code.isdigit():
                self.add_error('附表 2', i, '编码', '格式错误',
                             f'编码 [{code}] 非数字', code)
            
            # 检查经度纬度格式
            lon = str(record.get('经度', ''))
            lat = str(record.get('纬度', ''))
            
            if lon:
                try:
                    lon_val = float(lon)
                    if lon_val < 73 or lon_val > 135:
                        self.add_error('附表 2', i, '经度', '格式错误',
                                     f'经度 [{lon}] 超出合理范围 (73-135)', lon)
                except ValueError:
                    self.add_error('附表 2', i, '经度', '格式错误',
                                 f'经度 [{lon}] 非数字', lon)
            
            if lat:
                try:
                    lat_val = float(lat)
                    if lat_val < 3 or lat_val > 54:
                        self.add_error('附表 2', i, '纬度', '格式错误',
                                     f'纬度 [{lat}] 超出合理范围 (3-54)', lat)
                except ValueError:
                    self.add_error('附表 2', i, '纬度', '格式错误',
                                 f'纬度 [{lat}] 非数字', lat)
    
    def check_fubiao3(self):
        """检查附表 3"""
        records = self.report_data.get('fubiao3', {}).get('records', [])
        
        for i, record in enumerate(records, 1):
            # 检查占地面积（应为数字）
            area = str(record.get('占地面积（亩）', ''))
            if area:
                try:
                    area_val = float(area)
                    if area_val < 0:
                        self.add_error('附表 3', i, '占地面积', '格式错误',
                                     f'占地面积 [{area}] 为负数', area)
                except ValueError:
                    self.add_error('附表 3', i, '占地面积', '格式错误',
                                 f'占地面积 [{area}] 非数字', area)
    
    def add_error(self, table: str, row: int, field: str, 
                  error_type: str, description: str, value: str):
        """
        添加错误记录
        
        Args:
            table: 表名
            row: 行号
            field: 字段名
            error_type: 错误类型（格式错误/一致性错误）
            description: 错误描述
            value: 当前值
        """
        self.errors.append({
            '序号': row,
            '表名': table,
            '字段名': field,
            '错误类型': error_type,
            '错误描述': description,
            '当前值': value
        })


# 测试
if __name__ == "__main__":
    # 示例用法
    test_data = {
        'fubiao1': {'records': [{'2.县（区、市、旗）代码': '123'}]},
        'fubiao2': {'records': []},
        'fubiao3': {'records': []}
    }
    
    validator = DataValidator(test_data)
    errors = validator.check_all()
    print(f"发现 {len(errors)} 个错误")
