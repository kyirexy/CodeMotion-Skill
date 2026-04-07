/**
 * PixelGrid - 像素网格组件
 *
 * 用于显示图像矩阵、特征图等
 */

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import * as THREE from "three";
import { COLORS_3B1B } from "../../presets/3b1b-colors";

/**
 * PixelGrid 组件属性
 */
export interface PixelGridProps {
  /** 网格大小 (e.g., 6 = 6x6) */
  size: number;
  /** 像素值矩阵 (0-1)，按行优先 */
  values: number[][];
  /** 单元格大小 */
  cellSize?: number;
  /** 单元格间距 */
  cellGap?: number;
  /** 是否显示数值 */
  showValues?: boolean;
  /** 高亮单元格坐标列表 */
  highlightCells?: [number, number][];
  /** 正值颜色 */
  colorPositive?: string;
  /** 负值颜色 */
  colorNegative?: string;
  /** 高亮颜色 */
  highlightColor?: string;
  /** 高亮单元格值 */
  highlightValue?: number;
  /** 位置 */
  position?: [number, number, number];
  /** 入场动画起始帧 */
  entryStartFrame?: number;
  /** 是否显示网格线 */
  showGrid?: boolean;
  /** 网格线颜色 */
  gridColor?: string;
}

/**
 * 像素网格组件
 */
export const PixelGrid: React.FC<PixelGridProps> = ({
  size,
  values,
  cellSize = 0.12,
  cellGap = 0.01,
  showValues = false,
  highlightCells = [],
  colorPositive = COLORS_3B1B.positive,
  colorNegative = COLORS_3B1B.negative,
  highlightColor = COLORS_3B1B.highlight,
  highlightValue,
  position = [0, 0, 0],
  entryStartFrame = 0,
  showGrid = true,
  gridColor = "rgba(255, 255, 255, 0.1)",
}) => {
  const frame = useFrame();

  // 计算网格偏移（使网格居中）
  const gridOffset = (size / 2 - 0.5) * (cellSize + cellGap);

  // 将高亮坐标转换为 Set 以加快查找
  const highlightSet = useMemo(
    () => new Set(highlightCells.map(([r, c]) => `${r}-${c}`)),
    [highlightCells]
  );

  // 计算入场动画
  const entryProgress = Math.min(1, (frame - entryStartFrame) / 15);

  // 渲染单元格
  const renderCell = (row: number, col: number) => {
    const value = values[row]?.[col] ?? 0;
    const isHighlighted = highlightSet.has(`${row}-${col}`);

    // 位置计算（注意：row 对应 y，col 对应 x）
    // 图像中 row=0 在顶部，3D 中 y=max 在顶部
    const x = col * (cellSize + cellGap) - gridOffset;
    const y = (size - 1 - row) * (cellSize + cellGap) - gridOffset; // Y 轴翻转

    // 颜色
    let color: string;
    if (isHighlighted) {
      color = highlightColor;
    } else if (value > 0) {
      // 正值：渐变从蓝色到白色
      const t = Math.min(1, value);
      color = colorPositive;
    } else if (value < 0) {
      // 负值：渐变从红色到深红
      const t = Math.min(1, Math.abs(value));
      color = colorNegative;
    } else {
      color = COLORS_3B1B.neutral;
    }

    // 透明度（用于入场动画）
    const opacity = entryProgress;

    // 单元格尺寸
    const w = cellSize;
    const h = cellSize;

    return (
      <group key={`${row}-${col}`} position={[x, y, 0]}>
        {/* 单元格背景 */}
        <mesh>
          <planeGeometry args={[w, h]} />
          <meshStandardMaterial
            color={color}
            transparent
            opacity={opacity * 0.8}
            emissive={color}
            emissiveIntensity={isHighlighted ? 0.5 : Math.abs(value) * 0.3}
          />
        </mesh>

        {/* 数值标签 */}
        {showValues && Math.abs(value) > 0.01 && (
          <Text
            position={[0, 0, 0.01]}
            fontSize={cellSize * 0.4}
            color={value > 0 ? "#000000" : "#FFFFFF"}
            anchorX="center"
            anchorY="middle"
          >
            {value.toFixed(1)}
          </Text>
        )}

        {/* 边框 */}
        {showGrid && (
          <lineSegments>
            <edgesGeometry args={[new THREE.PlaneGeometry(w, h)]} />
            <lineBasicMaterial color={gridColor} transparent opacity={opacity * 0.5} />
          </lineSegments>
        )}
      </group>
    );
  };

  return (
    <group position={position}>
      {Array.from({ length: size }).map((_, row) =>
        Array.from({ length: size }).map((_, col) => renderCell(row, col))
      )}
    </group>
  );
};

