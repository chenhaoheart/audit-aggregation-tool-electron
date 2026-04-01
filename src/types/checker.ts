/**
 * TypeScript 类型定义 - 空间数据检查模块
 * 
 * 包含检查相关的接口和类型定义
 */

/**
 * 检查结果项
 */
export interface CheckResult {
  /** 文件名 */
  file_name: string
  /** 文件路径 */
  file_path: string
  /** 所属文件夹名称 */
  folder_name: string
  /** 总记录数 */
  total_records: number
  /** 有效记录数 */
  valid_records: number
  /** 无效记录数 */
  invalid_records: number
  /** 重复记录数 */
  duplicate_records: number
  /** 状态：通过/不通过/文件未找到/字段缺失/读取失败 */
  status: '通过' | '不通过' | '文件未找到' | '字段缺失' | '读取失败'
  /** 错误信息列表 */
  errors: string[]
  /** 原始列名 */
  original_columns: string[]
}

/**
 * 水系记录
 */
export interface WaterRecord {
  /** 记录序号 */
  记录序号：number
  /** 河流代码 */
  河流代码: string
  /** 河流名称 */
  河流名称: string
  /** 河流代码长度是否为 17 位 */
  河流代码是否为 17 位: '是' | '否'
  /** 错误信息 */
  错误信息: string
  /** 验证状态 */
  验证状态: '通过' | '不通过'
  /** 被使用图层数 */
  被使用图层数?: number
  /** 被使用图层 */
  被使用图层?: string
}

/**
 * 检查请求参数
 */
export interface CheckRequest {
  /** 目标文件夹路径 */
  folder_path: string
  /** 水系 SHP 文件路径 */
  water_system_shp: string
}

/**
 * 检查响应数据
 */
export interface CheckResponse {
  /** 检查结果列表 */
  results: CheckResult[]
  /** 水系记录列表 */
  water_records: WaterRecord[]
  /** 所有记录（包含详细字段） */
  all_records: Record<string, any>[]
  /** 日志信息 */
  logs: string[]
}

/**
 * 断面平面位置记录
 */
export interface DuanmianRecord extends Record<string, any> {
  /** 河流代码 */
  河流代码: string
  /** 河流名称 */
  河流名称: string
  /** 编号 */
  编号: string
  /** 名称 */
  名称: string
  /** 河流代码长度 17 位 */
  河流代码长度 17 位: '是' | '否'
  /** 河流代码在水系中 */
  河流代码在水系中: '是' | '否'
  /** 河流名称与水系一致 */
  河流名称与水系一致: '是' | '否'
  /** 编号长度 23 位 */
  编号长度 23 位: '是' | '否'
  /** 编号前 17 位=河流代码 */
  编号前 17 位=河流代码：'是' | '否'
  /** 编号后 5 位=名称后 5 位 */
  编号后 5 位=名称后 5 位：'是' | '否'
  /** 断面名称 CS 格式 */
  断面名称 CS 格式：'是' | '否'
  /** CS 后河流名称 */
  CS 后河流名称：string
  /** 断面名称与河流名称一致 */
  断面名称与河流名称一致：'是' | '否'
  /** 验证状态 */
  验证状态: '通过' | '不通过'
  /** 错误信息 */
  错误信息：string
}

/**
 * 防治对象分布记录
 */
export interface FangzhiRecord extends Record<string, any> {
  /** 河流代码 */
  河流代码: string
  /** 河流名称 */
  河流名称: string
  /** 河流代码长度 17 位 */
  河流代码长度 17 位: '是' | '否'
  /** 河流代码在水系中 */
  河流代码在水系中: '是' | '否'
  /** 河流名称与水系一致 */
  河流名称与水系一致：'是' | '否'
  /** 验证状态 */
  验证状态：'通过' | '不通过'
  /** 错误信息 */
  错误信息：string
}

/**
 * 隐患要素分布记录
 */
export interface YinhuanRecord extends Record<string, any> {
  /** 河流代码 */
  河流代码: string
  /** 河流名称 */
  河流名称: string
  /** 编号 */
  编号: string
  /** 河流代码长度 17 位 */
  河流代码长度 17 位：'是' | '否'
  /** 河流代码在水系中 */
  河流代码在水系中：'是' | '否'
  /** 河流名称与水系一致 */
  河流名称与水系一致：'是' | '否'
  /** 编号长度 28 位 */
  编号长度 28 位：'是' | '否'
  /** 编号开头 6 位为数字 */
  编号开头 6 位为数字：'是' | '否'
  /** 编号 7-23 位=河流代码 */
  编号 7-23 位=河流代码：'是' | '否'
  /** 验证状态 */
  验证状态：'通过' | '不通过'
  /** 错误信息 */
  错误信息：string
}

/**
 * 筛选条件
 */
export interface FilterCondition {
  /** 状态筛选：全部/通过/不通过 */
  status?: string
  /** 河流代码筛选 */
  code?: string
  /** 河流名称筛选 */
  name?: string
}
