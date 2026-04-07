# CodeMotion Skill 实现提示词

## 任务目标

实现 **CodeMotion** - 一个 AI 驱动的科普视频与演示创作工作流。

## 必读文档

| 文档 | 路径 |
|------|------|
| 完整 PRD | `../ai-science-video-prd/PRD.md` |
| TTS API | `../ai-science-video-prd/API_TTS.md` |
| 组件参考 | `../ai-science-video-prd/COMPONENT_REFERENCE.md` |
| 效果展示 | `../ai-science-video-prd/SHOWCASE.md` |

## 参考项目

| Skill | 路径 |
|-------|------|
| remotion-video-skill | `../remotion-video-skill/` |
| frontend-slides | `../frontend-slides/` |

## 实现清单

### 1. tts-universal（TTS 统一适配层）

**需要实现 6 个 Python 适配器**：
- `adapters/minimax.py` - MiniMax TTS
- `adapters/elevenlabs.py` - ElevenLabs
- `adapters/volcengine.py` - 火山引擎
- `adapters/edge.py` - Edge TTS（免费）
- `adapters/aliyun.py` - 阿里 Qwen3
- `adapters/tencent.py` - 腾讯混元

**统一接口**：
```python
class TTSResult:
    audio_path: str           # 音频文件路径
    duration_ms: int         # 时长（毫秒）
    timestamps: List[Timestamp]  # 时间戳
    provider: str            # 服务商ID
```

### 2. script-to-scene

将长文本脚本拆分为结构化场景配置。

**输出格式**：
```typescript
interface SceneConfig {
    id: string;
    title: string;
    durationInFrames: number;
    audioFile?: string;
    keyConcepts?: string[];
    visualType?: "3d" | "2d" | "chart";
}
```

### 3. remotion-pro

根据场景配置生成 Remotion React 组件。

**要求**：
- 符合 3Blue1Brown 风格
- 集成 TTSPlayer 组件
- 支持动画组件库

### 4. science-animation（核心 Skill）

整合 script-to-scene + tts-universal + remotion-pro

**用户交互流程**：
1. 用户输入主题
2. AI 拆分场景
3. 用户选择 TTS 服务商
4. 生成 TTS 音频
5. 生成 Remotion 代码
6. 预览 / 渲染

### 5. shared/components

**必须实现**：
- `TTSPlayer.tsx` - 逐字字幕播放器
- `animations/StepByStep.tsx` - 逐步展示
- `animations/ValueFlyIn.tsx` - 数值飞入
- `animations/SlidingWindow.tsx` - 滑动窗口
- `ui/Title.tsx` - 标题
- `ui/FocusBox.tsx` - 高亮框
- `presets/3b1b-colors.ts` - 3Blue1Brown 配色

### 6. 其他 Skill

| Skill | 路径 | 说明 |
|-------|------|------|
| viewport-master | `skills/core/viewport-master/` | 多比例适配 |
| presentation | `skills/content/presentation/` | HTML 演示（可基于 frontend-slides） |
| multi-platform | `skills/output/multi-platform/` | 多平台分发 |

## 3Blue1Brown 风格配色

```typescript
const COLORS_3B1B = {
    background: "#000000",   // 纯黑
    positive: "#58C4DD",     // 蓝-正值
    negative: "#FF6B6B",    // 红-负值
    highlight: "#FFFF00",    // 黄-高亮
    result: "#83C167",       // 绿-结果
    text: "#FFFFFF",         // 白-文字
};
```

## 触发命令

实现完成后，用户可以通过以下方式使用：

```
/codemotion

"我想做一个关于卷积神经网络的科普视频，5分钟左右"
```

## 交付标准

1. 所有 SKILL.md 符合 Claude Code 格式
2. Python 适配器可独立测试
3. TypeScript 组件有完整类型定义
4. 可通过 `/codemotion` 激活主 Skill

---

## 快速开始

1. 阅读 `../ai-science-video-prd/PRD.md` 全文
2. 研究 `../remotion-video-skill/SKILL.md` 结构
3. 研究 `../frontend-slides/SKILL.md` 结构
4. 按顺序实现各个模块
