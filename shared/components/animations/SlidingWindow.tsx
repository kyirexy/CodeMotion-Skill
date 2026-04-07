/**
 * SlidingWindow - 滑动窗口组件
 *
 * 用于卷积核/池化窗口滑动动画
 */

import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { COLORS_3B1B } from "../../presets/3b1b-colors";

/**
 * SlidingWindow 组件属性
 */
export interface SlidingWindowProps {
  /** 输入网格大小 */
  gridSize: number;
  /** 窗口大小 (3 = 3x3) */
  windowSize: number;
  /** 步幅 */
  stride: number;
  /** 当前步骤 (0, 1, 2, ...) */
  currentStep: number;
  /** 网格数值（可选，用于显示） */
  gridValues?: number[][];
  /** 是否显示数值 */
  showValues?: boolean;
  /** 窗口颜色 */
  windowColor?: string;
  /** 高亮颜色 */
  highlightColor?: string;
  /** 网格颜色 */
  gridColor?: string;
  /** 单元格大小 */
  cellSize?: number;
  /** 单元格间距 */
  cellGap?: number;
  /** 数值字体大小 */
  valueFontSize?: number;
  /** 位置 [x, y, z] */
  position?: [number, number, number];
}

/**
 * 计算滑动窗口位置
 */
function calculateWindowPosition(
  step: number,
  gridSize: number,
  windowSize: number,
  stride: number,
  cellSize: number,
  cellGap: number
): { x: number; y: number } {
  const outputSize = Math.floor((gridSize - windowSize) / stride) + 1;
  const row = Math.floor(step / outputSize);
  const col = step % outputSize;

  // 计算网格起始偏移（使网格居中）
  const gridOffset = (gridSize / 2 - 0.5) * (cellSize + cellGap);

  // 计算窗口偏移
  const windowOffset = (windowSize / 2 - 0.5) * (cellSize + cellGap);

  // 计算窗口位置
  const x = col * stride * (cellSize + cellGap) - gridOffset + windowOffset;
  const y = row * stride * (cellSize + cellGap) - gridOffset + windowOffset;

  return { x, y };
}

export const SlidingWindow: React.FC<SlidingWindowProps> = ({
  gridSize,
  windowSize,
  stride,
  currentStep,
  gridValues,
  showValues = false,
  windowColor = COLORS_3B1B.negative,
  highlightColor = COLORS_3B1B.highlight,
  gridColor = "rgba(255, 255, 255, 0.2)",
  cellSize = 0.12,
  cellGap = 0.01,
  valueFontSize = 0.08,
  position = [0, 0, 0],
}) => {
  const frame = useCurrentFrame();

  // 计算总步数
  const outputSize = Math.floor((gridSize - windowSize) / stride) + 1;
  const totalSteps = outputSize * outputSize;

  // 当前步骤（限制在有效范围内）
  const step = Math.min(currentStep, totalSteps - 1);

  // 计算窗口位置
  const windowPos = useMemo(
    () =>
      calculateWindowPosition(
        step,
        gridSize,
        windowSize,
        stride,
        cellSize,
        cellGap
      ),
    [step, gridSize, windowSize, stride, cellSize, cellGap]
  );

  // 入场动画
  const entryProgress = spring({
    frame: Math.min(frame, 15),
    fps: 30,
    config: { damping: 15, stiffness: 100 },
  });

  // 脉冲动画
  const pulse = 1 + Math.sin(frame * 0.15) * 0.05;

  // 窗口尺寸
  const windowPixelSize = windowSize * cellSize + (windowSize - 1) * cellGap;
  const windowGap = cellGap;

  // 网格单元格的起始偏移
  const gridOffset = (gridSize / 2 - 0.5) * (cellSize + cellGap);

  return (
    <group position={position}>
      {/* 网格 */}
      {Array.from({ length: gridSize }).map((_, row) =>
        Array.from({ length: gridSize }).map((_, col) => {
          const x = col * (cellSize + cellGap) - gridOffset;
          const y = row * (cellSize + cellGap) - gridOffset;

          // 判断当前单元格是否在窗口内
          const windowRow = Math.floor(step / outputSize);
          const windowCol = step % outputSize;
          const isInWindow =
            row >= windowRow &&
            row < windowRow + windowSize &&
            col >= windowCol &&
            col < windowCol + windowSize;

          // 获取数值
          const value = gridValues?.[row]?.[col];

          return (
            <group key={`${row}-${col}`} position={[x, y, 0]}>
              {/* 单元格背景 */}
              <mesh>
                <planeGeometry args={[cellSize, cellSize]} />
                <meshBasicMaterial
                  color={isInWindow ? highlightColor : gridColor}
                  transparent
                  opacity={isInWindow ? 0.3 * entryProgress : 0.1 * entryProgress}
                />
              </mesh>

              {/* 数值 */}
              {showValues && value !== undefined && (
                <Text
                  position={[0, 0, 0.01]}
                  fontSize={valueFontSize}
                  color={isInWindow ? highlightColor : "#FFFFFF"}
                  anchorX="center"
                  anchorY="middle"
                >
                  {typeof value === "number" ? value.toFixed(1) : value}
                </Text>
              )}
            </group>
          );
        })
      )}

      {/* 滑动窗口边框 */}
      <group position={[windowPos.x, windowPos.y, 0.02]} scale={pulse}>
        <mesh>
          <planeGeometry
            args={[
              windowPixelSize + windowGap * 2,
              windowPixelSize + windowGap * 2,
            ]}
          />
          <meshBasicMaterial
            color={windowColor}
            transparent
            opacity={0.5 * entryProgress}
          />
        </mesh>

        {/* 边框线 */}
        <lineSegments>
          <edgesGeometry
            args={[
              new (await import("three")).PlaneGeometry(
                windowPixelSize + windowGap * 2,
                windowPixelSize + windowGap * 2
              ),
            ]}
          />
          <lineBasicMaterial color={windowColor} linewidth={2} />
        </lineSegments>
      </group>
    </group>
  );
};

export default SlidingWindow;
