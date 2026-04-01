/**
 * SHP 属性格式化页面组件
 * 
 * 功能：
 * 1. 选择输入/输出目录
 * 2. 检查 ArcGIS 环境
 * 3. 配置字段映射
 * 4. 执行批量格式化
 * 5. 查看处理结果
 */

import { useState } from 'react'
import { api } from '../services/api'
import type { FormatResult } from '../types/formatter'

export function FormatPage() {
  const [inputPath, setInputPath] = useState('')
  const [outputPath, setOutputPath] = useState('')
  const [loading, setLoading] = useState(false)
  const [envStatus, setEnvStatus] = useState<'checking' | 'ready' | 'error'>('checking')
  const [envMessage, setEnvMessage] = useState('正在检测 ArcGIS 环境...')
  const [results, setResults] = useState<FormatResult[]>([])

  const handleSelectInput = async () => {
    const path = await window.electronAPI.dialog.openFolder()
    if (path) setInputPath(path)
  }

  const handleSelectOutput = async () => {
    const path = await window.electronAPI.dialog.openFolder()
    if (path) setOutputPath(path)
  }

  const handleStartProcess = async () => {
    if (!inputPath || !outputPath) {
      alert('请选择输入和输出目录')
      return
    }

    setLoading(true)
    try {
      const response = await api.formatShp({
        input_root: inputPath,
        output_root: outputPath
      })
      setResults(response.results)
    } catch (error: any) {
      alert(`处理失败：${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* 环境状态 */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-slate-700 mb-4">环境状态</h2>
        <div className="flex items-center justify-between">
          <div className={`text-sm font-medium ${
            envStatus === 'ready' ? 'text-green-600' :
            envStatus === 'error' ? 'text-red-600' :
            'text-blue-600'
          }`}>
            {envMessage}
          </div>
          <button className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
            配置 ArcGIS
          </button>
        </div>
      </div>

      {/* 处理配置 */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-slate-700 mb-4">处理配置</h2>
        
        <div className="flex items-center gap-3 mb-4">
          <label className="w-24 font-medium text-slate-600">输入目录:</label>
          <input
            type="text"
            value={inputPath}
            readOnly
            className="flex-1 bg-slate-50"
            placeholder="选择包含流域文件夹的根目录..."
          />
          <button
            onClick={handleSelectInput}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            浏览...
          </button>
        </div>

        <div className="flex items-center gap-3 mb-4">
          <label className="w-24 font-medium text-slate-600">输出目录:</label>
          <input
            type="text"
            value={outputPath}
            readOnly
            className="flex-1 bg-slate-50"
            placeholder="选择输出目录..."
          />
          <button
            onClick={handleSelectOutput}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            浏览...
          </button>
        </div>

        <div className="flex gap-3 pt-4 border-t">
          <button
            onClick={handleStartProcess}
            disabled={loading || !inputPath || !outputPath}
            className="px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded font-semibold hover:from-blue-600 hover:to-purple-700 disabled:opacity-50"
          >
            {loading ? '处理中...' : '开始处理'}
          </button>
          
          <button className="px-4 py-2 bg-slate-500 text-white rounded">
            字段映射配置
          </button>
        </div>
      </div>

      {/* 处理结果 */}
      {results.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-slate-700 mb-4">处理结果</h2>
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left">序号</th>
                <th className="px-4 py-3 text-left">流域/目录</th>
                <th className="px-4 py-3 text-left">输出文件</th>
                <th className="px-4 py-3 text-right">记录数</th>
                <th className="px-4 py-3 text-left">状态</th>
              </tr>
            </thead>
            <tbody>
              {results.map((result, i) => (
                <tr key={i} className="border-t hover:bg-slate-50">
                  <td className="px-4 py-3 text-sm">{i + 1}</td>
                  <td className="px-4 py-3 text-sm">{result.basin}</td>
                  <td className="px-4 py-3 text-sm">{result.output_file}</td>
                  <td className="px-4 py-3 text-sm text-right">{result.record_count}</td>
                  <td className="px-4 py-3 text-sm">
                    <span className={`px-2 py-1 rounded text-xs ${
                      result.status === '成功' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {result.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default FormatPage
