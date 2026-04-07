/**
 * 多平台视口适配规则
 *
 * 支持的平台比例：
 * - 抖音/小红书: 9:16 (1080x1920)
 * - B站/YouTube: 16:9 (1920x1080)
 * - Instagram: 1:1 (1080x1080)
 * - 小红书: 4:5 (1080x1350)
 */

export type AspectRatio = "9:16" | "16:9" | "1:1" | "4:5";
export type Platform = "douyin" | "bilibili" | "youtube" | "instagram" | "xiaohongshu";

/**
 * 视口配置
 */
export interface ViewportConfig {
  aspectRatio: AspectRatio;
  width: number;
  height: number;
  platform: Platform;
  name: string;
}

/**
 * 平台配置表
 */
export const VIEWPORT_CONFIGS: Record<Platform, ViewportConfig> = {
  douyin: {
    aspectRatio: "9:16",
    width: 1080,
    height: 1920,
    platform: "douyin",
    name: "抖音",
  },
  bilibili: {
    aspectRatio: "16:9",
    width: 1920,
    height: 1080,
    platform: "bilibili",
    name: "B站",
  },
  youtube: {
    aspectRatio: "16:9",
    width: 1920,
    height: 1080,
    platform: "youtube",
    name: "YouTube",
  },
  instagram: {
    aspectRatio: "1:1",
    width: 1080,
    height: 1080,
    platform: "instagram",
    name: "Instagram",
  },
  xiaohongshu: {
    aspectRatio: "4:5",
    width: 1080,
    height: 1350,
    platform: "xiaohongshu",
    name: "小红书",
  },
};

/**
 * 比例配置
 */
export const ASPECT_RATIO_RULES: Record<AspectRatio, {
  scale: number;      // 相对于 16:9 的缩放因子
  offsetY: string;    // 垂直偏移
  description: string;
}> = {
  "9:16": {
    scale: 0.5625,    // 1080/1920
    offsetY: "25%",
    description: "竖屏 - 抖音/小红书",
  },
  "16:9": {
    scale: 1,
    offsetY: "0",
    description: "横屏 - B站/YouTube",
  },
  "1:1": {
    scale: 0.5625,    // 1080/1920
    offsetY: "25%",
    description: "方形 - Instagram",
  },
  "4:5": {
    scale: 0.703125,  // 1080/1536
    offsetY: "15%",
    description: "竖版图文 - 小红书",
  },
};

/**
 * 获取平台的视口配置
 */
export function getViewportConfig(platform: Platform): ViewportConfig {
  return VIEWPORT_CONFIGS[platform];
}

/**
 * 获取所有可用平台
 */
export function getAllPlatforms(): Platform[] {
  return Object.keys(VIEWPORT_CONFIGS) as Platform[];
}

/**
 * 计算缩放因子（相对于 1920x1080）
 */
export function getScaleFactor(platform: Platform): number {
  const config = VIEWPORT_CONFIGS[platform];
  return config.width / 1920;
}

/**
 * 计算布局偏移
 */
export function getLayoutOffset(platform: Platform): { x: number; y: number } {
  const config = VIEWPORT_CONFIGS[platform];

  if (config.aspectRatio === "9:16") {
    // 竖屏：内容居中，顶部偏移
    const scale = config.height / 1080;
    return { x: 0, y: (1920 - 1080 * scale) / 2 };
  }

  if (config.aspectRatio === "4:5") {
    // 4:5 竖版
    const scale = config.height / 1080;
    return { x: 0, y: (1920 - 1080 * scale) / 2 };
  }

  return { x: 0, y: 0 };
}

/**
 * 响应式布局适配 Hook 参数
 */
export interface ViewportAdapterProps {
  platform: Platform;
  children: React.ReactNode;
  style?: React.CSSProperties;
}

/**
 * 视口适配配置
 */
export const VIEWPORT_ADAPTER_CONFIG = {
  // 内容区域的最大宽度（基于 1920x1080 设计）
  contentMaxWidth: 1920,
  contentMaxHeight: 1080,

  // 边距
  padding: {
    desktop: 60,
    mobile: 30,
  },

  // 字幕区域高度
  subtitleHeight: 120,

  // 进度条高度
  progressBarHeight: 4,
} as const;
