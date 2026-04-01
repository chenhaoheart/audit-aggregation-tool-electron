"""
GIS 服务 API 路由
支持：SHP 预览、属性编辑、GeoJSON 导入导出、坐标系转换
"""

from fastapi import APIRouter, HTTPException, UploadFile, File
from pydantic import BaseModel
from backend.core.gis_processor import GisProcessor
import geopandas as gpd
from shapely.geometry import shape
import json
import os
from typing import List, Optional

router = APIRouter(prefix='/api/gis', tags=['GIS 服务'])


class PreviewRequest(BaseModel):
    shp_path: str
    limit: int = 1000


class PreviewResponse(BaseModel):
    success: bool
    geojson: dict
    bounds: list  # [minx, miny, maxx, maxy]
    crs: str
    feature_count: int
    fields: list  # 字段列表


@router.post('/preview', response_model=PreviewResponse)
async def get_shp_preview(request: PreviewRequest):
    """获取 SHP 文件预览数据 (GeoJSON)"""
    try:
        processor = GisProcessor(request.shp_path)
        geojson = processor.to_geojson(limit=request.limit)
        bounds = processor.get_bounds()
        crs = processor.get_crs()
        fields = processor.get_fields()
        
        return PreviewResponse(
            success=True,
            geojson=geojson,
            bounds=bounds,
            crs=crs,
            feature_count=len(geojson.get('features', [])),
            fields=fields
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


class SaveGeoJSONRequest(BaseModel):
    geojson: dict
    output_path: str
    crs: str = "EPSG:4326"


@router.post('/save')
async def save_geojson_to_shp(request: SaveGeoJSONRequest):
    """将 GeoJSON 保存为 SHP 文件"""
    try:
        # 创建 GeoDataFrame
        gdf = gpd.GeoDataFrame.from_features(request.geojson, crs=request.crs)
        
        # 确保输出目录存在
        os.makedirs(os.path.dirname(request.output_path), exist_ok=True)
        
        # 保存为 SHP
        gdf.to_file(request.output_path, driver='ESRI Shapefile', encoding='utf-8')
        
        return {
            'success': True,
            'message': f'已保存 {len(gdf)} 个要素',
            'output_path': request.output_path,
            'feature_count': len(gdf)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


class UpdateAttributeRequest(BaseModel):
    shp_path: str
    fid: int
    attributes: dict


@router.patch('/attributes/{fid}')
async def update_feature_attribute(request: UpdateAttributeRequest, fid: int):
    """更新单个要素的属性"""
    try:
        processor = GisProcessor(request.shp_path)
        success = processor.update_feature(fid, request.attributes)
        return {'success': success, 'message': '属性已更新'}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete('/features/{fid}')
async def delete_feature(request: UpdateAttributeRequest, fid: int):
    """删除单个要素"""
    try:
        processor = GisProcessor(request.shp_path)
        success = processor.delete_feature(fid)
        return {'success': success, 'message': '要素已删除'}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post('/upload')
async def upload_shp_file(file: UploadFile = File(...)):
    """上传 SHP 文件 (支持 zip 包)"""
    try:
        upload_dir = '/tmp/shp_uploads'
        os.makedirs(upload_dir, exist_ok=True)
        
        file_path = os.path.join(upload_dir, file.filename)
        with open(file_path, 'wb') as f:
            f.write(await file.read())
        
        return {
            'success': True,
            'file_path': file_path,
            'message': '上传成功'
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get('/crs/list')
async def list_coordinate_systems():
    """获取常用坐标系列表"""
    return {
        'success': True,
        'crs_list': [
            {'code': 'EPSG:4326', 'name': 'WGS84 (GPS 坐标系)'},
            {'code': 'EPSG:4490', 'name': 'CGCS2000 (国家 2000)'},
            {'code': 'EPSG:3857', 'name': 'Web Mercator (网络地图)'},
            {'code': 'EPSG:4547', 'name': 'CGCS2000 / 3-degree Gauss-Kruger zone 39'},
            {'code': 'EPSG:4548', 'name': 'CGCS2000 / 3-degree Gauss-Kruger zone 40'},
        ]
    }


class CreateLayerRequest(BaseModel):
    """创建新图层请求"""
    output_path: str
    geometry_type: str  # Point, LineString, Polygon
    fields: List[dict]  # [{name: '字段名', type: 'str'|'int'|'float'}]
    crs: str = "EPSG:4326"


@router.post('/layer/create')
async def create_new_layer(request: CreateLayerRequest):
    """创建新的空 SHP 图层"""
    try:
        from shapely.geometry import Point, LineString, Polygon
        
        # 定义几何类型映射
        geom_mapping = {
            'Point': Point,
            'LineString': LineString,
            'Polygon': Polygon
        }
        
        if request.geometry_type not in geom_mapping:
            raise HTTPException(status_code=400, detail=f'不支持的几何类型：{request.geometry_type}')
        
        # 创建空的 GeoDataFrame
        schema = {field['name']: field['type'] for field in request.fields}
        gdf = gpd.GeoDataFrame(columns=list(schema.keys()) + ['geometry'], crs=request.crs)
        gdf['geometry'] = None
        
        # 确保输出目录存在
        os.makedirs(os.path.dirname(request.output_path), exist_ok=True)
        
        # 保存为空 SHP
        gdf.to_file(request.output_path, driver='ESRI Shapefile', encoding='utf-8')
        
        return {
            'success': True,
            'message': f'已创建 {request.geometry_type} 图层',
            'output_path': request.output_path,
            'fields': list(schema.keys())
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


class BatchUpdateRequest(BaseModel):
    """批量更新请求"""
    shp_path: str
    updates: List[dict]  # [{fid: int, attributes: dict}]


@router.post('/attributes/batch')
async def batch_update_attributes(request: BatchUpdateRequest):
    """批量更新要素属性"""
    try:
        processor = GisProcessor(request.shp_path)
        success_count = 0
        
        for update in request.updates:
            try:
                processor.update_feature(update['fid'], update['attributes'])
                success_count += 1
            except:
                pass
        
        return {
            'success': True,
            'message': f'已更新 {success_count}/{len(request.updates)} 个要素',
            'success_count': success_count
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get('/fields/{shp_path:path}')
async def get_shp_fields(shp_path: str):
    """获取 SHP 文件的字段信息"""
    try:
        processor = GisProcessor(shp_path)
        fields = processor.get_fields()
        return {
            'success': True,
            'fields': fields
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
