/**
 * StepByStep - 逐步展示组件
 *
 * 用于逐步显示计算过程或列表
 */

import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { COLORS_3B1B } from "../../presets/3b1b-colors";

/**
 * StepByStep 组件属性
 */
export interface StepByStepProps {
  /** 步骤列表 */
  steps: string[];
  /** 开始帧 */
  startFrame?: number;
  /** 每步持续帧数 */
  framesPerStep?: number;
  /** 容器样式 */
  style?: React.CSSProperties;
  /** 文字样式 */
  textStyle?: React.CSSProperties;
  /** 是否高亮最后结果 */
  showResult?: boolean;
  /** 结果颜色 */
  resultColor?: string;
  /** 步骤颜色 */
  stepColor?: string;
  /** 是否显示等号 */
  showEquals?: boolean;
  /** 字体大小 */
  fontSize?: number;
  /** 字体 */
  fontFamily?: string;
}

export const StepByStep: React.FC<StepByStepProps> = ({
  steps,
  startFrame = 0,
  framesPerStep = 20,
  style,
  textStyle,
  showResult = true,
  resultColor = COLORS_3B1B.result,
  stepColor = COLORS_3B1B.text,
  showEquals = true,
  fontSize = 28,
  fontFamily = "JetBrains Mono, Consolas, monospace",
}) => {
  const frame = useCurrentFrame();

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: "12px",
        ...style,
      }}
    >
      {steps.map((step, index) => {
        const stepStart = startFrame + index * framesPerStep;
        const stepEnd = stepStart + framesPerStep;

        // 当前步骤的动画进度
        const stepProgress = spring({
          frame: Math.max(0, frame - stepStart),
          fps: 30,
          config: { damping: 15, stiffness: 100 },
        });

        // 可见性
        const isVisible = frame >= stepStart;
        const isResult = showResult && index === steps.length - 1;
        const isPast = frame > stepEnd;

        if (!isVisible && frame < stepStart - 5) return null;

        return (
          <React.Fragment key={index}>
            {index > 0 && (
              <span
                style={{
                  opacity: isVisible ? 1 : 0,
                  color: isResult ? resultColor : stepColor,
                  fontSize,
                  fontFamily,
                  transform: `scale(${isVisible ? stepProgress : 0})`,
                }}
              >
                {showEquals ? "=" : ""}
              </span>
            )}
            <span
              style={{
                opacity: isVisible ? stepProgress : 0,
                color: isResult ? resultColor : stepColor,
                fontSize,
                fontFamily,
                fontWeight: isResult ? "bold" : "normal",
                transform: isVisible ? `scale(${stepProgress})` : "scale(0.8)",
                transition: "color 0.3s ease",
                ...textStyle,
              }}
            >
              {step}
            </span>
          </React.Fragment>
        );
      })}
    </div>
  );
};

export default StepByStep;
