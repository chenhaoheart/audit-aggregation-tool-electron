/**
 * 成果报表展示页面组件
 * 
 * 功能：
 * 1. 加载 Excel 报表数据（3 个附表）
 * 2. 展示表格数据（支持筛选）
 * 3. 检查报表数据
 * 4. 导出检查结果
 * 5. 空间数据校验
 */

import { useState } from 'react'
import { api } from '../services/api'
import type { ReportData, Fubiao1Record } from '../types/report'

export function ReportPage() {
  const [folderPath, setFolderPath] = useState('')
  const [loading, setLoading] = useState(false)
  const [reportData, setReportData] = useState<ReportData | null>(null)

  const handleSelectFolder = async () => {
    const path = await window.electronAPI.dialog.openFolder()
    if (path) setFolderPath(path)
  }

  const handleLoadData = async () => {
    if (!folderPath) {
      alert('请选择文件夹')
      return
    }

    setLoading(true)
    try {
      const response = await api.loadReport({ folder_path: folderPath })
      setReportData(response.data)
    } catch (error: any) {
      alert(`加载失败：${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const handleClear = () => {
    setFolderPath('')
    setReportData(null)
  }

  return (
    <div className="space-y-6">
      {/* 文件选择区域 */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-slate-700 mb-4">数据加载</h2>
        
        <div className="flex items-center gap-3 mb-4">
          <label className="w-32 font-medium text-slate-600">成果报表文件夹:</label>
          <input
            type="text"
            value={folderPath}
            readOnly
            className="flex-1 bg-slate-50"
            placeholder="选择包含附表 Excel 文件的文件夹..."
          />
          <button
            onClick={handleSelectFolder}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
          >
            浏览...
          </button>
        </div>

        <div className="flex gap-3 pt-4 border-t">
          <button
            onClick={handleLoadData}
            disabled={loading || !folderPath}
            className="px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded font-semibold hover:from-blue-600 hover:to-purple-700 disabled:opacity-50"
          >
            {loading ? '加载中...' : '加载数据'}
          </button>
          
          <button
            onClick={handleClear}
            className="px-6 py-2 bg-red-500 text-white rounded font-semibold hover:bg-red-600"
          >
            清空
          </button>
        </div>
      </div>

      {/* 数据展示 */}
      {reportData && (
        <div className="text-center py-8 text-slate-500">
          报表数据已加载，共 {reportData.fubiao1.records.length + reportData.fubiao2.records.length + reportData.fubiao3.records.length} 条记录
          <br/>
          （详细表格展示功能开发中...）
        </div>
      )}
    </div>
  )
}

export default ReportPage
