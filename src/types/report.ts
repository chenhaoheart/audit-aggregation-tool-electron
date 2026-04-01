/**
 * TypeScript 类型定义 - 成果报表模块
 * 
 * 包含报表相关的接口和类型定义
 */

/**
 * 报表数据总结构
 */
export interface ReportData {
  /** 附表 1: 防治对象名录 */
  fubiao1: Fubiao1Data
  /** 附表 2: 跨沟道路桥涵 */
  fubiao2: Fubiao2Data
  /** 附表 3: 沟滩占地 */
  fubiao3: Fubiao3Data
  /** 缺失的文件列表 */
  missing: string[]
}

/**
 * 附表 1 数据结构
 */
export interface Fubiao1Data {
  /** 记录列表 */
  records: Fubiao1Record[]
  /** 表头列表 */
  headers: string[]
  /** 合并单元格信息 */
  merge_info: MergeInfo
}

/**
 * 附表 1 记录
 */
export interface Fubiao1Record {
  /** 序号 */
  序号: number
  /** 县（区、市、旗）名称 */
  '1.县（区、市、旗）名称': string
  /** 县（区、市、旗）代码 */
  '2.县（区、市、旗）代码': string
  /** 乡镇名称 */
  '3.乡镇名称': string
  /** 乡镇代码 */
  '4.乡镇代码': string
  /** 名称 */
  '5.名称': string
  /** 代码 */
  '6.代码': string
  /** 类型 */
  '7.类型': string
  /** 人口 */
  '8.人口': string
  /** 河流名称 */
  '9.河流名称': string
  /** 河流代码 */
  '10.河流代码': string
  /** 跨沟道路桥涵 - 名称 */
  '11.名称': string
  /** 跨沟道路桥涵 - 编码 */
  '12.编码': string
  /** 塘（堰）坝 - 名称 */
  '13.名称': string
  /** 塘（堰）坝 - 编码 */
  '14.编码': string
  /** 多支齐汇 - 河流名称 */
  '15.河流名称': string
  /** 多支齐汇 - 河流代码 */
  '16.河流代码': string
  /** 束窄 */
  '17.束窄': '☑' | '☒' | ''
  /** 急弯 */
  '18.急弯': '☑' | '☒' | ''
  /** 低洼地 */
  '19.低洼地': '☑' | '☒' | ''
  /** 临河滑坡 */
  '20.临河滑坡': '☑' | '☒' | ''
  /** 泥石流 */
  '21.泥石流': '☑' | '☒' | ''
  /** 沟滩占地 */
  '22.沟滩占地': '☑' | '☒' | ''
  /** 溃决 */
  '23.溃决': '☑' | '☒' | ''
  /** 壅水 */
  '24.壅水': '☑' | '☒' | ''
  /** 顶托 */
  '25.顶托': '☑' | '☒' | ''
  /** 改道 */
  '26.改道': '☑' | '☒' | ''
  /** 漫流 */
  '27.漫流': '☑' | '☒' | ''
  /** 备注 */
  '28.备注': string
}

/**
 * 合并单元格信息
 */
export interface MergeInfo {
  /** 合并单元格列表：[起始行，起始列，行数，列数] */
  merge_cells: [number, number, number, number][]
}

/**
 * 附表 2 数据结构
 */
export interface Fubiao2Data {
  /** 记录列表 */
  records: Fubiao2Record[]
  /** 表头列表 */
  headers: string[]
}

/**
 * 附表 2 记录
 */
export interface Fubiao2Record {
  /** 序号 */
  序号: number
  /** 县（区、市、旗）名称 */
  '1.县（区、市、旗）名称': string
  /** 县（区、市、旗）代码 */
  '2.县（区、市、旗）代码': string
  /** 乡镇名称 */
  '3.乡镇名称': string
  /** 乡镇代码 */
  '4.乡镇代码': string
  /** 名称 */
  '5.名称': string
  /** 编码 */
  '6.编码': string
  /** 类型 */
  '7.类型': string
  /** 河流名称 */
  '8.河流名称': string
  /** 河流代码 */
  '9.河流代码': string
  /** 经度 */
  经度：string
  /** 纬度 */
  纬度：string
  /** 备注 */
  备注：string
}

/**
 * 附表 3 数据结构
 */
export interface Fubiao3Data {
  /** 记录列表 */
  records: Fubiao3Record[]
  /** 表头列表 */
  headers: string[]
}

/**
 * 附表 3 记录
 */
export interface Fubiao3Record {
  /** 序号 */
  序号：number
  /** 县（区、市、旗）名称 */
  '1.县（区、市、旗）名称': string
  /** 县（区、市、旗）代码 */
  '2.县（区、市、旗）代码': string
  /** 乡镇名称 */
  '3.乡镇名称': string
  /** 乡镇代码 */
  '4.乡镇代码': string
  /** 名称 */
  '5.名称': string
  /** 编码 */
  '6.编码': string
  /** 类型 */
  '7.类型': string
  /** 河流名称 */
  '8.河流名称': string
  /** 河流代码 */
  '9.河流代码': string
  /** 占地类型 */
  占地类型：string
  /** 占地面积（亩） */
  占地面积（亩）: string
  /** 备注 */
  备注：string
}

/**
 * 报表加载请求
 */
export interface ReportLoadRequest {
  /** 报表文件夹路径 */
  folder_path: string
}

/**
 * 报表加载响应
 */
export interface ReportLoadResponse {
  /** 报表数据 */
  data: ReportData
}

/**
 * 检查结果错误项
 */
export interface CheckError {
  /** 序号 */
  序号：number
  /** 表名 */
  表名：string
  /** 字段名 */
  字段名：string
  /** 错误类型 */
  错误类型：'格式错误' | '一致性错误'
  /** 错误描述 */
  错误描述：string
  /** 当前值 */
  当前值：string
}

/**
 * 检查结果响应
 */
export interface CheckResultResponse {
  /** 错误列表 */
  errors: CheckError[]
  /** 统计信息 */
  stats: {
    total: number
    format_errors: number
    consistency_errors: number
  }
}
