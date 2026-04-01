"""
GIS 数据处理器
支持：SHP 读写、GeoJSON 转换、属性编辑、坐标系转换
"""

import geopandas as gpd
from shapely.geometry import mapping, shape, Point, LineString, Polygon
import json
from typing import Optional, List, Dict, Any
import os


class GisProcessor:
    """GIS 数据处理器"""
    
    def __init__(self, shp_path: str):
        self.shp_path = shp_path
        self.gdf: Optional[gpd.GeoDataFrame] = None
        self._load()
    
    def _load(self):
        """加载 SHP 文件"""
        if not os.path.exists(self.shp_path):
            raise FileNotFoundError(f'SHP 文件不存在：{self.shp_path}')
        
        self.gdf = gpd.read_file(self.shp_path, engine='pyogrio')
    
    def to_geojson(self, limit: int = 1000) -> dict:
        """转换为 GeoJSON"""
        if self.gdf is None:
            return {'type': 'FeatureCollection', 'features': []}
        
        # 限制返回数量
        gdf_limited = self.gdf.head(limit)
        
        # 转换为 GeoJSON
        geojson = json.loads(gdf_limited.to_json())
        return geojson
    
    def get_bounds(self) -> list:
        """获取边界范围 [minx, miny, maxx, maxy]"""
        if self.gdf is None or len(self.gdf) == 0:
            return [0, 0, 0, 0]
        
        bounds = self.gdf.total_bounds
        return bounds.tolist()
    
    def get_crs(self) -> str:
        """获取坐标系"""
        if self.gdf is None:
            return "EPSG:4326"
        
        crs = self.gdf.crs
        if crs is None:
            return "EPSG:4326"
        
        # 尝试获取 EPSG 代码
        epsg = crs.to_epsg()
        if epsg:
            return f"EPSG:{epsg}"
        return crs.to_string()
    
    def get_fields(self) -> List[dict]:
        """获取字段列表"""
        if self.gdf is None:
            return []
        
        fields = []
        for col in self.gdf.columns:
            if col == 'geometry':
                continue
            
            dtype = str(self.gdf[col].dtype)
            field_type = 'str'
            if 'int' in dtype:
                field_type = 'int'
            elif 'float' in dtype:
                field_type = 'float'
            elif 'bool' in dtype:
                field_type = 'bool'
            
            fields.append({
                'name': col,
                'type': field_type,
                'dtype': dtype
            })
        
        return fields
    
    def update_feature(self, fid: int, attributes: dict) -> bool:
        """更新单个要素的属性"""
        if self.gdf is None:
            return False
        
        if fid < 0 or fid >= len(self.gdf):
            return False
        
        # 更新属性
        for key, value in attributes.items():
            if key in self.gdf.columns and key != 'geometry':
                self.gdf.at[fid, key] = value
        
        # 保存回 SHP 文件
        self.gdf.to_file(self.shp_path, driver='ESRI Shapefile', encoding='utf-8')
        return True
    
    def add_feature(self, geometry: dict, attributes: dict) -> int:
        """添加新要素"""
        if self.gdf is None:
            return -1
        
        geom = shape(geometry)
        new_row = {**attributes, 'geometry': geom}
        
        # 创建新的 GeoDataFrame 并合并
        new_gdf = gpd.GeoDataFrame([new_row], crs=self.gdf.crs)
        self.gdf = gpd.GeoDataFrame(
            pd.concat([self.gdf, new_gdf], ignore_index=True)
        )
        
        # 保存
        self.gdf.to_file(self.shp_path, driver='ESRI Shapefile', encoding='utf-8')
        return len(self.gdf) - 1
    
    def delete_feature(self, fid: int) -> bool:
        """删除要素"""
        if self.gdf is None or fid < 0 or fid >= len(self.gdf):
            return False
        
        self.gdf = self.gdf.drop(fid).reset_index(drop=True)
        self.gdf.to_file(self.shp_path, driver='ESRI Shapefile', encoding='utf-8')
        return True
    
    def get_feature(self, fid: int) -> Optional[dict]:
        """获取单个要素"""
        if self.gdf is None or fid < 0 or fid >= len(self.gdf):
            return None
        
        row = self.gdf.iloc[fid]
        feature = {
            'type': 'Feature',
            'id': fid,
            'geometry': mapping(row['geometry']),
            'properties': {k: v for k, v in row.items() if k != 'geometry'}
        }
        return feature
    
    def get_feature_count(self) -> int:
        """获取要素数量"""
        if self.gdf is None:
            return 0
        return len(self.gdf)
    
    def get_geometry_type(self) -> str:
        """获取几何类型"""
        if self.gdf is None or len(self.gdf) == 0:
            return 'Unknown'
        
        geom_type = self.gdf.geometry.iloc[0].geom_type
        return geom_type
    
    @staticmethod
    def create_empty_layer(
        output_path: str,
        geometry_type: str,
        fields: List[dict],
        crs: str = "EPSG:4326"
    ) -> bool:
        """创建空图层"""
        import pandas as pd
        
        try:
            # 创建空的 DataFrame
            data = {field['name']: pd.Series(dtype=field['type']) for field in fields}
            data['geometry'] = [None]
            
            gdf = gpd.GeoDataFrame(data, crs=crs)
            gdf = gdf.iloc[0:0]  # 清空数据但保留结构
            
            # 确保目录存在
            os.makedirs(os.path.dirname(output_path), exist_ok=True)
            
            # 保存
            gdf.to_file(output_path, driver='ESRI Shapefile', encoding='utf-8')
            return True
        except Exception as e:
            print(f"创建图层失败：{e}")
            return False


# 导入 pandas
import pandas as pd
