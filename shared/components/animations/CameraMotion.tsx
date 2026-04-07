/**
 * CameraMotion - 相机平滑运动控制器
 *
 * 用于 Remotion Three 中的平滑相机过渡
 */

import React, { useRef, useEffect } from "react";
import { useThree, useFrame } from "@react-three/fiber";
import { useCurrentFrame, useVideoConfig, spring } from "remotion";
import * as THREE from "three";

/**
 * CameraMotion 组件属性
 */
export interface CameraMotionProps {
  /** 目标位置 [x, y, z] */
  targetPosition: [number, number, number];
  /** 过渡开始的帧 */
  transitionFrame?: number;
  /** 弹簧配置 */
  config?: {
    damping?: number;
    stiffness?: number;
    mass?: number;
  };
  /** 看向的目标点 */
  lookAt?: [number, number, number];
  /** 是否启用 */
  enabled?: boolean;
}

/**
 * 直接设置相机位置的控制器（无过渡动画）
 * 推荐用于场景切换时的相机跳转
 */
export const CameraDirect: React.FC<{
  position: [number, number, number];
  lookAt?: [number, number, number];
}> = ({ position, lookAt = [0, 0, 0] }) => {
  const { camera } = useThree();

  useEffect(() => {
    camera.position.set(position[0], position[1], position[2]);
    camera.lookAt(lookAt[0], lookAt[1], lookAt[2]);
  }, [camera, position, lookAt]);

  return null;
};

/**
 * 带弹簧动画的相机控制器
 * 注意：不推荐使用弹簧动画控制相机，因为插值难以精确收敛
 * 推荐使用 CameraDirect 或 spring 动画配合 CameraController
 */
export const CameraMotion: React.FC<CameraMotionProps> = ({
  targetPosition,
  transitionFrame = 0,
  config = { damping: 20, stiffness: 100, mass: 1 },
  lookAt = [0, 0, 0],
  enabled = true,
}) => {
  const { camera } = useThree();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const currentPosition = useRef(new THREE.Vector3(...targetPosition));

  // 计算弹簧动画进度
  const springProgress = enabled
    ? spring({
        frame: Math.max(0, frame - transitionFrame),
        fps,
        config,
      })
    : 1;

  useFrame(() => {
    if (!enabled) return;

    // 插值相机位置
    const dampingFactor = 0.1; // 阻尼因子，避免抖动
    const dx = targetPosition[0] - currentPosition.current.x;
    const dy = targetPosition[1] - currentPosition.current.y;
    const dz = targetPosition[2] - currentPosition.current.z;

    // 接近目标时直接设置，避免持续抖动
    if (Math.abs(dx) < 0.001 && Math.abs(dy) < 0.001 && Math.abs(dz) < 0.001) {
      currentPosition.current.set(...targetPosition);
    } else {
      currentPosition.current.x += dx * dampingFactor * springProgress;
      currentPosition.current.y += dy * dampingFactor * springProgress;
      currentPosition.current.z += dz * dampingFactor * springProgress;
    }

    camera.position.copy(currentPosition.current);
    camera.lookAt(lookAt[0], lookAt[1], lookAt[2]);
  });

  return null;
};

/**
 * 相机位置关键帧控制器
 * 推荐用于场景切换时的相机动画
 */
export const CameraKeyframes: React.FC<{
  keyframes: {
    frame: number;
    position: [number, number, number];
    lookAt?: [number, number, number];
  }[];
}> = ({ keyframes }) => {
  const { camera } = useThree();
  const frame = useCurrentFrame();

  useFrame(() => {
    // 找到当前帧的前后关键帧
    let prevKeyframe = keyframes[0];
    let nextKeyframe = keyframes[keyframes.length - 1];

    for (let i = 0; i < keyframes.length; i++) {
      if (frame >= keyframes[i].frame) {
        prevKeyframe = keyframes[i];
        nextKeyframe = keyframes[i + 1] || keyframes[i];
      }
    }

    // 如果是同一个关键帧，直接设置
    if (prevKeyframe === nextKeyframe) {
      camera.position.set(...prevKeyframe.position);
      if (prevKeyframe.lookAt) {
        camera.lookAt(...prevKeyframe.lookAt);
      }
      return;
    }

    // 计算插值进度
    const totalFrames = nextKeyframe.frame - prevKeyframe.frame;
    const currentFrames = frame - prevKeyframe.frame;
    const t = Math.min(1, Math.max(0, currentFrames / totalFrames));

    // 弹簧插值
    const springT = spring({ frame: t * 30, fps: 30, config: { damping: 20, stiffness: 100 } });

    // 插值位置
    camera.position.x = prevKeyframe.position[0] + (nextKeyframe.position[0] - prevKeyframe.position[0]) * springT;
    camera.position.y = prevKeyframe.position[1] + (nextKeyframe.position[1] - prevKeyframe.position[1]) * springT;
    camera.position.z = prevKeyframe.position[2] + (nextKeyframe.position[2] - prevKeyframe.position[2]) * springT;

    // 插值看向点
    const prevLookAt = prevKeyframe.lookAt || [0, 0, 0];
    const nextLookAt = nextKeyframe.lookAt || [0, 0, 0];
    camera.lookAt(
      prevLookAt[0] + (nextLookAt[0] - prevLookAt[0]) * springT,
      prevLookAt[1] + (nextLookAt[1] - prevLookAt[1]) * springT,
      prevLookAt[2] + (nextLookAt[2] - prevLookAt[2]) * springT
    );
  });

  return null;
};

export default CameraMotion;