/**
 * 特征图组件（用于卷积神经网络）
 */
export const FeatureMap: React.FC<{
  /** 特征图数据 */
  data: number[][];
  /** 通道数 */
  channels?: number;
  /** 是否显示数值 */
  showValues?: boolean;
  /** 颜色映射 */
  colorMap?: "blue-red" | "grayscale" | "viridis";
  /** 位置 */
  position?: [number, number, number];
  /** 缩放 */
  scale?: number;
}> = ({
  data,
  channels = 1,
  showValues = false,
  colorMap = "blue-red",
  position = [0, 0, 0],
  scale = 1,
}) => {
  const size = data.length;

  // 颜色映射函数
  const getColor = (value: number): string => {
    switch (colorMap) {
      case "grayscale":
        const gray = Math.round((value + 1) * 127.5);
        return `rgb(${gray}, ${gray}, ${gray})`;
      case "viridis":
        // 简化的 viridis 映射
        const t = (value + 1) / 2;
        return t > 0.5 ? COLORS_3B1B.positive : COLORS_3B1B.negative;
      case "blue-red":
      default:
        return value > 0 ? COLORS_3B1B.positive : COLORS_3B1B.negative;
    }
  };

  return (
    <group position={position} scale={scale}>
      {data.map((row, rowIndex) =>
        row.map((value, colIndex) => (
          <mesh
            key={`${rowIndex}-${colIndex}`}
            position={[
              (colIndex - (size - 1) / 2) * 0.12,
              (size - 1 - rowIndex - (size - 1) / 2) * 0.12,
              0,
            ]}
          >
            <planeGeometry args={[0.1, 0.1]} />
            <meshStandardMaterial
              color={getColor(value)}
              emissive={getColor(value)}
              emissiveIntensity={0.2}
            />
          </mesh>
        ))
      )}
    </group>
  );
};

/**
 * 卷积结果展示组件
 */
export const ConvResult: React.FC<{
  /** 输入矩阵 */
  input: number[][];
  /** 卷积核 */
  kernel: number[][];
  /** 输出矩阵 */
  output: number[][];
  /** 高亮区域 */
  highlightRegion?: { input: [number, number]; kernel: [number, number] };
  /** 位置 */
  position?: [number, number, number];
}> = ({
  input,
  kernel,
  output,
  highlightRegion,
  position = [0, 0, 0],
}) => {
  return (
    <group position={position}>
      {/* 输入矩阵 */}
      <PixelGrid
        size={input.length}
        values={input}
        position={[-2, 0, 0]}
        showValues
        highlightCells={highlightRegion?.input ? [highlightRegion.input] : []}
      />

      {/* 卷积核 */}
      <group position={[0, 0, 0]}>
        <PixelGrid
          size={kernel.length}
          values={kernel}
          position={[0, 1.5, 0]}
          showValues
          highlightCells={highlightRegion?.kernel ? [highlightRegion.kernel] : []}
        />
      </group>

      {/* 输出矩阵 */}
      <PixelGrid
        size={output.length}
        values={output}
        position={[2, 0, 0]}
        showValues
        colorPositive={COLORS_3B1B.result}
      />
    </group>
  );
};

export default PixelGrid;
