/**
 * FocusBox - 高亮焦点框组件
 *
 * 用于引导观众注意力的脉冲高亮框
 */

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import * as THREE from "three";
import { COLORS_3B1B } from "../../presets/3b1b-colors";

/**
 * FocusBox 组件属性
 */
export interface FocusBoxProps {
  /** 位置 [x, y, z] */
  position: [number, number, number];
  /** 尺寸 [width, height] */
  size: [number, number];
  /** 标签文本 */
  label?: string;
  /** 是否启用动画 */
  animated?: boolean;
  /** 脉冲速度 */
  pulseSpeed?: number;
  /** 边框颜色 */
  borderColor?: string;
  /** 填充颜色 */
  fillColor?: string;
  /** 边框宽度 */
  borderWidth?: number;
  /** 透明度 */
  opacity?: number;
  /** 标签字体大小 */
  labelFontSize?: number;
  /** 标签颜色 */
  labelColor?: string;
}

/**
 * 3D 高亮焦点框
 */
export const FocusBox: React.FC<FocusBoxProps> = ({
  position,
  size,
  label,
  animated = true,
  pulseSpeed = 0.15,
  borderColor = COLORS_3B1B.highlight,
  fillColor = COLORS_3B1B.highlight,
  borderWidth = 2,
  opacity = 0.2,
  labelFontSize = 0.12,
  labelColor = COLORS_3B1B.highlight,
}) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const frameRef = useRef(0);

  // 脉冲动画
  useFrame((_, delta) => {
    if (!animated || !meshRef.current) return;
    frameRef.current += delta * 60; // 假设 60fps
    const pulse = 1 + Math.sin(frameRef.current * pulseSpeed * 0.1) * 0.08;
    meshRef.current.scale.set(pulse, pulse, 1);
  });

  const [width, height] = size;

  return (
    <group position={position}>
      {/* 填充区域 */}
      <mesh ref={meshRef}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial
          color={fillColor}
          transparent
          opacity={opacity}
        />
      </mesh>

      {/* 边框 */}
      <lineSegments>
        <edgesGeometry
          args={[new THREE.PlaneGeometry(width, height)]}
        />
        <lineBasicMaterial color={borderColor} linewidth={borderWidth} />
      </lineSegments>

      {/* 标签 */}
      {label && (
        <Text
          position={[0, height / 2 + 0.15, 0]}
          fontSize={labelFontSize}
          color={labelColor}
          anchorX="center"
          anchorY="bottom"
        >
          {label}
        </Text>
      )}
    </group>
  );
};

/**
 * 简化的 2D 高亮框（用于 HTML 场景）
 */
export const FocusBox2D: React.FC<{
  /** 位置样式 */
  position?: "absolute" | "relative";
  /** 顶部距离 */
  top?: number | string;
  /** 左侧距离 */
  left?: number | string;
  /** 右侧距离 */
  right?: number | string;
  /** 底部距离 */
  bottom?: number | string;
  /** 宽度 */
  width?: number | string;
  /** 高度 */
  height?: number | string;
  /** 边框颜色 */
  borderColor?: string;
  /** 边框宽度 */
  borderWidth?: number;
  /** 内边距 */
  padding?: number;
  /** 标签 */
  label?: string;
  /** 标签位置 */
  labelPosition?: "top" | "bottom" | "left" | "right";
}> = ({
  position = "absolute",
  top,
  left,
  right,
  bottom,
  width,
  height,
  borderColor = COLORS_3B1B.highlight,
  borderWidth = 2,
  padding = 8,
  label,
  labelPosition = "top",
}) => {
  return (
    <div
      style={{
        position,
        top,
        left,
        right,
        bottom,
        width,
        height,
        border: `${borderWidth}px solid ${borderColor}`,
        padding: `${padding}px`,
        boxSizing: "border-box",
      }}
    >
      {label && (
        <span
          style={{
            position: "absolute",
            top: labelPosition === "top" ? `-${borderWidth + padding}px` : undefined,
            bottom: labelPosition === "bottom" ? `-${borderWidth + padding}px` : undefined,
            left: labelPosition === "left" ? `-${borderWidth + padding}px` : undefined,
            right: labelPosition === "right" ? `-${borderWidth + padding}px` : undefined,
            backgroundColor: "transparent",
            color: borderColor,
            fontSize: 12,
            padding: "2px 4px",
          }}
        >
          {label}
        </span>
      )}
    </div>
  );
};

/**
 * 动画高亮框（带脉冲效果）
 */
export const AnimatedFocusBox: React.FC<FocusBoxProps> = ({
  position,
  size,
  label,
  animated = true,
  pulseSpeed = 0.15,
  ...rest
}) => {
  return (
    <FocusBox
      position={position}
      size={size}
      label={label}
      animated={animated}
      pulseSpeed={pulseSpeed}
      {...rest}
    />
  );
};

export default FocusBox;
