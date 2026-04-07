# CodeMotion Skill 实现任务

> 本任务用于指导 CodeAgent 实现 CodeMotion 的完整 Skill 系统。

---

## 一、项目背景

### 1.1 产品定位

**CodeMotion** 是一个基于 Claude Code Skills 的 AI 内容创作系统，通过代码驱动的方式实现精准控制的视频和演示文稿生成。整合 Remotion 框架、TTS 音画同步、多平台适配。

### 1.2 参考文档（必读）

在开始实现前，必须阅读以下文档：

| 文档 | 路径 | 用途 |
|------|------|------|
| **PRD** | `../ai-science-video-prd/PRD.md` | 完整产品需求 |
| **TTS API** | `../ai-science-video-prd/API_TTS.md` | TTS 接口定义 |
| **组件参考** | `../ai-science-video-prd/COMPONENT_REFERENCE.md` | 可复用组件 |
| **效果展示** | `../ai-science-video-prd/SHOWCASE.md` | 交付标准 |

### 1.3 参考 Skill

必须研究以下已有 Skill 的结构和最佳实践：

| Skill | 路径 | 参考点 |
|-------|------|--------|
| **remotion-video-skill** | `../remotion-video-skill/` | Remotion 视频生成模式 |
| **frontend-slides** | `../frontend-slides/` | HTML 演示生成模式 |

---

## 二、目标目录结构

```
codemotion/
├── skills/
│   ├── SKILL.md                    # ⭐ 主入口（已存在）
│   │
│   ├── core/                      # 核心引擎
│   │   ├── tts-universal/        # ⭐ 待实现
│   │   │   ├── SKILL.md
│   │   │   └── adapters/
│   │   │       ├── __init__.py
│   │   │       ├── base.py
│   │   │       ├── minimax.py
│   │   │       ├── elevenlabs.py
│   │   │       ├── volcengine.py
│   │   │       ├── aliyun.py
│   │   │       ├── tencent.py
│   │   │       └── edge.py
│   │   │
│   │   ├── script-to-scene/      # ⭐ 待实现
│   │   │   └── SKILL.md
│   │   │
│   │   ├── remotion-pro/         # ⭐ 待实现
│   │   │   └── SKILL.md
│   │   │
│   │   └── viewport-master/       # ⭐ 待实现
│   │       └── SKILL.md
│   │
│   ├── content/                   # 内容类型
│   │   ├── science-animation/    # ⭐ 待实现
│   │   │   └── SKILL.md
│   │   │
│   │   └── presentation/         # 可基于 frontend-slides 扩展
│   │       └── SKILL.md
│   │
│   └── output/                    # 输出分发
│       ├── multi-platform/        # ⭐ 待实现
│       │   └── SKILL.md
│       │
│       └── web-deploy/            # 可复用 frontend-slides
│           └── SKILL.md
│
└── shared/                        # 共享资源
    ├── components/                # ⭐ 待实现
    │   ├── TTSPlayer.tsx
    │   ├── animations/
    │   │   ├── StepByStep.tsx
    │   │   ├── ValueFlyIn.tsx
    │   │   ├── SlidingWindow.tsx
    │   │   ├── CameraMotion.tsx
    │   │   └── StaggeredReveal.tsx
    │   ├── ui/
    │   │   ├── Title.tsx
    │   │   ├── FocusBox.tsx
    │   │   ├── ProgressBar.tsx
    │   │   └── ProgressDots.tsx
    │   └── 3d/
    │       ├── NeuralNetwork3D.tsx
    │       └── PixelGrid.tsx
    │
    ├── presets/                  # ⭐ 待实现
    │   ├── 3b1b-colors.ts
    │   └── viewport-rules.ts
    │
    └── scripts/                  # 可复用
        └── tts-universal/        # Python TTS 管理器
```

---

## 三、任务分解

### Task 1: tts-universal（TTS 统一适配层）

**目标**: 实现 6+ TTS 服务商的统一接口

**交付物**:
1. `skills/core/tts-universal/SKILL.md` - Skill 说明文档
2. `skills/core/tts-universal/adapters/base.py` - 统一接口基类
3. `skills/core/tts-universal/adapters/minimax.py` - MiniMax 适配器
4. `skills/core/tts-universal/adapters/elevenlabs.py` - ElevenLabs 适配器
5. `skills/core/tts-universal/adapters/volcengine.py` - 火山引擎适配器
6. `skills/core/tts-universal/adapters/edge.py` - Edge TTS 适配器
7. `skills/core/tts-universal/adapters/aliyun.py` - 阿里 Qwen3 适配器
8. `skills/core/tts-universal/adapters/tencent.py` - 腾讯混元适配器

**参考**: `../ai-science-video-prd/API_TTS.md`

**实现要点**:
- 统一 `TTSResult` 数据结构（audio_path, duration_ms, timestamps）
- 各适配器实现 `synthesize()` 方法
- Edge TTS 无需 API Key，其他需要
- 确保时间戳格式统一为毫秒

---

### Task 2: script-to-scene（场景拆解引擎）

**目标**: 将自然语言脚本转化为结构化场景配置

**交付物**:
1. `skills/core/script-to-scene/SKILL.md` - Skill 说明文档

**功能要求**:
- 接收用户的长文本脚本
- 自动拆分为多个场景
- 输出标准的 `audioConfig.ts` 格式
- 每个场景包含：id, title, durationInFrames, keyConcepts, visualType

**参考**: PRD.md 第 3.2.1 节

---

### Task 3: remotion-pro（Remotion 代码生成）

**目标**: 根据场景配置生成 Remotion React 组件

**交付物**:
1. `skills/core/remotion-pro/SKILL.md` - Skill 说明文档

