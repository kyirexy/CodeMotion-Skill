/**
 * ProgressDots - 场景进度点组件
 *
 * 用于显示多场景视频的进度指示器
 */

import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { COLORS_3B1B } from "../../presets/3b1b-colors";

/**
 * ProgressDots 组件属性
 */
export interface ProgressDotsProps {
  /** 总场景数 */
  total: number;
  /** 当前场景索引 (0-based) */
  current: number;
  /** 圆点大小 */
  dotSize?: number;
  /** 圆点间距 */
  gap?: number;
  /** 激活颜色 */
  activeColor?: string;
  /** 未激活颜色 */
  inactiveColor?: string;
  /** 位置 */
  position?: "top" | "bottom";
  /** 边距 */
  margin?: number;
  /** 是否显示标签 */
  showLabel?: boolean;
  /** 自定义样式 */
  style?: React.CSSProperties;
}

/**
 * 进度点组件
 */
export const ProgressDots: React.FC<ProgressDotsProps> = ({
  total,
  current,
  dotSize = 8,
  gap = 12,
  activeColor = COLORS_3B1B.highlight,
  inactiveColor = "rgba(255, 255, 255, 0.3)",
  position = "bottom",
  margin = 30,
  showLabel = false,
  style,
}) => {
  const frame = useCurrentFrame();

  // 计算总宽度
  const totalWidth = total * dotSize + (total - 1) * gap;

  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        [position]: margin,
        transform: "translateX(-50%)",
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        gap: gap / 2,
        ...style,
      }}
    >
      {Array.from({ length: total }).map((_, index) => {
        const isActive = index === current;
        const isPast = index < current;

        // 激活动画
        const activateProgress = spring({
          frame: isPast ? 0 : isActive ? Math.min(frame, 10) : 0,
          fps: 30,
          config: { damping: 15, stiffness: 100 },
        });

        // 当前点脉冲
        const pulse = isActive ? 1 + Math.sin(frame * 0.1) * 0.1 : 1;

        return (
          <React.Fragment key={index}>
            {/* 圆点 */}
            <div
              style={{
                width: dotSize,
                height: dotSize,
                borderRadius: "50%",
                backgroundColor: isPast || isActive ? activeColor : inactiveColor,
                transform: isActive ? `scale(${pulse})` : "scale(1)",
                transition: "background-color 0.3s ease, transform 0.1s ease",
              }}
            />

            {/* 分隔线 */}
            {index < total - 1 && (
              <div
                style={{
                  width: gap / 2,
                  height: 2,
                  backgroundColor: isPast ? activeColor : inactiveColor,
                  transition: "background-color 0.3s ease",
                }}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

/**
 * 简化版进度点（无动画）
 */
export const SimpleProgressDots: React.FC<{
  total: number;
  current: number;
  dotSize?: number;
  activeColor?: string;
  inactiveColor?: string;
}> = ({
  total,
  current,
  dotSize = 8,
  activeColor = COLORS_3B1B.highlight,
  inactiveColor = "rgba(255, 255, 255, 0.3)",
}) => {
  return (
    <div style={{ display: "flex", gap: dotSize }}>
      {Array.from({ length: total }).map((_, index) => (
        <div
          key={index}
          style={{
            width: dotSize,
            height: dotSize,
            borderRadius: "50%",
            backgroundColor: index <= current ? activeColor : inactiveColor,
          }}
        />
      ))}
    </div>
  );
};

/**
 * 带标签的进度点
 */
export const LabeledProgressDots: React.FC<{
  /** 场景标签列表 */
  labels: string[];
  /** 当前场景索引 */
  current: number;
  /** 圆点大小 */
  dotSize?: number;
  /** 激活颜色 */
  activeColor?: string;
  /** 未激活颜色 */
  inactiveColor?: string;
  /** 位置 */
  position?: "top" | "bottom";
  /** 边距 */
  margin?: number;
}> = ({
  labels,
  current,
  dotSize = 8,
  activeColor = COLORS_3B1B.highlight,
  inactiveColor = "rgba(255, 255, 255, 0.3)",
  position = "bottom",
  margin = 30,
}) => {
  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        [position]: margin,
        transform: "translateX(-50%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 8,
      }}
    >
      {/* 标签 */}
      <div
        style={{
          fontSize: 12,
          color: COLORS_3B1B.text,
          fontFamily: "JetBrains Mono, monospace",
          textAlign: "center",
        }}
      >
        {labels[current] || ""}
      </div>

      {/* 圆点 */}
      <div style={{ display: "flex", gap: dotSize }}>
        {labels.map((_, index) => (
          <div
            key={index}
            style={{
              width: dotSize,
              height: dotSize,
              borderRadius: "50%",
              backgroundColor: index <= current ? activeColor : inactiveColor,
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default ProgressDots;
