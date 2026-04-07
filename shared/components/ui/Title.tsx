/**
 * Title - 标题组件
 *
 * 用于显示主标题和副标题
 */

import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { COLORS_3B1B } from "../../presets/3b1b-colors";

/**
 * Title 组件属性
 */
export interface TitleProps {
  /** 标题文本 */
  text: string;
  /** 字体大小 */
  fontSize?: number;
  /** 颜色 */
  color?: string;
  /** 字体 */
  fontFamily?: string;
  /** 对齐方式 */
  align?: "left" | "center" | "right";
  /** 位置 */
  position?: "top" | "center" | "bottom";
  /** 垂直偏移（百分比） */
  verticalOffset?: number;
  /** 水平边距 */
  horizontalPadding?: number;
  /** 自定义样式 */
  style?: React.CSSProperties;
  /** 入场起始帧 */
  startFrame?: number;
  /** 是否显示副标题 */
  subtitle?: string;
  /** 副标题字体大小 */
  subtitleFontSize?: number;
  /** 副标题颜色 */
  subtitleColor?: string;
}

/**
 * 主标题组件
 */
export const Title: React.FC<TitleProps> = ({
  text,
  fontSize = 80,
  color = COLORS_3B1B.text,
  fontFamily = "JetBrains Mono, Consolas, monospace",
  align = "center",
  position = "center",
  verticalOffset = 0,
  horizontalPadding = 40,
  style,
  startFrame = 0,
  subtitle,
  subtitleFontSize = 36,
  subtitleColor = COLORS_3B1B.neutral,
}) => {
  const frame = useCurrentFrame();

  // 入场动画
  const entryProgress = spring({
    frame: Math.max(0, frame - startFrame),
    fps: 30,
    config: { damping: 15, stiffness: 100 },
  });

  // 缩放动画
  const scale = interpolate(entryProgress, [0, 1], [0.8, 1]);
  const opacity = interpolate(entryProgress, [0, 0.3, 1], [0, 0, 1]);

  // 位置计算
  const getPosition = (): React.CSSProperties => {
    const base: React.CSSProperties = {
      position: "absolute",
      left: horizontalPadding,
      right: horizontalPadding,
      textAlign: align,
      opacity,
      transform: `scale(${scale})`,
      ...style,
    };

    switch (position) {
      case "top":
        base.top = `${verticalOffset || 15}%`;
        break;
      case "bottom":
        base.bottom = `${verticalOffset || 15}%`;
        break;
      case "center":
      default:
        base.top = "50%";
        base.transform = `translateY(-50%) scale(${scale})`;
        break;
    }

    return base;
  };

  return (
    <>
      <div style={getPosition()}>
        <h1
          style={{
            fontSize,
            color,
            fontFamily,
            fontWeight: "bold",
            margin: 0,
            lineHeight: 1.2,
            letterSpacing: "-0.02em",
          }}
        >
          {text}
        </h1>

        {subtitle && (
          <p
            style={{
              fontSize: subtitleFontSize,
              color: subtitleColor,
              fontFamily,
              margin: "16px 0 0 0",
              opacity: interpolate(entryProgress, [0.3, 0.8], [0, 1]),
            }}
          >
            {subtitle}
          </p>
        )}
      </div>
    </>
  );
};

/**
 * 副标题组件
 */
export const Subtitle: React.FC<{
  text: string;
  fontSize?: number;
  color?: string;
  fontFamily?: string;
  delay?: number;
}> = ({
  text,
  fontSize = 36,
  color = COLORS_3B1B.neutral,
  fontFamily = "JetBrains Mono, Consolas, monospace",
  delay = 10,
}) => {
  const frame = useCurrentFrame();

  const opacity = interpolate(
    frame,
    [delay, delay + 15],
    [0, 1],
    { extrapolateRight: "clamp" }
  );

  return (
    <p
      style={{
        fontSize,
        color,
        fontFamily,
        margin: 0,
        opacity,
      }}
    >
      {text}
    </p>
  );
};

/**
 * 章节标题（用于场景内的小标题）
 */
export const SectionTitle: React.FC<{
  text: string;
  fontSize?: number;
  color?: string;
  fontFamily?: string;
  startFrame?: number;
}> = ({
  text,
  fontSize = 48,
  color = COLORS_3B1B.text,
  fontFamily = "JetBrains Mono, Consolas, monospace",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();

  const entryProgress = spring({
    frame: Math.max(0, frame - startFrame),
    fps: 30,
    config: { damping: 15, stiffness: 100 },
  });

  return (
    <h2
      style={{
        fontSize,
        color,
        fontFamily,
        fontWeight: "bold",
        margin: 0,
        opacity: entryProgress,
        transform: `translateY(${(1 - entryProgress) * 20}px)`,
      }}
    >
      {text}
    </h2>
  );
};

export default Title;