**功能要求**:
- 生成符合 3Blue1Brown 风格的代码
- 生成 `TTSPlayer` 组件集成
- 生成场景组件模板
- 支持动画组件库调用

**参考**: PRD.md 第 3.2.3 节，COMPONENT_REFERENCE.md

---

### Task 4: viewport-master（多比例适配）

**目标**: 同一内容自动适配不同平台比例

**交付物**:
1. `skills/core/viewport-master/SKILL.md` - Skill 说明文档

**比例配置**:
| 比例 | 平台 | 分辨率 |
|------|------|--------|
| 9:16 | 抖音/小红书 | 1080×1920 |
| 16:9 | B站/YouTube | 1920×1080 |
| 1:1 | Instagram | 1080×1080 |
| 4:5 | 小红书 | 1080×1350 |

**参考**: PRD.md 第 3.2.4 节

---

### Task 5: science-animation（科普动画 Skill）

**目标**: 完整的科普动画视频生成 Skill

**交付物**:
1. `skills/content/science-animation/SKILL.md` - 完整 Skill

**功能要求**:
- 整合 script-to-scene + tts-universal + remotion-pro
- 提供用户交互流程（TTS 选择、风格选择）
- 集成 3Blue1Brown 风格规范
- 支持预览和渲染

**参考**: PRD.md 第 4.2 节

---

### Task 6: shared/components（共享组件库）

**目标**: 实现可复用的 Remotion 组件

**交付物**:
1. `shared/components/TTSPlayer.tsx` - 逐字字幕播放器
2. `shared/components/animations/StepByStep.tsx` - 逐步展示
3. `shared/components/animations/ValueFlyIn.tsx` - 数值飞入
4. `shared/components/animations/SlidingWindow.tsx` - 滑动窗口
5. `shared/components/ui/Title.tsx` - 标题组件
6. `shared/components/ui/FocusBox.tsx` - 高亮框
7. `shared/presets/3b1b-colors.ts` - 3Blue1Brown 配色

**参考**: COMPONENT_REFERENCE.md 第 2-5 节

---

### Task 7: presentation（演示文稿 Skill）

**目标**: HTML 演示文稿生成（可基于 frontend-slides 扩展）

**交付物**:
1. `skills/content/presentation/SKILL.md` - Skill 说明

**功能要求**:
- 复用 frontend-slides 的核心逻辑
- 整合 TTS 支持（可选音频解说）
- 支持导出为 Remotion 视频

**参考**: `../frontend-slides/` 目录

---

### Task 8: multi-platform（多平台分发）

**目标**: 一键发布到多平台

**交付物**:
1. `skills/output/multi-platform/SKILL.md` - Skill 说明

**功能要求**:
- B站上传接口
- 抖音上传接口
- YouTube 上传接口
- 自动化脚本

---

## 四、Skill 编写规范

### 4.1 SKILL.md 格式

每个 Skill 必须包含：

```yaml
---
name: skill-name
description: >
  技能描述，说明何时使用此技能。
  包含触发词和适用场景。
disable-model-invocation: false  # 或 true
user-invocable: true
---

# Skill 名称

## 功能说明

## 使用方法

## 实现细节

## 参考资源
```

### 4.2 渐进式披露

- SKILL.md 保持在 500 行以下
- 详细参考放到 `references/` 目录
- 从 SKILL.md 引用支持文件

### 4.3 复用原则

- 优先复用 `shared/` 中的组件和预设
- 优先复用 `frontend-slides/` 中的部署脚本
- 优先复用 `remotion-video-skill/` 中的 TTS 脚本

---

## 五、实现顺序建议

### Phase 1: 基础设施
1. tts-universal（Python 适配器）
2. shared/presets/3b1b-colors.ts
3. shared/components/TTSPlayer.tsx

### Phase 2: 核心引擎
4. script-to-scene
5. remotion-pro
6. viewport-master

### Phase 3: 内容 Skill
7. science-animation
8. presentation（基于 frontend-slides）

### Phase 4: 输出分发
9. multi-platform
10. web-deploy

---

## 六、交付检查

### 每个 Skill 必须包含：

- [ ] `SKILL.md` 文件（符合格式规范）
- [ ] 清晰的 description
- [ ] 完整的触发词
- [ ] 使用示例
- [ ] 错误处理说明

### 每个共享组件必须包含：

- [ ] TypeScript 类型定义
- [ ] 使用示例
- [ ] Props 接口文档

### 最终检查：

- [ ] 所有 SKILL.md 可被 Claude Code 加载
- [ ] 组件可被 Remotion 项目引用
- [ ] Python 适配器可独立测试

---

## 七、触发此任务

在 Claude Code 中输入：

```
请实现 CodeMotion Skill 系统，参考 ../ai-science-video-prd/ 目录下的 PRD 文档。

首先阅读所有 PRD 文档，然后按照 Task 1-8 的顺序实现。

参考已有 Skill：../remotion-video-skill/ 和 ../frontend-slides/
```

---

## 八、预期产出

完成所有 Task 后，项目应包含：

```
codemotion/
├── skills/
│   ├── SKILL.md                 ✓
│   ├── core/
│   │   ├── tts-universal/      ✓
│   │   ├── script-to-scene/    ✓
│   │   ├── remotion-pro/       ✓
│   │   └── viewport-master/     ✓
│   ├── content/
│   │   ├── science-animation/   ✓
│   │   └── presentation/       ✓
│   └── output/
│       ├── multi-platform/      ✓
│       └── web-deploy/         ✓
└── shared/
    ├── components/              ✓
    └── presets/                 ✓
```

然后可以执行：
```
/codemotion

"我想做一个关于卷积神经网络的科普视频，5分钟左右"
```

系统应能：
1. 拆分场景
2. 生成 TTS 音频
3. 生成 Remotion 代码
4. 预览视频
5. 渲染导出
