/**
 * TypeScript 类型定义 - SHP 格式化模块
 * 
 * 包含格式化相关的接口和类型定义
 */

/**
 * 字段映射规则
 */
export interface FieldMappingRule {
  /** 输出文件名 */
  output_name: string
  /** 关键词列表（用于匹配源文件） */
  keywords: string[]
  /** 字段映射：输出字段名 -> 可能的源字段名列表 */
  field_mapping: Record<string, string[]>
}

/**
 * 字段映射配置
 */
export interface FieldMappingConfig {
  /** 映射规则列表 */
  rules: FieldMappingRule[]
}

/**
 * 格式化请求
 */
export interface FormatRequest {
  /** 输入根目录 */
  input_root: string
  /** 输出根目录 */
  output_root: string
}

/**
 * 格式化结果项
 */
export interface FormatResult {
  /** 流域/目录名称 */
  basin: string
  /** 输出文件路径 */
  output_file: string
  /** 记录数 */
  record_count: number
  /** 状态：成功/失败 */
  status: '成功' | '失败'
  /** 错误信息 */
  errors: string[]
}

/**
 * 格式化响应
 */
export interface FormatResponse {
  /** 结果列表 */
  results: FormatResult[]
  /** 日志信息 */
  logs: string[]
}

/**
 * ArcGIS 环境配置
 */
export interface ArcGISConfig {
  /** Python 路径 */
  python_path: string
  /** 是否已验证 */
  verified: boolean
}

/**
 * 环境检测响应
 */
export interface EnvCheckResponse {
  /** 是否成功 */
  success: boolean
  /** 消息 */
  message: string
  /** Python 路径 */
  python_path: string
}
