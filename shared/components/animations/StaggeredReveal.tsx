/**
 * StaggeredReveal - 批量元素依次出现动画
 *
 * 用于批量显示元素时的依次入场动画
 */

import React from "react";
import { useCurrentFrame, useVideoConfig, spring } from "remotion";
import { interpolate } from "remotion";

/**
 * StaggeredReveal 组件属性
 */
export interface StaggeredRevealProps {
  /** 子元素列表 */
  children: React.ReactNode[];
  /** 每项延迟（帧数） */
  delayPerItem?: number;
  /** 开始帧 */
  startFrame?: number;
  /** 出现方向 */
  direction?: "up" | "down" | "left" | "right" | "scale";
  /** 动画类型 */
  staggerType?: "scale" | "opacity" | "translate" | "all";
  /** 弹簧配置 */
  config?: {
    damping?: number;
    stiffness?: number;
    mass?: number;
  };
  /** 是否反向（从有到无） */
  reverse?: boolean;
  /** 容器样式 */
  containerStyle?: React.CSSProperties;
  /** 子元素样式 */
  itemStyle?: React.CSSProperties;
}

/**
 * 批量元素依次出现动画
 */
export const StaggeredReveal: React.FC<StaggeredRevealProps> = ({
  children,
  delayPerItem = 8,
  startFrame = 0,
  direction = "up",
  staggerType = "scale",
  config = { damping: 12, stiffness: 100, mass: 1 },
  reverse = false,
  containerStyle,
  itemStyle,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 过滤有效的子元素
  const validChildren = React.Children.toArray(children).filter(
    (child) => child !== null && child !== undefined
  );

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "8px",
        ...containerStyle,
      }}
    >
      {validChildren.map((child, index) => {
        // 计算当前元素的出现帧
        const itemStartFrame = startFrame + index * delayPerItem;

        // 计算动画进度
        const itemProgress = spring({
          frame: Math.max(0, frame - itemStartFrame),
          fps,
          config,
        });

        // 如果是反向模式，进度递减
        const progress = reverse ? 1 - itemProgress : itemProgress;

        // 根据类型计算样式
        const getStyle = (): React.CSSProperties => {
          const baseStyle: React.CSSProperties = {
            ...itemStyle,
          };

          switch (staggerType) {
            case "scale":
              baseStyle.transform = `scale(${progress})`;
              baseStyle.opacity = progress;
              break;
            case "opacity":
              baseStyle.opacity = progress;
              break;
            case "translate":
              const distance = 50; // 移动距离
              switch (direction) {
                case "up":
                  baseStyle.transform = `translateY(${(1 - progress) * distance}px)`;
                  break;
                case "down":
                  baseStyle.transform = `translateY(${(1 - progress) * -distance}px)`;
                  break;
                case "left":
                  baseStyle.transform = `translateX(${(1 - progress) * distance}px)`;
                  break;
                case "right":
                  baseStyle.transform = `translateX(${(1 - progress) * -distance}px)`;
                  break;
              }
              baseStyle.opacity = progress;
              break;
            case "all":
              // 组合动画
              switch (direction) {
                case "up":
                  baseStyle.transform = `translateY(${(1 - progress) * 30}px) scale(${0.8 + 0.2 * progress})`;
                  break;
                case "scale":
                  baseStyle.transform = `scale(${0.5 + 0.5 * progress})`;
                  break;
                default:
                  baseStyle.transform = `scale(${0.8 + 0.2 * progress})`;
              }
              baseStyle.opacity = progress;
              break;
          }

          // 如果还未到出现时间，不渲染
          if (frame < itemStartFrame - 5) {
            baseStyle.opacity = 0;
            baseStyle.display = "none";
          }

          return baseStyle;
        };

        return (
          <div key={index} style={getStyle()}>
            {child}
          </div>
        );
      })}
    </div>
  );
};

/**
 * 简化版：用于少量元素的依次出现
 */
export const RevealInOrder: React.FC<{
  items: React.ReactNode[];
  startFrame?: number;
  duration?: number;
  direction?: "up" | "fade";
}> = ({
  items,
  startFrame = 0,
  duration = 20,
  direction = "up",
}) => {
  const frame = useCurrentFrame();

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      {items.map((item, index) => {
        const itemStart = startFrame + index * duration;
        const itemEnd = itemStart + duration;

        const progress = interpolate(
          frame,
          [itemStart, itemEnd],
          [0, 1],
          { extrapolateRight: "clamp" }
        );

        if (frame < itemStart - 5) return null;

        return (
          <div
            key={index}
            style={{
              opacity: direction === "fade" ? progress : 1,
              transform:
                direction === "up"
                  ? `translateY(${(1 - progress) * 20}px)`
                  : undefined,
            }}
          >
            {item}
          </div>
        );
      })}
    </div>
  );
};

export default StaggeredReveal;
