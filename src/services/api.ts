/**
 * API 服务封装
 * 
 * 功能：
 * 1. 封装 axios 客户端
 * 2. 统一错误处理
 * 3. 请求/响应拦截器
 * 4. API 方法封装
 */

import axios, { AxiosInstance, AxiosError, AxiosResponse } from 'axios'
import type { ApiResponse } from '../types/common'
import type { CheckRequest, CheckResponse } from '../types/checker'
import type { ReportLoadRequest, ReportLoadResponse, CheckResultResponse } from '../types/report'
import type { FormatRequest, FormatResponse, EnvCheckResponse } from '../types/formatter'

/**
 * API 基础 URL
 * 
 * 开发模式：使用 Vite 代理（/api）
 * 生产模式：使用相对路径
 */
const API_BASE_URL = '/api'

/**
 * 创建 axios 实例
 */
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 300000, // 5 分钟超时（处理大文件）
  headers: {
    'Content-Type': 'application/json'
  }
})

/**
 * 请求拦截器
 */
apiClient.interceptors.request.use(
  (config) => {
    // 可在请求前添加 token 等
    console.log(`[API] Request: ${config.method?.toUpperCase()} ${config.url}`)
    return config
  },
  (error) => {
    console.error('[API] Request error:', error)
    return Promise.reject(error)
  }
)

/**
 * 响应拦截器
 */
apiClient.interceptors.response.use(
  (response: AxiosResponse<ApiResponse>) => {
    // 统一处理响应
    if (response.data && !response.data.success) {
      const error = new Error(response.data.error || '请求失败')
      return Promise.reject(error)
    }
    return response
  },
  (error: AxiosError<ApiResponse>) => {
    // 统一处理错误
    let message = '网络错误'
    
    if (error.response) {
      // 服务器返回错误响应
      message = error.response.data?.detail || error.response.data?.error || `HTTP ${error.response.status}`
    } else if (error.request) {
      // 请求已发送但未收到响应
      message = '服务器无响应，请检查后端服务是否启动'
    } else {
      // 请求配置错误
      message = error.message
    }
    
    console.error(`[API] Error: ${message}`)
    return Promise.reject(new Error(message))
  }
)

/**
 * API 服务类
 */
export const api = {
  // ========== 空间数据检查 ==========
  
  /**
   * 开始空间数据检查
   * @param request 检查请求参数
   * @returns 检查结果
   */
  async checkSpaceData(request: CheckRequest): Promise<CheckResponse> {
    const response = await apiClient.post<ApiResponse<CheckResponse>>('/checker/start', request)
    return response.data.data!
  },
  
  /**
   * 导出检查结果
   * @param filePath 保存路径
   * @param results 检查结果
   */
  async exportCheckResults(filePath: string, results: any[]): Promise<void> {
    await apiClient.post<ApiResponse>('/checker/export', {
      file_path: filePath,
      results
    })
  },
  
  // ========== 成果报表 ==========
  
  /**
   * 加载报表数据
   * @param request 加载请求
   * @returns 报表数据
   */
  async loadReport(request: ReportLoadRequest): Promise<ReportLoadResponse> {
    const response = await apiClient.post<ApiResponse<ReportLoadResponse>>('/report/load', request)
    return response.data.data!
  },
  
  /**
   * 检查报表数据
   * @param folderPath 报表文件夹
   * @returns 检查结果
   */
  async checkReport(folderPath: string): Promise<CheckResultResponse> {
    const response = await apiClient.post<ApiResponse<CheckResultResponse>>('/report/check', {
      folder_path: folderPath
    })
    return response.data.data!
  },
  
  /**
   * 导出报表
   * @param filePath 保存路径
   * @param data 报表数据
   */
  async exportReport(filePath: string, data: any): Promise<void> {
    await apiClient.post<ApiResponse>('/report/export', {
      file_path: filePath,
      data
    })
  },
  
  // ========== SHP 格式化 ==========
  
  /**
   * 开始格式化
   * @param request 格式化请求
   * @returns 格式化结果
   */
  async formatShp(request: FormatRequest): Promise<FormatResponse> {
    const response = await apiClient.post<ApiResponse<FormatResponse>>('/formatter/process', request)
    return response.data.data!
  },
  
  /**
   * 检查 ArcGIS 环境
   * @returns 环境检测结果
   */
  async checkArcGISEnvironment(): Promise<EnvCheckResponse> {
    const response = await apiClient.get<ApiResponse<EnvCheckResponse>>('/formatter/env-check')
    return response.data.data!
  },
  
  /**
   * 保存 ArcGIS 配置
   * @param pythonPath Python 路径
   */
  async saveArcGISConfig(pythonPath: string): Promise<void> {
    await apiClient.post<ApiResponse>('/formatter/config', {
      python_path: pythonPath
    })
  },
  
  // ========== 配置管理 ==========
  
  /**
   * 获取字段映射配置
   * @returns 配置数据
   */
  async getFieldMapping(): Promise<any> {
    const response = await apiClient.get<ApiResponse>('/config/fields')
    return response.data.data!
  },
  
  /**
   * 保存字段映射配置
   * @param config 配置数据
   */
  async saveFieldMapping(config: any): Promise<void> {
    await apiClient.post<ApiResponse>('/config/fields', config)
  },
  
  // ========== GIS 服务 ==========
  
  /**
   * 获取 SHP 预览数据
   * @param shpPath SHP 文件路径
   * @param limit 限制要素数量
   */
  async getGisPreview(shpPath: string, limit: number = 1000): Promise<any> {
    const response = await apiClient.post<ApiResponse>('/gis/preview', {
      shp_path: shpPath,
      limit
    })
    return response.data.data!
  },
  
  /**
   * 保存 GeoJSON 为 SHP
   * @param geojson GeoJSON 数据
   * @param outputPath 输出路径
   */
  async saveGeoJSONToShp(geojson: any, outputPath: string): Promise<any> {
    const response = await apiClient.post<ApiResponse>('/gis/save', {
      geojson,
      output_path: outputPath
    })
    return response.data.data!
  },
  
  /**
   * 更新要素属性
   * @param shpPath SHP 文件路径
   * @param fid 要素 ID
   * @param attributes 属性数据
   */
  async updateFeatureAttribute(shpPath: string, fid: number, attributes: any): Promise<any> {
    const response = await apiClient.patch<ApiResponse>(`/gis/attributes/${fid}`, {
      shp_path: shpPath,
      attributes
    })
    return response.data.data!
  },
  
  /**
   * 删除要素
   * @param shpPath SHP 文件路径
   * @param fid 要素 ID
   */
  async deleteFeature(shpPath: string, fid: number): Promise<any> {
    const response = await apiClient.delete<ApiResponse>(`/gis/features/${fid}`, {
      data: { shp_path: shpPath }
    })
    return response.data.data!
  },
  
  /**
   * 获取 SHP 字段信息
   * @param shpPath SHP 文件路径
   */
  async getGisFields(shpPath: string): Promise<any> {
    const response = await apiClient.get<ApiResponse>(`/gis/fields/${encodeURIComponent(shpPath)}`)
    return response.data.data!
  },
  
  /**
   * 创建新图层
   * @param outputPath 输出路径
   * @param geometryType 几何类型
   * @param fields 字段列表
   * @param crs 坐标系
   */
  async createLayer(outputPath: string, geometryType: string, fields: any[], crs: string = 'EPSG:4326'): Promise<any> {
    const response = await apiClient.post<ApiResponse>('/gis/layer/create', {
      output_path: outputPath,
      geometry_type: geometryType,
      fields,
      crs
    })
    return response.data.data!
  }
}

export default api
