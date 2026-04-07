/**
 * ValueFlyIn - 数值飞入动画组件
 *
 * 数值从远处飞入目标位置
 */

import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { Text } from "@react-three/drei";

/**
 * ValueFlyIn 组件属性
 */
export interface ValueFlyInProps {
  /** 数值 */
  value: string | number;
  /** 起始位置 [x, y, z] */
  from: [number, number, number];
  /** 目标位置 [x, y, z] */
  to: [number, number, number];
  /** 开始帧 */
  startFrame: number;
  /** 持续帧数 */
  duration?: number;
  /** 字体大小 */
  fontSize?: number;
  /** 颜色 */
  color?: string;
  /** 起始颜色 */
  fromColor?: string;
  /** 目标颜色 */
  toColor?: string;
  /** 是否显示小数点 */
  decimals?: number;
  /** 字体 */
  fontFamily?: string;
}

export const ValueFlyIn: React.FC<ValueFlyInProps> = ({
  value,
  from,
  to,
  startFrame,
  duration = 30,
  fontSize = 0.15,
  color = "#83C167",
  fromColor,
  toColor,
  decimals,
  fontFamily = "/fonts/JetBrainsMono-Regular.ttf",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 飞行进度
  const flyProgress = spring({
    frame: Math.max(0, frame - startFrame),
    fps,
    config: { damping: 15, stiffness: 80 },
  });

  // 入场前不显示
  if (frame < startFrame) return null;

  // 计算当前帧在动画中的进度
  const animFrame = Math.min(frame - startFrame, duration);
  const animProgress = animFrame / duration;

  // 位置插值
  const position: [number, number, number] = [
    from[0] + (to[0] - from[0]) * flyProgress,
    from[1] + (to[1] - from[1]) * flyProgress,
    from[2] + (to[2] - from[2]) * flyProgress,
  ];

  // 缩放动画：飞行时放大，落地时缩小
  const scale = 1.5 - 0.5 * flyProgress;

  // 颜色过渡
  const currentColor = fromColor && toColor
    ? interpolateColor(fromColor, toColor, flyProgress)
    : color;

  // 格式化数值
  const displayValue = typeof value === "number" && decimals !== undefined
    ? value.toFixed(decimals)
    : String(value);

  return (
    <Text
      position={position}
      fontSize={fontSize * scale}
      color={currentColor}
      anchorX="center"
      anchorY="middle"
      font={fontFamily}
    >
      {displayValue}
    </Text>
  );
};

/**
 * 颜色插值
 */
function interpolateColor(color1: string, color2: string, t: number): string {
  // 简单的颜色插值实现
  const c1 = hexToRgb(color1);
  const c2 = hexToRgb(color2);
  if (!c1 || !c2) return color1;

  const r = Math.round(c1.r + (c2.r - c1.r) * t);
  const g = Math.round(c1.g + (c2.g - c1.g) * t);
  const b = Math.round(c1.b + (c2.b - c1.b) * t);

  return `rgb(${r}, ${g}, ${b})`;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null;
}

export default ValueFlyIn;
