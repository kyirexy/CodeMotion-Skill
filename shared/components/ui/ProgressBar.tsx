/**
 * ProgressBar - 进度条组件
 *
 * 用于显示视频播放进度
 */

import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { COLORS_3B1B } from "../../presets/3b1b-colors";

/**
 * ProgressBar 组件属性
 */
export interface ProgressBarProps {
  /** 当前进度 (0-1) */
  progress: number;
  /** 位置 */
  position?: "top" | "bottom";
  /** 高度 */
  height?: number;
  /** 背景颜色 */
  backgroundColor?: string;
  /** 填充颜色 */
  fillColor?: string;
  /** 边距 */
  margin?: number;
  /** 是否显示百分比 */
  showPercentage?: boolean;
  /** 百分比文本样式 */
  percentageStyle?: React.CSSProperties;
  /** 自定义样式 */
  style?: React.CSSProperties;
}

/**
 * 进度条组件
 */
export const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  position = "bottom",
  height = 4,
  backgroundColor = "rgba(255, 255, 255, 0.2)",
  fillColor = COLORS_3B1B.highlight,
  margin = 30,
  showPercentage = false,
  percentageStyle,
  style,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  // 计算实际进度
  const actualProgress = Math.min(1, Math.max(0, progress));

  // 填充宽度
  const fillWidth = `${actualProgress * 100}%`;

  // 百分比文本
  const percentage = Math.round(actualProgress * 100);

  return (
    <div
      style={{
        position: "absolute",
        left: margin,
        right: margin,
        height: showPercentage ? height + 20 : height,
        [position]: margin,
        ...style,
      }}
    >
      {/* 进度条背景 */}
      <div
        style={{
          position: "absolute",
          top: showPercentage ? 20 : 0,
          left: 0,
          right: 0,
          height,
          backgroundColor,
          borderRadius: height / 2,
          overflow: "hidden",
        }}
      >
        {/* 填充 */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: fillWidth,
            height: "100%",
            backgroundColor: fillColor,
            borderRadius: height / 2,
            transition: "width 0.1s linear",
          }}
        />
      </div>

      {/* 百分比文本 */}
      {showPercentage && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            fontSize: 12,
            color: COLORS_3B1B.text,
            ...percentageStyle,
          }}
        >
          {percentage}%
        </div>
      )}
    </div>
  );
};

/**
 * 基于帧的进度条
 */
export const FrameProgressBar: React.FC<Omit<ProgressBarProps, "progress">> = ({
  position = "bottom",
  height = 4,
  backgroundColor = "rgba(255, 255, 255, 0.2)",
  fillColor = COLORS_3B1B.highlight,
  margin = 30,
  showPercentage = false,
  ...rest
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const progress = frame / durationInFrames;

  return (
    <ProgressBar
      progress={progress}
      position={position}
      height={height}
      backgroundColor={backgroundColor}
      fillColor={fillColor}
      margin={margin}
      showPercentage={showPercentage}
      {...rest}
    />
  );
};

/**
 * 场景进度条（用于多场景视频）
 */
export const SceneProgressBar: React.FC<{
  /** 总场景数 */
  totalScenes: number;
  /** 当前场景索引 (0-based) */
  currentScene: number;
  /** 场景时长数组 */
  sceneDurations: number[];
  /** 位置 */
  position?: "top" | "bottom";
  /** 高度 */
  height?: number;
  /** 背景颜色 */
  backgroundColor?: string;
  /** 填充颜色 */
  fillColor?: string;
  /** 已完成场景颜色 */
  completedColor?: string;
  /** 当前场景颜色 */
  activeColor?: string;
}> = ({
  totalScenes,
  currentScene,
  sceneDurations,
  position = "bottom",
  height = 6,
  backgroundColor = "rgba(255, 255, 255, 0.1)",
  fillColor = COLORS_3B1B.highlight,
  completedColor = COLORS_3B1B.positive,
  activeColor = COLORS_3B1B.highlight,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  // 计算当前场景内的进度
  const sceneStartFrames = sceneDurations.reduce(
    (acc: number[], d) => [...acc, (acc[acc.length - 1] || 0) + d],
    []
  );
  const currentSceneStart = sceneStartFrames[currentScene] || 0;
  const currentSceneDuration = sceneDurations[currentScene] || 1;
  const currentSceneProgress =
    (frame - currentSceneStart) / currentSceneDuration;

  // 总进度
  const progress = frame / durationInFrames;

  return (
    <div
      style={{
        position: "absolute",
        left: 30,
        right: 30,
        height,
        [position]: 30,
        backgroundColor,
        borderRadius: height / 2,
        overflow: "hidden",
      }}
    >
      {/* 已完成场景 */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: `${(currentScene / totalScenes) * 100}%`,
          height: "100%",
          backgroundColor: completedColor,
        }}
      />

      {/* 当前场景进度 */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: `${(currentScene / totalScenes) * 100}%`,
          width: `${(1 / totalScenes) * currentSceneProgress * 100}%`,
          height: "100%",
          backgroundColor: activeColor,
        }}
      />
    </div>
  );
};

export default ProgressBar;
