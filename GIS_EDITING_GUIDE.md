# GIS 编辑功能使用说明

## 📍 功能概述

基于 **OpenLayers** 的地图编辑功能，支持：
- ✅ 点/线/面要素绘制
- ✅ 要素编辑（移动顶点、调整形状）
- ✅ 属性查看与编辑
- ✅ SHP 文件导入导出
- ✅ GeoJSON 导出

## 🚀 快速开始

### 1. 启动项目

```bash
# 前端
cd /Users/chenhao/github_pro/audit-aggregation-tool-electron
npm run dev

# 后端（新终端）
cd /Users/chenhao/github_pro/audit-aggregation-tool-electron/backend
python main.py
```

### 2. 打开 GIS 编辑器

1. 启动项目后，进入 **空间数据检查** 页面
2. 执行检查后，在结果表格中点击 **🗺️ 编辑** 按钮
3. 打开 GIS 编辑器模态框

### 3. 绘制要素

#### 绘制模式
- 点击 **✏️ 绘制** 按钮开始绘制
- 根据图层类型（点/线/面）自动选择几何类型
- **点**：在地图上单击放置点
- **线**：依次点击添加顶点，双击完成
- **面**：依次点击添加顶点，双击闭合

#### 编辑模式
- 点击 **🔧 编辑** 按钮进入编辑模式
- 拖动顶点调整形状
- 拖动边线移动要素

#### 选择模式
- 点击 **🎯 选择** 按钮进入选择模式
- 单击要素选中（红色高亮）
- 查看属性面板

### 4. 管理要素

| 操作 | 方法 |
|------|------|
| 删除选中 | 选中要素后点击 **🗑️ 删除选中** |
| 清除全部 | 点击 **清除全部** 按钮 |
| 查看属性 | 选中要素后查看底部属性面板 |

### 5. 保存与导出

#### 保存为 SHP
```
点击 保存为 SHP → 选择保存路径 → 确认
```

#### 导出 GeoJSON
```
点击 导出 GeoJSON → 自动下载 .geojson 文件
```

## 🛠️ 技术细节

### 坐标系
- **默认**：EPSG:4326 (WGS84)
- **支持**：CGCS2000 (EPSG:4490)
- **地图投影**：EPSG:3857 (Web Mercator)

### 底图
- **天地图矢量**：需要替换 `TIANDITU_TOKEN`
- **备用**：OpenStreetMap

### 数据格式
```json
{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "geometry": {
        "type": "Polygon",
        "coordinates": [...]
      },
      "properties": {
        "字段 1": "值 1",
        "字段 2": "值 2"
      }
    }
  ]
}
```

## 📝 常见问题

### Q1: 地图不显示？
**A**: 检查天地图密钥是否配置，或网络是否正常。

### Q2: 无法保存 SHP？
**A**: 确保后端服务运行正常，检查输出路径权限。

### Q3: 坐标系不对？
**A**: 在保存时指定正确的 CRS（如 EPSG:4490）。

## 🔧 开发指南

### 添加新图层类型

```typescript
// 在 MapEditor.tsx 中
const [editorLayerType, setEditorLayerType] = useState<'点' | '线' | '面' | '多边形'>('多边形')
```

### 自定义样式

```typescript
// 在 vectorLayer 的 style 配置中
style: (feature: any) => {
  return new Style({
    fill: new Fill({ color: 'rgba(34, 197, 94, 0.5)' }),
    stroke: new Stroke({ color: '#22c55e', width: 3 })
  })
}
```

### 添加新工具

```typescript
// 在工具栏添加按钮
<button onClick={() => {
  // 你的工具逻辑
}}>
  🛠️ 新工具
</button>
```

## 📚 参考资料

- [OpenLayers 官方文档](https://openlayers.org/docs/)
- [天地图 API](http://lbs.tianditu.gov.cn/)
- [GeoJSON 规范](https://geojson.org/)

---

*最后更新：2026-04-01*
