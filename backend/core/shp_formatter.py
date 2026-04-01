"""
SHP 属性格式化处理器

功能：
1. 批量处理 SHP 文件
2. 应用字段映射规则
3. 调用 ArcGIS Python 执行处理
4. 子进程模式（避免 ArcGIS 依赖污染主环境）
"""

import os
import sys
import json
import tempfile
import subprocess
import shutil
from typing import List, Dict, Any, Optional, Callable
from loguru import logger

from backend.core.config_manager import get_config, ArcGISConfig


def get_arcgis_python_path() -> Optional[str]:
    """
    获取配置的 ArcGIS Python 路径
    
    查找顺序：
    1. 用户配置的路径
    2. ArcGIS Pro 默认路径
    3. ArcGIS Desktop 10.8 默认路径
    
    Returns:
        Python 可执行文件路径或 None
    """
    config = ArcGISConfig()
    python_dir = config.python_path
    
    if not python_dir:
        # 尝试默认路径 - 优先 ArcGIS Pro
        pro_paths = [
            r"C:\Program Files\ArcGIS\Pro\bin\Python\envs\arcgispro-py3",
            r"C:\Program Files (x86)\ArcGIS\Pro\bin\Python\envs\arcgispro-py3",
        ]
        for p in pro_paths:
            if os.path.exists(p):
                python_dir = p
                break
        
        # 如果 Pro 未找到，尝试 ArcGIS Desktop 10.8
        if not python_dir:
            desktop_paths = [
                r"C:\Python27\ArcGIS10.8",
            ]
            for p in desktop_paths:
                if os.path.exists(p):
                    python_dir = p
                    break
    
    if not python_dir:
        return None
    
    # 查找 python.exe
    python_exe = os.path.join(python_dir, "python.exe")
    if os.path.exists(python_exe):
        return python_exe
    
    # 尝试 Scripts 目录
    python_exe = os.path.join(python_dir, "Scripts", "python.exe")
    if os.path.exists(python_exe):
        return python_exe
    
    return None


def test_arcgis_connection(python_exe: str) -> tuple:
    """
    测试 ArcGIS Python 连接
    
    Args:
        python_exe: Python 可执行文件路径
    
    Returns:
        (是否成功，错误信息)
    """
    try:
        result = subprocess.run(
            [python_exe, "-c", "import arcpy; print('OK')"],
            capture_output=True,
            text=True,
            timeout=30
        )
        
        if result.returncode == 0 and "OK" in result.stdout:
            return True, None
        else:
            return False, result.stderr or "无法导入 arcpy 模块"
            
    except subprocess.TimeoutExpired:
        return False, "连接超时"
    except Exception as e:
        return False, str(e)


class ShpFormatter:
    """
    SHP 格式化处理器
    
    使用子进程模式调用 ArcGIS Python 执行处理
    避免 ArcGIS 依赖污染主环境
    """
    
    def __init__(self):
        self.config = get_config()
        self.progress_callback: Optional[Callable[[str], None]] = None
        self._cancelled = False
        self._process = None
    
    def set_progress_callback(self, callback: Callable[[str], None]):
        """设置进度回调函数"""
        self.progress_callback = callback
    
    def log(self, message: str):
        """输出日志"""
        if self.progress_callback:
            self.progress_callback(message)
        logger.info(message)
    
    def cancel(self):
        """取消处理"""
        self._cancelled = True
        if self._process:
            try:
                self._process.terminate()
            except:
                pass
    
    def process_folder(self, input_root: str, output_root: str) -> List[Dict[str, Any]]:
        """
        处理整个文件夹
        
        Args:
            input_root: 输入根目录
            output_root: 输出根目录
        
        Returns:
            处理结果列表
        """
        self._cancelled = False
        
        # 获取 ArcGIS Python 路径
        python_exe = get_arcgis_python_path()
        if not python_exe:
            self.log("错误：未配置 ArcGIS Python 路径，请在 ArcGIS 配置中设置")
            return []
        
        # 获取工作脚本路径
        script_dir = os.path.dirname(os.path.abspath(__file__))
        base_dir = os.path.dirname(script_dir)
        worker_script = os.path.join(base_dir, "scripts", "shp_format_worker.py")
        
        if not os.path.exists(worker_script):
            self.log(f"错误：找不到处理脚本：{worker_script}")
            return []
        
        temp_work_dir = None
        
        try:
            # 创建临时工作目录
            temp_work_dir = tempfile.mkdtemp(prefix="shp_format_")
            self.log(f"临时工作目录：{temp_work_dir}")
            
            # 复制脚本到临时目录
            temp_script_file = os.path.join(temp_work_dir, "shp_format_worker.py")
            shutil.copy2(worker_script, temp_script_file)
            
            # 创建临时规则文件
            temp_rules_file = os.path.join(temp_work_dir, "rules.json")
            with open(temp_rules_file, 'w', encoding='utf-8') as f:
                json.dump(self.config.rules, f, ensure_ascii=False)
            
            self.log(f"使用 ArcGIS Python: {python_exe}")
            self.log(f"输入目录：{input_root}")
            self.log(f"输出目录：{output_root}")
            
            # 构建命令
            cmd = [
                python_exe, "-u", temp_script_file,
                "--input", input_root,
                "--output", output_root,
                "--rules", temp_rules_file,
            ]
            
            self.log("启动处理进程...")
            
            # 设置环境变量（支持中文）
            env = os.environ.copy()
            env['PYTHONIOENCODING'] = 'utf-8'
            
            # 启动子进程
            self._process = subprocess.Popen(
                cmd,
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                text=True,
                encoding='utf-8',
                errors='replace',
                bufsize=1,
                env=env
            )
            
            # 实时读取输出
            results = []
            while True:
                if self._cancelled:
                    self.log("用户取消，正在终止进程...")
                    self._process.terminate()
                    break
                
                line = self._process.stdout.readline()
                if not line and self._process.poll() is not None:
                    break
                
                if line:
                    line = line.rstrip()
                    if line.startswith("RESULT:"):
                        try:
                            results = json.loads(line[7:])
                        except:
                            pass
                    else:
                        self.log(line)
            
            # 等待进程结束
            self._process.wait()
            self._process = None
            
            if not self._cancelled:
                self.log("\n处理完成!")
            
            return results
            
        except Exception as e:
            self.log(f"处理出错：{e}")
            return []
            
        finally:
            # 清理临时目录
            if temp_work_dir and os.path.exists(temp_work_dir):
                try:
                    shutil.rmtree(temp_work_dir)
                    self.log("已清理临时目录")
                except Exception as cleanup_err:
                    self.log(f"清理临时目录失败：{cleanup_err}")
