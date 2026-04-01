# MiniMax 技能配置说明

本目录用于存放 MiniMax 多媒体处理技能相关文件。

## 可用技能

如需使用 MiniMax 技能，可以创建以下功能模块：

### 1. 语音合成 (TTS)
- 文本转语音
- 语音克隆
- 多音色支持

### 2. 音乐生成
- 歌曲生成
- 纯音乐生成
- 风格定制

### 3. 视频生成
- 文本生成视频
- 图像生成视频
- 视频编辑

### 4. 图像生成
- 文本生成图像
- 图像风格转换
- 角色一致性生成

## 使用方法

1. 配置 MiniMax API Key
2. 创建对应的技能模块
3. 在项目中调用

## 示例代码结构

```python
# skills/minimax_tts.py
class MiniMaxTTS:
    def synthesize(self, text: str, voice_id: str) -> bytes:
        """合成语音"""
        pass

# skills/minimax_image.py
class MiniMaxImage:
    def generate(self, prompt: str) -> bytes:
        """生成图像"""
        pass
```

如需启用 MiniMax 技能，请告知具体需求。
