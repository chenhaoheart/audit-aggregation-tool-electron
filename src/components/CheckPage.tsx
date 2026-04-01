/**
 * 空间数据检查页面组件
 * 
 * 功能：
 * 1. 选择目标文件夹和水系 SHP 文件
 * 2. 执行空间数据检查
 * 3. 展示检查结果（汇总统计 + 详细数据）
 * 4. 导出 Excel 报告
 * 5. 查看检查日志
 * 
 * 状态管理：
 * - folderPath: 目标文件夹路径
 * - waterSystemPath: 水系 SHP 文件路径
 * - loading: 是否正在检查
 * - results: 检查结果
 * - logs: 检查日志
 * - showLogs: 是否显示日志
 * - activeTab: 当前激活的 Tab
 */

import { useState } from 'react'
import { api } from '../services/api'
import type { CheckResult, WaterRecord, DuanmianRecord, FangzhiRecord, YinhuanRecord } from '../types/checker'
import { MapEditor } from './gis/MapEditor'

/**
 * 空间数据检查页面
 */
export function CheckPage() {
  // ========== 状态管理 ==========
  
  /** 目标文件夹路径 */
  const [folderPath, setFolderPath] = useState('')
  /** 水系 SHP 文件路径 */
  const [waterSystemPath, setWaterSystemPath] = useState('')
  /** 是否正在检查 */
  const [loading, setLoading] = useState(false)
  /** 检查结果 */
  const [results, setResults] = useState<CheckResult[]>([])
  /** 检查日志 */
  const [logs, setLogs] = useState<string[]>([])
  /** 是否显示日志 */
  const [showLogs, setShowLogs] = useState(false)
  /** 当前激活的 Tab */
  const [activeTab, setActiveTab] = useState<'summary' | 'duanmian' | 'fangzhi' | 'yinhuan' | 'water'>('summary')
  /** 水系数据 */
  const [waterRecords, setWaterRecords] = useState<WaterRecord[]>([])
  /** 所有记录 */
  const [allRecords, setAllRecords] = useState<Record<string, any>[]>([])
  /** 是否显示 GIS 编辑器 */
  const [showMapEditor, setShowMapEditor] = useState(false)
  /** GIS 编辑器图层类型 */
  const [editorLayerType, setEditorLayerType] = useState<'点' | '线' | '面'>('面')
  /** 当前编辑的 SHP 路径 */
  const [currentShpPath, setCurrentShpPath] = useState<string>('')

  // ========== 事件处理 ==========
  
  /**
   * 选择目标文件夹
   */
  const handleSelectFolder = async () => {
    const path = await window.electronAPI.dialog.openFolder()
    if (path) {
      setFolderPath(path)
    }
  }

  /**
   * 选择水系 SHP 文件
   */
  const handleSelectWaterSystem = async () => {
    const path = await window.electronAPI.dialog.openFile({
      name: 'Shp Files',
      extensions: ['shp']
    })
    if (path) {
      setWaterSystemPath(path)
    }
  }

  /**
   * 开始检查
   */
  const handleStartCheck = async () => {
    if (!folderPath || !waterSystemPath) {
      alert('请选择文件夹和水系文件')
      return
    }

    setLoading(true)
    setLogs([])
    setResults([])
    
    try {
      const response = await api.checkSpaceData({
        folder_path: folderPath,
        water_system_shp: waterSystemPath
      })
      
      setResults(response.results)
      setWaterRecords(response.water_records)
      setAllRecords(response.all_records)
      setLogs(response.logs || [])
    } catch (error: any) {
      alert(`检查失败：${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  /**
   * 导出 Excel
   */
  const handleExport = async () => {
    if (results.length === 0) {
      alert('没有可导出的结果')
      return
    }

    const filePath = await window.electronAPI.dialog.saveFile('检查结果.xlsx')
    if (filePath) {
      try {
        await api.exportCheckResults(filePath, results)
        alert('导出完成')
      } catch (error: any) {
        alert(`导出失败：${error.message}`)
      }
    }
  }

  /**
   * 打开 GIS 编辑器
   */
  const handleOpenGisEditor = (layerType: '点' | '线' | '面', shpPath: string = '') => {
    setEditorLayerType(layerType)
    setCurrentShpPath(shpPath)
    setShowMapEditor(true)
  }

  /**
   * 清空结果
   */
  const handleClear = () => {
    setFolderPath('')
    setWaterSystemPath('')
    setResults([])
    setLogs([])
    setWaterRecords([])
    setAllRecords([])
    setShowLogs(false)
  }

  // ========== 渲染 Tab 内容 ==========
  
  const renderSummaryTab = () => (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <table className="w-full">
        <thead className="bg-slate-50">
          <tr>
            <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">序号</th>
            <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">文件名</th>
            <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">状态</th>
            <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">GIS</th>
            <th className="px-4 py-3 text-right text-sm font-semibold text-slate-700">总记录</th>
            <th className="px-4 py-3 text-right text-sm font-semibold text-slate-700">有效</th>
            <th className="px-4 py-3 text-right text-sm font-semibold text-slate-700">无效</th>
            <th className="px-4 py-3 text-right text-sm font-semibold text-slate-700">重复</th>
            <th className="px-4 py-3 text-right text-sm font-semibold text-slate-700">有效率</th>
          </tr>
        </thead>
        <tbody>
          {results.map((result, i) => (
            <tr key={i} className="border-t hover:bg-slate-50">
              <td className="px-4 py-3 text-sm">{i + 1}</td>
              <td className="px-4 py-3 text-sm">{result.file_name}</td>
              <td className="px-4 py-3 text-sm">
                <span className={`px-2 py-1 rounded text-xs ${
                  result.status === '通过' ? 'bg-green-100 text-green-700' :
                  result.status === '不通过' ? 'bg-red-100 text-red-700' :
                  'bg-yellow-100 text-yellow-700'
                }`}>
                  {result.status}
                </span>
              </td>
              <td className="px-4 py-3 text-sm">
                <button
                  onClick={() => handleOpenGisEditor('面', result.file_name)}
                  className="text-blue-500 hover:text-blue-700 font-medium"
                  title="GIS 编辑"
                >
                  🗺️ 编辑
                </button>
              </td>
              <td className="px-4 py-3 text-sm text-right">{result.total_records}</td>
              <td className="px-4 py-3 text-sm text-right">{result.valid_records}</td>
              <td className="px-4 py-3 text-sm text-right">{result.invalid_records}</td>
              <td className="px-4 py-3 text-sm text-right">{result.duplicate_records}</td>
              <td className="px-4 py-3 text-sm text-right">
                {result.total_records > 0 
                  ? `${(result.valid_records / result.total_records * 100).toFixed(1)}%` 
                  : 'N/A'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )

  const renderWaterTab = () => (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <table className="w-full">
        <thead className="bg-slate-50">
          <tr>
            <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">记录序号</th>
            <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">河流代码</th>
            <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">河流名称</th>
            <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">代码长度</th>
            <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">错误信息</th>
            <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">验证状态</th>
          </tr>
        </thead>
        <tbody>
          {waterRecords.map((record, i) => (
            <tr key={i} className="border-t hover:bg-slate-50">
              <td className="px-4 py-3 text-sm">{record.记录序号}</td>
              <td className="px-4 py-3 text-sm">{record.河流代码}</td>
              <td className="px-4 py-3 text-sm">{record.河流名称}</td>
              <td className="px-4 py-3 text-sm">{record.河流代码是否为 17 位}</td>
              <td className="px-4 py-3 text-sm">{record.错误信息}</td>
              <td className="px-4 py-3 text-sm">
                <span className={`px-2 py-1 rounded text-xs ${
                  record.验证状态 === '通过' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                }`}>
                  {record.验证状态}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )

  // ========== 渲染主界面 ==========
  
  return (
    <div className="space-y-6">
      {/* ========== 配置区域 ========== */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-slate-700 mb-4">检查配置</h2>
        
        {/* 文件夹选择 */}
        <div className="flex items-center gap-3 mb-4">
          <label className="w-24 font-medium text-slate-600">目标文件夹:</label>
          <input
            type="text"
            value={folderPath}
            readOnly
            className="flex-1 bg-slate-50"
            placeholder="选择要检查的文件夹..."
          />
          <button
            onClick={handleSelectFolder}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
          >
            浏览...
          </button>
        </div>

        {/* 水系文件选择 */}
        <div className="flex items-center gap-3 mb-4">
          <label className="w-24 font-medium text-slate-600">水系文件:</label>
          <input
            type="text"
            value={waterSystemPath}
            readOnly
            className="flex-1 bg-slate-50"
            placeholder="选择水系 Shp 文件..."
          />
          <button
            onClick={handleSelectWaterSystem}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
          >
            浏览...
          </button>
        </div>

        {/* 操作按钮 */}
        <div className="flex gap-3 pt-4 border-t">
          <button
            onClick={handleStartCheck}
            disabled={loading || !folderPath || !waterSystemPath}
            className="px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded font-semibold hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 transition-all"
          >
            {loading ? '检查中...' : '开始检查'}
          </button>
          
          <button
            onClick={handleExport}
            disabled={results.length === 0}
            className="px-6 py-2 bg-green-500 text-white rounded font-semibold hover:bg-green-600 disabled:opacity-50 transition-colors"
          >
            导出 Excel
          </button>
          
          <button
            onClick={handleClear}
            className="px-6 py-2 bg-red-500 text-white rounded font-semibold hover:bg-red-600 transition-colors"
          >
            清空
          </button>
          
          <button
            onClick={() => setShowLogs(!showLogs)}
            className="px-4 py-2 bg-slate-500 text-white rounded text-sm transition-colors"
          >
            {showLogs ? '隐藏日志' : '显示日志'}
          </button>
        </div>
      </div>

      {/* ========== 进度条 ========== */}
      {loading && (
        <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full animate-pulse-slow" style={{ width: '100%' }} />
        </div>
      )}

      {/* ========== 日志区域 ========== */}
      {showLogs && (
        <div className="bg-slate-900 rounded-lg p-4 font-mono text-sm text-green-400 max-h-48 overflow-auto">
          {logs.map((log, i) => (
            <div key={i} className="py-1">{log}</div>
          ))}
        </div>
      )}

      {/* ========== Tab 导航 ========== */}
      {results.length > 0 && (
        <div className="bg-white rounded-lg shadow">
          <div className="border-b">
            <nav className="flex gap-4 px-4">
              <button
                onClick={() => setActiveTab('summary')}
                className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === 'summary'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-slate-600 hover:text-slate-800'
                }`}
              >
                汇总统计
              </button>
              <button
                onClick={() => setActiveTab('duanmian')}
                className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === 'duanmian'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-slate-600 hover:text-slate-800'
                }`}
              >
                断面平面位置
              </button>
              <button
                onClick={() => setActiveTab('fangzhi')}
                className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === 'fangzhi'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-slate-600 hover:text-slate-800'
                }`}
              >
                防治对象分布
              </button>
              <button
                onClick={() => setActiveTab('yinhuan')}
                className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === 'yinhuan'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-slate-600 hover:text-slate-800'
                }`}
              >
                隐患要素分布
              </button>
              <button
                onClick={() => setActiveTab('water')}
                className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === 'water'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-slate-600 hover:text-slate-800'
                }`}
              >
                水系数据
              </button>
            </nav>
          </div>
          
          <div className="p-4">
            {activeTab === 'summary' && renderSummaryTab()}
            {activeTab === 'water' && renderWaterTab()}
            {activeTab === 'duanmian' && (
              <div className="text-slate-500 text-center py-8">详细数据展示（开发中...）</div>
            )}
            {activeTab === 'fangzhi' && (
              <div className="text-slate-500 text-center py-8">详细数据展示（开发中...）</div>
            )}
            {activeTab === 'yinhuan' && (
              <div className="text-slate-500 text-center py-8">详细数据展示（开发中...）</div>
            )}
          </div>
        </div>
      )}

      {/* ========== GIS 编辑器模态框 ========== */}
      {showMapEditor && (
        <MapEditor
          shpPath={currentShpPath || undefined}
          layerType={editorLayerType}
          onSave={(geojson) => {
            console.log('保存的 GeoJSON:', geojson)
            // 可以在这里触发刷新检查结果
          }}
          onClose={() => setShowMapEditor(false)}
        />
      )}
    </div>
  )
}

export default CheckPage
