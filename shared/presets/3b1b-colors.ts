/**
 * 3Blue1Brown 风格配色方案
 *
 * 用于科普视频的视觉标准
 * 参考：https://www.3blue1brown.com/
 */

export const COLORS_3B1B = {
  // 背景
  background: "#000000",     // 纯黑背景

  // 语义色
  positive: "#58C4DD",       // 蓝色 - 正权重/正向/已计算
  negative: "#FF6B6B",       // 红色 - 负权重/负向/未计算
  highlight: "#FFFF00",      // 黄色 - 当前焦点/高亮
  result: "#83C167",         // 绿色 - 结果/正确/输出

  // 中性色
  text: "#FFFFFF",          // 白色 - 主要文字
  neutral: "#888888",       // 灰色 - 未激活/中性
  accent: "#FF8C00",        // 橙色 - 强调

  // 图表色
  chart1: "#3498DB",        // 蓝色
  chart2: "#E74C3C",        // 红色
  chart3: "#2ECC71",        // 绿色
  chart4: "#9B59B6",        // 紫色

  // 网格色
  grid: "rgba(255, 255, 255, 0.1)",  // 网格线
  axis: "rgba(255, 255, 255, 0.3)",   // 坐标轴
} as const;

// 语义别名，便于记忆
export const SEMANTIC_COLORS = {
  positive: COLORS_3B1B.positive,
  negative: COLORS_3B1B.negative,
  highlight: COLORS_3B1B.highlight,
  result: COLORS_3B1B.result,
} as const;

// 颜色用于数值映射
export const VALUE_COLORS = {
  positive: COLORS_3B1B.positive,    // 正值用蓝色
  negative: COLORS_3B1B.negative,    // 负值用红色
  zero: COLORS_3B1B.neutral,         // 零值用灰色
} as const;

/**
 * 根据数值返回对应颜色
 */
export function getValueColor(value: number): string {
  if (value > 0) return VALUE_COLORS.positive;
  if (value < 0) return VALUE_COLORS.negative;
  return VALUE_COLORS.zero;
}

/**
 * 3Blue1Brown 风格样式
 */
export const STYLES_3B1B = {
  // 字体
  fontFamily: {
    mono: "JetBrains Mono, Consolas, Monaco, monospace",
    sans: "Inter, -apple-system, BlinkMacSystemFont, sans-serif",
  },

  // 字号
  fontSize: {
    title: 80,
    subtitle: 36,
    body: 24,
    caption: 16,
    code: 20,
  },

  // 动画
  animation: {
    damping: 15,
    stiffness: 100,
    mass: 1,
  },
} as const;

/**
 * 常用动画配置
 */
export const SPRING_PRESETS = {
  // 快速弹跳
  bounce: { damping: 10, stiffness: 200, mass: 1 },

  // 平滑过渡
  smooth: { damping: 20, stiffness: 100, mass: 1 },

  // 缓慢稳定
  gentle: { damping: 30, stiffness: 50, mass: 1 },

  // 僵硬精确
  stiff: { damping: 40, stiffness: 300, mass: 1 },
} as const;
