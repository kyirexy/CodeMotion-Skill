# CodeMotion

> AI驱动的科普视频与演示创作工作流

## 产品概述

CodeMotion 是一个基于 Claude Code Skills 的 AI 内容创作系统，通过代码驱动的方式实现精准控制的视频和演示文稿生成。

## 核心能力

| 能力 | 说明 |
|------|------|
| **Remotion 视频生成** | React 代码驱动的 MP4 视频 |
| **TTS 音画同步** | 6+ 主流 TTS 服务商支持 |
| **多平台适配** | 抖音/B站/YouTube 多比例 |
| **HTML 演示** | 零依赖单文件演示文稿 |

## 快速开始

### 安装 Skills

```bash
# 克隆本仓库到 Claude Code skills 目录
git clone https://github.com/your-repo/codemotion ~/.claude/skills/codemotion
```

### 使用方式

```
# 触发主 Skill
/codemotion

# 或描述你的需求
"我想做一个关于卷积神经网络的科普视频"
```

## Skill 系统架构

```
codemotion/
├── skills/
│   ├── SKILL.md                    # 主入口
│   ├── core/                      # 核心引擎
│   │   ├── tts-universal/         # 统一 TTS 适配层
│   │   ├── script-to-scene/       # 脚本 → 场景拆解
│   │   ├── remotion-pro/          # Remotion 代码生成
│   │   └── viewport-master/       # 多比例适配
│   ├── content/                   # 内容类型
│   │   ├── science-animation/     # 科普动画
│   │   └── presentation/          # 演示文稿
│   └── output/                    # 输出分发
│       ├── multi-platform/         # 多平台发布
│       └── web-deploy/            # 网页部署
└── shared/                        # 共享资源
    ├── components/                # 可复用组件
    ├── presets/                   # 风格预设
    └── scripts/                  # 工具脚本
```

## TTS 服务商

| 服务商 | 特色 | 免费额度 |
|--------|------|----------|
| Edge TTS | 完全免费，零配置 | 无限 |
| MiniMax | 音色克隆，高速 | 按量付费 |
| 火山引擎 | 公式朗读支持 | 有免费 |
| ElevenLabs | 英文多语言 | $0.10/千字 |
| 阿里 Qwen3 | 高额度 | 50万字/月 |
| 腾讯混元 | 企业级 | 按量付费 |

## 输出形式

| 格式 | 说明 |
|------|------|
| Remotion 项目 | `src/**/*.tsx` - 完全可编辑 |
| HTML 演示 | `.html` 单文件 - 浏览器直接打开 |
| 视频文件 | `.mp4` - 多平台发布 |
| PDF 文档 | `.pdf` - 静态存档 |

## 参考项目

- [remotion-video-skill](../remotion-video-skill/) - Remotion 视频生成参考
- [frontend-slides](../frontend-slides/) - HTML 演示生成参考

## 文档

| 文档 | 说明 |
|------|------|
| [PRD.md](../ai-science-video-prd/PRD.md) | 完整产品需求文档 |
| [API_TTS.md](../ai-science-video-prd/API_TTS.md) | TTS 服务商接口文档 |
| [COMPONENT_REFERENCE.md](../ai-science-video-prd/COMPONENT_REFERENCE.md) | 组件参考 |
| [SHOWCASE.md](../ai-science-video-prd/SHOWCASE.md) | 效果展示说明 |

## 版本历史

| 版本 | 日期 | 说明 |
|------|------|------|
| v1.0 | 2026-04-07 | 初始 PRD 设计 |

## License

MIT
