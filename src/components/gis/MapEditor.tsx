/**
 * OpenLayers 地图编辑器组件
 * 支持：点线面绘制、编辑、删除、属性编辑、SHP 导入导出
 */

import { useEffect, useRef, useState } from 'react'
import Map from 'ol/Map'
import View from 'ol/View'
import { Tile as TileLayer, Vector as VectorLayer } from 'ol/layer'
import { OSM, XYZ, Vector as VectorSource } from 'ol/source'
import { Draw, Modify, Snap, Select, Pointer } from 'ol/interaction'
import { Circle, Fill, Stroke, Style, Text } from 'ol/style'
import { GeoJSON } from 'ol/format'
import { fromLonLat, toLonLat } from 'ol/proj'
import { api } from '../../services/api'

interface MapEditorProps {
  shpPath?: string                    // 现有 SHP 文件路径
  layerType: '点' | '线' | '面'       // 图层类型
  onSave?: (geojson: any) => void
  onClose: () => void
}

// 天地图密钥 (需要替换为你的密钥)
const TIANDITU_TOKEN = 'YOUR_TIANDITU_TOKEN'

export function MapEditor({ shpPath, layerType, onSave, onClose }: MapEditorProps) {
  const mapRef = useRef<Map | null>(null)
  const vectorSourceRef = useRef<VectorSource | null>(null)
  const drawInteractionRef = useRef<Draw | null>(null)
  const modifyInteractionRef = useRef<Modify | null>(null)
  const selectInteractionRef = useRef<Select | null>(null)
  
  const [loading, setLoading] = useState(false)
  const [currentTool, setCurrentTool] = useState<'draw' | 'edit' | 'select' | null>(null)
  const [selectedFeature, setSelectedFeature] = useState<any>(null)
  const [featureCount, setFeatureCount] = useState(0)
  const [fields, setFields] = useState<any[]>([])

  useEffect(() => {
    initMap()
    return () => {
      mapRef.current?.dispose()
    }
  }, [])

  const initMap = () => {
    // 创建矢量图层
    vectorSourceRef.current = new VectorSource({
      wrapX: false
    })

    const vectorLayer = new VectorLayer({
      source: vectorSourceRef.current,
      style: (feature: any) => {
        const geomType = feature.getGeometry().getType()
        return new Style({
          fill: new Fill({
            color: geomType === 'Polygon' ? 'rgba(34, 197, 94, 0.5)' : undefined
          }),
          stroke: new Stroke({
            color: geomType === 'Point' ? '#ef4444' : geomType === 'LineString' ? '#3b82f6' : '#22c55e',
            width: geomType === 'Point' ? 0 : 3
          }),
          image: geomType === 'Point' ? new Circle({
            radius: 8,
            fill: new Fill({ color: '#ef4444' }),
            stroke: new Stroke({ color: '#fff', width: 2 })
          }) : undefined
        })
      }
    })

    // 创建地图
    mapRef.current = new Map({
      target: 'map-editor',
      layers: [
        // 天地图矢量底图
        new TileLayer({
          source: new XYZ({
            url: `https://t{s}.tianditu.gov.cn/vec_c/wmts?tk=${TIANDITU_TOKEN}&Service=WMTS&Request=GetTile&Version=1.0.0&Layer=vec&Style=default&TileMatrixSet=c&TileMatrix={z}&TileRow={y}&TileCol={x}&format=tiles`,
            tileLoadFunction: (tile, src) => {
              const img = tile.getImage() as HTMLImageElement
              img.src = src
            }
          })
        }),
        vectorLayer
      ],
      view: new View({
        center: fromLonLat([104.1954, 35.8617]),
        zoom: 4,
        minZoom: 2,
        maxZoom: 18
      }),
      controls: []
    })

    // 选择交互
    const selectInteraction = new Select({
      style: (feature: any) => {
        const geomType = feature.getGeometry().getType()
        return new Style({
          fill: new Fill({
            color: geomType === 'Polygon' ? 'rgba(239, 68, 68, 0.5)' : undefined
          }),
          stroke: new Stroke({
            color: '#ef4444',
            width: 4
          }),
          image: new Circle({
            radius: 10,
            fill: new Fill({ color: '#ef4444' }),
            stroke: new Stroke({ color: '#fff', width: 2 })
          })
        })
      }
    })

    selectInteraction.on('select', (e: any) => {
      const selected = e.target.getFeatures()
      if (selected.getLength() > 0) {
        const feature = selected.item(0)
        setSelectedFeature({
          id: feature.getId(),
          properties: feature.getProperties()
        })
      } else {
        setSelectedFeature(null)
      }
    })

    selectInteractionRef.current = selectInteraction
    mapRef.current.addInteraction(selectInteraction)

    // 修改交互
    const modifyInteraction = new Modify({
      source: vectorSourceRef.current
    })
    modifyInteractionRef.current = modifyInteraction
    mapRef.current.addInteraction(modifyInteraction)

    // 监听要素变化
    vectorSourceRef.current.on('addfeature', () => {
      updateFeatureCount()
    })

    vectorSourceRef.current.on('removefeature', () => {
      updateFeatureCount()
    })

    // 加载现有 SHP 数据
    if (shpPath) {
      loadShpData(shpPath)
    }

    // 根据图层类型设置默认工具
    if (!shpPath) {
      enableDraw()
    }
  }

  const loadShpData = async (path: string) => {
    setLoading(true)
    try {
      const response = await api.getGisPreview(path)
      const geojson = response.geojson
      const format = new GeoJSON()
      
      const features = format.readFeatures(geojson, {
        featureProjection: 'EPSG:3857',
        dataProjection: 'EPSG:4326'
      })
      
      vectorSourceRef.current?.addFeatures(features)
      
      // 获取字段信息
      const fieldsResponse = await api.getGisFields(path)
      setFields(fieldsResponse.fields || [])
      
      // 缩放至数据范围
      const extent = vectorSourceRef.current?.getExtent()
      if (extent && mapRef.current) {
        mapRef.current.getView().fit(extent, { padding: [50, 50, 50, 50], duration: 500 })
      }
      
      updateFeatureCount()
    } catch (error) {
      console.error('加载 SHP 失败:', error)
      alert('加载地图数据失败')
    } finally {
      setLoading(false)
    }
  }

  const updateFeatureCount = () => {
    const count = vectorSourceRef.current?.getFeatures().length || 0
    setFeatureCount(count)
  }

  const enableDraw = () => {
    // 移除现有绘制交互
    if (drawInteractionRef.current) {
      mapRef.current?.removeInteraction(drawInteractionRef.current)
    }

    // 根据图层类型确定几何类型
    let geomType: string
    if (layerType === '点') geomType = 'Point'
    else if (layerType === '线') geomType = 'LineString'
    else geomType = 'Polygon'

    const drawInteraction = new Draw({
      source: vectorSourceRef.current!,
      type: geomType
    })

    drawInteraction.on('drawend', (e: any) => {
      const feature = e.feature
      
      // 创建属性编辑弹窗
      const properties = feature.getProperties()
      const popupHtml = `
        <div style="padding: 10px; min-width: 200px;">
          <h4 style="margin: 0 0 10px 0; font-size: 14px; font-weight: bold;">属性编辑</h4>
          ${fields.map(f => `
            <div style="margin-bottom: 8px;">
              <label style="display: block; font-size: 12px; color: #666; margin-bottom: 2px;">${f.name}</label>
              <input type="text" value="${properties[f.name] || ''}" 
                     data-field="${f.name}"
                     style="width: 100%; padding: 4px; border: 1px solid #ddd; border-radius: 4px;" />
            </div>
          `).join('')}
          <button id="save-attr" style="background: #3b82f6; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer;">保存</button>
        </div>
      `
      
      const popup = feature.get('popup')
      if (popup) {
        popup.getElement().innerHTML = popupHtml
      }
      
      setCurrentTool(null)
    })

    drawInteractionRef.current = drawInteraction
    mapRef.current?.addInteraction(drawInteraction)
    setCurrentTool('draw')
  }

  const enableEdit = () => {
    if (drawInteractionRef.current) {
      mapRef.current?.removeInteraction(drawInteractionRef.current)
    }
    setCurrentTool('edit')
  }

  const enableSelect = () => {
    if (drawInteractionRef.current) {
      mapRef.current?.removeInteraction(drawInteractionRef.current)
    }
    setCurrentTool('select')
  }

  const deleteSelected = () => {
    const selected = selectInteractionRef.current?.getFeatures()
    if (selected && selected.getLength() > 0) {
      const feature = selected.item(0)
      vectorSourceRef.current?.removeFeature(feature)
      setSelectedFeature(null)
    }
  }

  const clearAll = () => {
    if (confirm('确定清除所有绘制的要素吗？')) {
      vectorSourceRef.current?.clear()
      setFeatureCount(0)
      setSelectedFeature(null)
    }
  }

  const getGeoJSON = () => {
    const format = new GeoJSON()
    const features = vectorSourceRef.current?.getFeatures() || []
    
    const geojson = format.writeFeaturesObject(features, {
      featureProjection: 'EPSG:3857',
      dataProjection: 'EPSG:4326'
    })
    
    return geojson
  }

  const handleSave = async () => {
    const geojson = getGeoJSON()
    
    if (geojson.features.length === 0) {
      alert('请先绘制要素')
      return
    }

    if (onSave) {
      onSave(geojson)
    }

    try {
      const outputPath = shpPath || `/tmp/new_layer_${Date.now()}.shp`
      await api.saveGeoJSONToShp(geojson, outputPath)
      alert(`保存成功！已保存 ${geojson.features.length} 个要素`)
      onClose()
    } catch (error) {
      alert(`保存失败：${error}`)
    }
  }

  const handleExport = () => {
    const geojson = getGeoJSON()
    const blob = new Blob([JSON.stringify(geojson, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'drawn_features.geojson'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-[95vw] h-[95vh] flex flex-col">
        {/* 标题栏 */}
        <div className="flex justify-between items-center p-4 border-b">
          <div>
            <h2 className="text-lg font-semibold">
              GIS 编辑 - {layerType}图层
            </h2>
            <p className="text-sm text-slate-500">
              要素数量：{featureCount}
            </p>
          </div>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-700 text-xl">✕</button>
        </div>

        {/* 工具栏 */}
        <div className="flex gap-2 p-3 border-b bg-slate-50">
          <button
            onClick={enableDraw}
            className={`px-3 py-1.5 rounded flex items-center gap-2 ${currentTool === 'draw' ? 'bg-blue-500 text-white' : 'bg-white border hover:bg-slate-100'}`}
          >
            <span>✏️</span> 绘制
          </button>
          
          <button
            onClick={enableEdit}
            className={`px-3 py-1.5 rounded flex items-center gap-2 ${currentTool === 'edit' ? 'bg-blue-500 text-white' : 'bg-white border hover:bg-slate-100'}`}
          >
            <span>🔧</span> 编辑
          </button>
          
          <button
            onClick={enableSelect}
            className={`px-3 py-1.5 rounded flex items-center gap-2 ${currentTool === 'select' ? 'bg-blue-500 text-white' : 'bg-white border hover:bg-slate-100'}`}
          >
            <span>🎯</span> 选择
          </button>
          
          <div className="w-px h-6 bg-slate-300 mx-2" />
          
          <button
            onClick={deleteSelected}
            disabled={!selectedFeature}
            className="px-3 py-1.5 rounded bg-white border hover:bg-red-50 hover:text-red-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            🗑️ 删除选中
          </button>
          
          <button
            onClick={clearAll}
            disabled={featureCount === 0}
            className="px-3 py-1.5 rounded bg-white border hover:bg-red-50 hover:text-red-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            清除全部
          </button>
          
          <div className="flex-1" />
          
          <button
            onClick={handleExport}
            disabled={featureCount === 0}
            className="px-3 py-1.5 rounded bg-green-50 text-green-600 border border-green-200 hover:bg-green-100 disabled:opacity-50"
          >
            导出 GeoJSON
          </button>
          
          <button
            onClick={handleSave}
            disabled={featureCount === 0}
            className="px-4 py-1.5 rounded bg-blue-500 text-white font-semibold hover:bg-blue-600 disabled:opacity-50"
          >
            保存为 SHP
          </button>
        </div>

        {/* 地图容器 */}
        <div id="map-editor" className="flex-1 relative">
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10">
              <div className="text-blue-500 font-medium">加载地图数据中...</div>
            </div>
          )}
        </div>

        {/* 属性面板 */}
        {selectedFeature && (
          <div className="border-t p-4 bg-slate-50 max-h-48 overflow-auto">
            <h3 className="font-semibold mb-3">选中要素属性</h3>
            <div className="grid grid-cols-2 gap-2 text-sm">
              {Object.entries(selectedFeature.properties || {})
                .filter(([key]) => key !== 'geometry')
                .map(([key, value]) => (
                  <div key={key} className="flex">
                    <span className="font-medium w-32 text-slate-600">{key}:</span>
                    <span className="text-slate-800">{String(value)}</span>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* 使用说明 */}
        <div className="border-t p-3 bg-slate-50 text-sm text-slate-600">
          <strong>使用说明：</strong>
          <span className="ml-2">点击"绘制"开始绘制要素 • 双击完成绘制 • 点击"编辑"调整形状 • 点击"选择"查看属性 • 滚动鼠标缩放地图</span>
        </div>
      </div>
    </div>
  )
}
