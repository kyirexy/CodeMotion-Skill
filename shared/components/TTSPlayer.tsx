/**
 * TTSPlayer - 逐字高亮字幕播放器
 *
 * 用于 Remotion 视频中的音画同步
 */

import React, { useMemo } from "react";
import { Audio, staticFile } from "remotion";
import { useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";

/**
 * 时间戳数据结构
 */
export interface Timestamp {
  text: string;   // 单字或单词
  begin: number;  // 开始时间（毫秒）
  end: number;    // 结束时间（毫秒）
}

/**
 * TTSPlayer 组件属性
 */
export interface TTSPlayerProps {
  /** 音频文件路径 */
  audioFile: string;
  /** 时间戳列表 */
  timestamps: Timestamp[];
  /** 原始文本 */
  text: string;
  /** 自定义样式 */
  style?: React.CSSProperties;
  /** 字体大小 */
  fontSize?: number;
  /** 高亮颜色 */
  highlightColor?: string;
  /** 已播放文字颜色 */
  pastColor?: string;
  /** 未播放文字颜色 */
  defaultColor?: string;
  /** 字体 */
  fontFamily?: string;
  /** 是否启用入场动画 */
  enableEntryAnimation?: boolean;
  /** 入场动画起始帧 */
  entryStartFrame?: number;
}

export const TTSPlayer: React.FC<TTSPlayerProps> = ({
  audioFile,
  timestamps,
  text,
  style,
  fontSize = 32,
  highlightColor = "#FFFF00",
  pastColor = "#58C4DD",
  defaultColor = "#888888",
  fontFamily = "JetBrains Mono, Consolas, monospace",
  enableEntryAnimation = true,
  entryStartFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 当前时间（毫秒）
  const currentTimeMs = (frame / fps) * 1000;

  // 计算入场动画进度
  const entryProgress = enableEntryAnimation
    ? spring({
        frame: Math.max(0, frame - entryStartFrame),
        fps,
        config: { damping: 15, stiffness: 100 },
      })
    : 1;

  // 找到当前高亮的字索引
  const activeIndex = useMemo(() => {
    for (let i = 0; i < timestamps.length; i++) {
      const ts = timestamps[i];
      if (currentTimeMs >= ts.begin && currentTimeMs <= ts.end) {
        return i;
      }
    }
    // 如果当前时间超出所有时间戳，返回最后一个
    if (currentTimeMs > (timestamps[timestamps.length - 1]?.end ?? 0)) {
      return timestamps.length - 1;
    }
    return -1;
  }, [currentTimeMs, timestamps]);

  // 渲染单个字符
  const renderChar = (char: string, index: number) => {
    const isActive = index === activeIndex;
    const isPast = index < activeIndex;
    const isFuture = index > activeIndex;

    // 入场动画：字符从下方淡入
    const charEntryProgress = enableEntryAnimation
      ? interpolate(
          Math.max(0, frame - entryStartFrame - index * 2),
          [0, 15],
          [0, 1],
          { extrapolateRight: "clamp" }
        )
      : 1;

    // 字符样式
    const baseStyle: React.CSSProperties = {
      display: "inline-block",
      transition: "all 0.1s ease",
      opacity: isPast ? 0.6 * charEntryProgress : isActive ? 1 : 0.3 * charEntryProgress,
      transform: isActive ? "scale(1.1)" : "scale(1)",
      color: isPast ? pastColor : isActive ? highlightColor : defaultColor,
    };

    return (
      <span
        key={index}
        style={baseStyle}
        className={isActive ? "tts-char-active" : isPast ? "tts-char-past" : "tts-char-future"}
      >
        {char}
      </span>
    );
  };

  // 处理空白字符（用于时间戳对齐）
  const chars = useMemo(() => {
    if (timestamps.length === 0) {
      return text.split("").map((char, i) => ({ char, timestampIndex: -1 }));
    }
    // 将时间戳映射到字符
    const result: { char: string; timestampIndex: number }[] = [];
    let tsIndex = 0;
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      // 跳过空白字符
      if (char.trim() === "") {
        result.push({ char, timestampIndex: -1 });
        continue;
      }
      // 找到对应的时间戳
      while (tsIndex < timestamps.length && timestamps[tsIndex].text !== char) {
        tsIndex++;
      }
      result.push({ char, timestampIndex: tsIndex < timestamps.length ? tsIndex : -1 });
    }
    return result;
  }, [text, timestamps]);

  return (
    <>
      {/* 音频播放 */}
      <Audio src={staticFile(audioFile)} />

      {/* 字幕容器 */}
      <div
        style={{
          position: "absolute",
          bottom: 60,
          left: 0,
          right: 0,
          textAlign: "center",
          padding: "0 40px",
          opacity: entryProgress,
          ...style,
        }}
      >
        <div
          style={{
            fontSize,
            fontFamily,
            lineHeight: 1.4,
            letterSpacing: "0.02em",
          }}
        >
          {text.split("").map((char, index) => renderChar(char, index))}
        </div>
      </div>
    </>
  );
};

/**
 * 简易版字幕组件（不依赖时间戳）
 */
export const SimpleSubtitle: React.FC<{
  text: string;
  fontSize?: number;
  color?: string;
  fontFamily?: string;
}> = ({ text, fontSize = 32, color = "#FFFFFF", fontFamily = "JetBrains Mono, monospace" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { durationInFrames } = useVideoConfig();

  // 淡入淡出动画
  const opacity = interpolate(frame, [0, 15, durationInFrames - 30, durationInFrames], [0, 1, 1, 0]);

  return (
    <div
      style={{
        position: "absolute",
        bottom: 60,
        left: 0,
        right: 0,
        textAlign: "center",
        fontSize,
        fontFamily,
        color,
        opacity,
      }}
    >
      {text}
    </div>
  );
};

export default TTSPlayer;
