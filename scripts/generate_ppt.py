#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
使用 MiniMax 技能生成演示 PPT

功能：
1. 创建 PPT 结构
2. 生成每页内容
3. 添加图表和说明
"""

from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RgbColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE
from datetime import datetime
import os


def create_title_slide(prs, title, subtitle):
    """创建标题页"""
    slide = prs.slides.add_slide(prs.slide_layouts[0])
    
    # 设置标题
    title_shape = slide.shapes.title
    title_shape.text = title
    title_shape.text_frame.paragraphs[0].font.size = Pt(44)
    title_shape.text_frame.paragraphs[0].font.bold = True
    title_shape.text_frame.paragraphs[0].font.color.rgb = RgbColor(30, 58, 138)
    
    # 设置副标题
    subtitle = slide.placeholders[1]
    subtitle.text = subtitle
    subtitle.text_frame.paragraphs[0].font.size = Pt(24)
    subtitle.text_frame.paragraphs[0].font.color.rgb = RgbColor(100, 116, 139)
    
    return slide


def create_content_slide(prs, title, content_items):
    """创建内容页"""
    slide = prs.slides.add_slide(prs.slide_layouts[1])
    
    # 设置标题
    title_shape = slide.shapes.title
    title_shape.text = title
    title_shape.text_frame.paragraphs[0].font.size = Pt(36)
    title_shape.text_frame.paragraphs[0].font.bold = True
    title_shape.text_frame.paragraphs[0].font.color.rgb = RgbColor(30, 58, 138)
    
    # 添加内容
    body_shape = slide.placeholders[1]
    tf = body_shape.text_frame
    tf.clear()
    
    for item in content_items:
        p = tf.add_paragraph()
        p.text = item['text']
        p.level = item.get('level', 0)
        p.font.size = Pt(item.get('font_size', 20))
        if item.get('bold'):
            p.font.bold = True
        if item.get('color'):
            p.font.color.rgb = RgbColor(*item['color'])
    
    return slide


def create_feature_slide(prs, title, features):
    """创建功能特性页"""
    slide = prs.slides.add_slide(prs.slide_layouts[1])
    
    # 标题
    title_shape = slide.shapes.title
    title_shape.text = title
    title_shape.text_frame.paragraphs[0].font.size = Pt(36)
    title_shape.text_frame.paragraphs[0].font.bold = True
    title_shape.text_frame.paragraphs[0].font.color.rgb = RgbColor(30, 58, 138)
    
    # 添加特性框
    left = Inches(0.5)
    top = Inches(2.0)
    box_width = Inches(3.5)
    box_height = Inches(2.5)
    spacing = Inches(0.3)
    
    for i, feature in enumerate(features):
        col = i % 2
        row = i // 2
        
        # 创建圆角矩形
        shape = slide.shapes.add_shape(
            MSO_SHAPE.ROUNDED_RECTANGLE,
            left + col * (box_width + spacing),
            top + row * (box_height + spacing),
            box_width,
            box_height
        )
        shape.fill.solid()
        shape.fill.fore_color.rgb = RgbColor(59, 130, 246)
        shape.line.color.rgb = RgbColor(37, 99, 235)
        
        # 添加文字
        tf = shape.text_frame
        tf.text = feature['title']
        tf.paragraphs[0].font.size = Pt(18)
        tf.paragraphs[0].font.bold = True
        tf.paragraphs[0].font.color.rgb = RgbColor(255, 255, 255)
        tf.paragraphs[0].alignment = PP_ALIGN.CENTER
        
        p = tf.add_paragraph()
        p.text = feature['desc']
        p.font.size = Pt(14)
        p.font.color.rgb = RgbColor(255, 255, 255)
        p.alignment = PP_ALIGN.CENTER
    
    return slide


def create_architecture_slide(prs):
    """创建架构图页"""
    slide = prs.slides.add_slide(prs.slide_layouts[5])  # 空白布局
    
    # 标题
    title = slide.shapes.add_textbox(
        Inches(0.5), Inches(0.3), Inches(9), Inches(0.8)
    )
    title.text_frame.text = "技术架构"
    title.text_frame.paragraphs[0].font.size = Pt(36)
    title.text_frame.paragraphs[0].font.bold = True
    title.text_frame.paragraphs[0].font.color.rgb = RgbColor(30, 58, 138)
    title.text_frame.paragraphs[0].alignment = PP_ALIGN.CENTER
    
    # Electron 主进程
    shape = slide.shapes.add_shape(
        MSO_SHAPE.RECTANGLE,
        Inches(1), Inches(1.5), Inches(7.5), Inches(1.2)
    )
    shape.fill.solid()
    shape.fill.fore_color.rgb = RgbColor(239, 68, 68)
    shape.text_frame.text = "Electron 主进程\n窗口管理、IPC 通信、生命周期"
    shape.text_frame.paragraphs[0].font.size = Pt(16)
    shape.text_frame.paragraphs[0].font.color.rgb = RgbColor(255, 255, 255)
    
    # React 渲染进程
    shape = slide.shapes.add_shape(
        MSO_SHAPE.RECTANGLE,
        Inches(1), Inches(3.2), Inches(7.5), Inches(1.2)
    )
    shape.fill.solid()
    shape.fill.fore_color.rgb = RgbColor(96, 165, 250)
    shape.text_frame.text = "React 渲染进程\n组件化 UI、状态管理、用户交互"
    shape.text_frame.paragraphs[0].font.size = Pt(16)
    shape.text_frame.paragraphs[0].font.color.rgb = RgbColor(255, 255, 255)
    
    # FastAPI 后端
    shape = slide.shapes.add_shape(
        MSO_SHAPE.RECTANGLE,
        Inches(1), Inches(4.9), Inches(7.5), Inches(1.2)
    )
    shape.fill.solid()
    shape.fill.fore_color.rgb = RgbColor(34, 197, 94)
    shape.text_frame.text = "FastAPI 后端\n业务逻辑、数据处理、API 接口"
    shape.text_frame.paragraphs[0].font.size = Pt(16)
    shape.text_frame.paragraphs[0].font.color.rgb = RgbColor(255, 255, 255)
    
    # 箭头
    arrow1 = slide.shapes.add_shape(
        MSO_SHAPE.DOWN_ARROW,
        Inches(4.5), Inches(2.8), Inches(0.5), Inches(0.3)
    )
    arrow1.fill.solid()
    arrow1.fill.fore_color.rgb = RgbColor(148, 163, 184)
    
    arrow2 = slide.shapes.add_shape(
        MSO_SHAPE.DOWN_ARROW,
        Inches(4.5), Inches(4.5), Inches(0.5), Inches(0.3)
    )
    arrow2.fill.solid()
    arrow2.fill.fore_color.rgb = RgbColor(148, 163, 184)
    
    return slide


def create_comparison_slide(prs):
    """创建对比页"""
    slide = prs.slides.add_slide(prs.slide_layouts[1])
    
    # 标题
    title_shape = slide.shapes.title
    title_shape.text = "架构对比：PySide6 vs Electron"
    title_shape.text_frame.paragraphs[0].font.size = Pt(32)
    title_shape.text_frame.paragraphs[0].font.bold = True
    
    # 创建表格
    rows = 6
    cols = 3
    left = Inches(0.5)
    top = Inches(2.0)
    width = Inches(9)
    height = Inches(0.8)
    
    table = slide.shapes.add_table(rows, cols, left, top, width, height).table
    
    # 设置列宽
    table.columns[0].width = Inches(2.5)
    table.columns[1].width = Inches(3.25)
    table.columns[2].width = Inches(3.25)
    
    # 表头
    headers = ['对比项', 'PySide6 (原架构)', 'Electron (新架构)']
    for i, header in enumerate(headers):
        cell = table.cell(0, i)
        cell.text = header
        cell.text_frame.paragraphs[0].font.bold = True
        cell.text_frame.paragraphs[0].font.size = Pt(14)
        cell.fill.solid()
        cell.fill.fore_color.rgb = RgbColor(59, 130, 246)
    
    # 内容
    data = [
        ['跨平台支持', 'Windows only', 'Windows/macOS/Linux'],
        ['UI 框架', 'Qt Widgets', 'React 18 + TypeScript'],
        ['样式系统', 'Qt Stylesheet', 'Tailwind CSS'],
        ['打包体积', '~200MB', '~100MB'],
        ['开发生态', 'Python 生态', 'Web 生态 (npm)']
    ]
    
    for row_idx, row_data in enumerate(data, 1):
        for col_idx, cell_data in enumerate(row_data):
            cell = table.cell(row_idx, col_idx)
            cell.text = cell_data
            cell.text_frame.paragraphs[0].font.size = Pt(12)
            if col_idx > 0:
                cell.fill.solid()
                cell.fill.fore_color.rgb = RgbColor(240, 249, 255)
    
    return slide


def generate_ppt(output_path: str):
    """生成完整 PPT"""
    print(f"开始生成演示 PPT: {output_path}")
    
    # 创建演示文稿
    prs = Presentation()
    
    # 1. 标题页
    create_title_slide(
        prs,
        "审核汇集工具",
        "Electron + React + FastAPI 架构迁移\n" + datetime.now().strftime("%Y年%m月")
    )
    
    # 2. 项目概述
    create_content_slide(prs, "项目概述", [
        {'text': '项目名称：审核汇集工具', 'level': 0, 'bold': True},
        {'text': '原架构：PySide6 桌面应用', 'level': 1},
        {'text': '新架构：Electron + React + FastAPI', 'level': 1},
        {'text': '', 'level': 0},
        {'text': '核心功能：', 'level': 0, 'bold': True},
        {'text': '空间数据检查 - 验证 SHP 文件与水系数据匹配', 'level': 1},
        {'text': '成果报表展示 - 加载、展示 Excel 报表', 'level': 1},
        {'text': 'SHP 属性格式化 - 批量格式化属性表', 'level': 1},
    ])
    
    # 3. 架构对比
    create_comparison_slide(prs)
    
    # 4. 技术架构
    create_architecture_slide(prs)
    
    # 5. 技术栈详解
    create_content_slide(prs, "技术栈详解", [
        {'text': 'Electron 28.0', 'level': 0, 'bold': True},
        {'text': '跨平台桌面应用容器', 'level': 1},
        {'text': '集成 Chromium + Node.js', 'level': 1},
        {'text': '', 'level': 0},
        {'text': 'React 18 + TypeScript', 'level': 0, 'bold': True},
        {'text': '组件化 UI 开发', 'level': 1},
        {'text': '类型安全、状态管理', 'level': 1},
        {'text': '', 'level': 0},
        {'text': 'FastAPI + Uvicorn', 'level': 0, 'bold': True},
        {'text': '高性能 RESTful API', 'level': 1},
        {'text': '自动文档、异步支持', 'level': 1},
        {'text': '', 'level': 0},
        {'text': 'Tailwind CSS + Vite', 'level': 0, 'bold': True},
        {'text': '原子化 CSS、极速构建', 'level': 1},
    ])
    
    # 6. 核心功能
    create_feature_slide(prs, "核心功能", [
        {
            'title': '🔍 空间数据检查',
            'desc': '水系匹配验证\nSH P 文件校验\nExcel 报告导出'
        },
        {
            'title': '📊 成果报表',
            'desc': '3 个附表加载\n数据筛选展示\n质量检查'
        },
        {
            'title': '🛠️ SHP 格式化',
            'desc': '字段映射配置\n批量处理\nArcGIS 集成'
        },
        {
            'title': '📱 跨平台',
            'desc': 'Windows/macOS/Linux\n一致体验\n现代化 UI'
        },
    ])
    
    # 7. 项目结构
    create_content_slide(prs, "项目结构", [
        {'text': '总文件数：28 个', 'level': 0, 'bold': True},
        {'text': '总代码量：~120KB', 'level': 1},
        {'text': '', 'level': 0},
        {'text': '目录结构：', 'level': 0, 'bold': True},
        {'text': 'electron/ - Electron 主进程 (3 个文件)', 'level': 1},
        {'text': 'src/ - React 前端源码 (12 个文件)', 'level': 1},
        {'text': 'backend/ - FastAPI 后端 (10 个文件)', 'level': 1},
        {'text': '配置文件 - package.json 等 (7 个文件)', 'level': 1},
        {'text': '文档 - README.md 等 (4 个文件)', 'level': 1},
    ])
    
    # 8. 开发指南
    create_content_slide(prs, "开发指南", [
        {'text': '安装依赖：', 'level': 0, 'bold': True},
        {'text': 'npm install', 'level': 1},
        {'text': 'pip install -r requirements.txt', 'level': 1},
        {'text': '', 'level': 0},
        {'text': '启动开发：', 'level': 0, 'bold': True},
        {'text': '终端 1: cd backend && python main.py', 'level': 1},
        {'text': '终端 2: npm run electron:dev', 'level': 1},
        {'text': '', 'level': 0},
        {'text': '生产打包：', 'level': 0, 'bold': True},
        {'text': 'npm run electron:build:win', 'level': 1},
    ])
    
    # 9. 成果展示
    create_content_slide(prs, "项目成果", [
        {'text': '✅ 架构文档完成', 'level': 0},
        {'text': '已上传飞书知识库', 'level': 1, 'color': (34, 197, 94)},
        {'text': '', 'level': 0},
        {'text': '✅ 完整项目代码', 'level': 0},
        {'text': '28 个文件，~120KB 代码', 'level': 1, 'color': (34, 197, 94)},
        {'text': '', 'level': 0},
        {'text': '✅ 详细注释文档', 'level': 0},
        {'text': '每个文件都有功能说明', 'level': 1, 'color': (34, 197, 94)},
        {'text': '', 'level': 0},
        {'text': '✅ 快速开始指南', 'level': 0},
        {'text': 'README.md 包含使用说明', 'level': 1, 'color': (34, 197, 94)},
    ])
    
    # 10. 总结页
    create_title_slide(
        prs,
        "感谢观看",
        "Q & A\n项目地址：/Users/chenhao/github_pro/audit-aggregation-tool-electron"
    )
    
    # 保存 PPT
    prs.save(output_path)
    print(f"PPT 已生成：{output_path}")
    
    # 统计
    print(f"\n幻灯片数量：{len(prs.slides)}")
    print(f"文件大小：{os.path.getsize(output_path) / 1024:.1f} KB")
    
    return output_path


if __name__ == "__main__":
    output = "审核汇集工具 - 项目演示.pptx"
    generate_ppt(output)
