/**
 * NeuralNetwork3D - 3D 神经网络可视化组件
 *
 * 用于展示神经网络结构
 */

import React, { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import * as THREE from "three";
import { COLORS_3B1B } from "../../presets/3b1b-colors";

/**
 * 神经网络层配置
 */
export interface Layer {
  /** 该层节点数 */
  nodeCount: number;
  /** 激活值（可选，0-1） */
  activation?: number[];
  /** 层名称 */
  name?: string;
}

/**
 * NeuralNetwork3D 组件属性
 */
export interface NeuralNetwork3DProps {
  /** 网络层配置 */
  layers: Layer[];
  /** 相机位置 */
  cameraPosition?: [number, number, number];
  /** 是否显示激活值 */
  showActivations?: boolean;
  /** 高亮层索引 */
  highlightLayer?: number;
  /** 节点大小 */
  nodeSize?: number;
  /** 节点间距 */
  nodeSpacing?: number;
  /** 连接线颜色 */
  connectionColor?: string;
  /** 节点颜色（未激活） */
  nodeColorInactive?: string;
  /** 节点颜色（激活） */
  nodeColorActive?: string;
  /** 高亮颜色 */
  highlightColor?: string;
  /** 位置 */
  position?: [number, number, number];
  /** 是否自动旋转 */
  autoRotate?: boolean;
  /** 旋转速度 */
  rotationSpeed?: number;
}

/**
 * 3D 神经网络可视化
 */
export const NeuralNetwork3D: React.FC<NeuralNetwork3DProps> = ({
  layers,
  cameraPosition = [0, 0, 8],
  showActivations = true,
  highlightLayer = -1,
  nodeSize = 0.15,
  nodeSpacing = 0.5,
  connectionColor = "rgba(255, 255, 255, 0.15)",
  nodeColorInactive = COLORS_3B1B.neutral,
  nodeColorActive = COLORS_3B1B.positive,
  highlightColor = COLORS_3B1B.highlight,
  position = [0, 0, 0],
  autoRotate = false,
  rotationSpeed = 0.005,
}) => {
  const groupRef = useRef<THREE.Group>(null);

  // 旋转动画
  useFrame((_, delta) => {
    if (!groupRef.current || !autoRotate) return;
    groupRef.current.rotation.y += delta * rotationSpeed * 60;
  });

  // 计算节点位置
  const nodePositions = useMemo(() => {
    const positions: [number, number, number][][] = [];
    const totalLayers = layers.length;
    const layerSpacing = nodeSpacing * 2;

    layers.forEach((layer, layerIndex) => {
      const layerPositions: [number, number, number][] = [];
      const x = (layerIndex - (totalLayers - 1) / 2) * layerSpacing;

      for (let nodeIndex = 0; nodeIndex < layer.nodeCount; nodeIndex++) {
        const y = (nodeIndex - (layer.nodeCount - 1) / 2) * nodeSpacing;
        layerPositions.push([x, y, 0]);
      }

      positions.push(layerPositions);
    });

    return positions;
  }, [layers, nodeSpacing]);

  // 生成连接线
  const connections = useMemo(() => {
    const lines: { start: [number, number, number]; end: [number, number, number]; strength: number }[] = [];

    for (let l = 0; l < layers.length - 1; l++) {
      const currentLayer = layers[l];
      const nextLayer = layers[l + 1];

      for (let i = 0; i < currentLayer.nodeCount; i++) {
        for (let j = 0; j < nextLayer.nodeCount; j++) {
          // 使用激活值作为连接强度
          const activation = showActivations
            ? (currentLayer.activation?.[i] || 0.5) * (nextLayer.activation?.[j] || 0.5)
            : 0.5;

          lines.push({
            start: nodePositions[l][i],
            end: nodePositions[l + 1][j],
            strength: activation,
          });
        }
      }
    }

    return lines;
  }, [layers, nodePositions, showActivations]);

  return (
    <group ref={groupRef} position={position}>
      {/* 连接线 */}
      {connections.map((conn, index) => {
        const startVec = new THREE.Vector3(...conn.start);
        const endVec = new THREE.Vector3(...conn.end);
        const midPoint = startVec.clone().add(endVec).multiplyScalar(0.5);
        const length = startVec.distanceTo(endVec);
        const direction = endVec.clone().sub(startVec).normalize();

        // 计算旋转角度
        const axis = new THREE.Vector3(0, 0, 1);
        const quaternion = new THREE.Quaternion().setFromUnitVectors(axis, direction);

        return (
          <mesh key={`conn-${index}`} position={midPoint.toArray()} quaternion={quaternion}>
            <cylinderGeometry args={[0.005, 0.005, length, 8]} />
            <meshBasicMaterial
              color={connectionColor}
              transparent
              opacity={0.1 + conn.strength * 0.3}
            />
          </mesh>
        );
      })}

      {/* 节点 */}
      {nodePositions.map((layerPositions, layerIndex) =>
        layerPositions.map((pos, nodeIndex) => {
          const activation = layers[layerIndex].activation?.[nodeIndex] ?? 0.5;
          const isHighlighted = layerIndex === highlightLayer;
          const isActive = activation > 0.5;

          return (
            <group key={`layer-${layerIndex}-node-${nodeIndex}`} position={pos}>
              {/* 节点球体 */}
              <mesh>
                <sphereGeometry args={[nodeSize, 32, 32]} />
                <meshStandardMaterial
                  color={isHighlighted ? highlightColor : isActive ? nodeColorActive : nodeColorInactive}
                  emissive={isHighlighted ? highlightColor : isActive ? nodeColorActive : nodeColorInactive}
                  emissiveIntensity={isActive ? 0.3 : 0.1}
                />
              </mesh>

              {/* 激活值标签 */}
              {showActivations && (
                <Text
                  position={[0, nodeSize + 0.1, 0]}
                  fontSize={0.08}
                  color={isActive ? nodeColorActive : nodeColorInactive}
                  anchorX="center"
                  anchorY="bottom"
                >
                  {activation.toFixed(2)}
                </Text>
              )}
            </group>
          );
        })
      )}

      {/* 层标签 */}
      {layers.map((layer, layerIndex) =>
        layer.name ? (
          <Text
            key={`label-${layerIndex}`}
            position={[(layerIndex - (layers.length - 1) / 2) * nodeSpacing * 2, -(layers[Math.floor(layers.length / 2)].nodeCount * nodeSpacing) / 2 - 0.5, 0]}
            fontSize={0.15}
            color={layerIndex === highlightLayer ? highlightColor : COLORS_3B1B.text}
            anchorX="center"
            anchorY="middle"
          >
            {layer.name}
          </Text>
        ) : null
      )}
    </group>
  );
};

/**
 * 简化的 2D 神经网络（用于平面展示）
 */
export const NeuralNetwork2D: React.FC<{
  layers: Layer[];
  highlightLayer?: number;
  width?: number;
  height?: number;
}> = ({ layers, highlightLayer = -1, width = 400, height = 200 }) => {
  const totalLayers = layers.length;
  const layerSpacing = width / (totalLayers + 1);

  return (
    <div
      style={{
        width,
        height,
        position: "relative",
        display: "flex",
        justifyContent: "space-around",
        alignItems: "center",
      }}
    >
      {layers.map((layer, layerIndex) => {
        const nodeSpacing = height / (layer.nodeCount + 1);

        return (
          <div
            key={layerIndex}
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-around",
              height: "100%",
            }}
          >
            {Array.from({ length: layer.nodeCount }).map((_, nodeIndex) => {
              const activation = layer.activation?.[nodeIndex] ?? 0.5;
              const isActive = activation > 0.5;
              const isHighlighted = layerIndex === highlightLayer;

              return (
                <div
                  key={nodeIndex}
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: "50%",
                    backgroundColor: isHighlighted
                      ? COLORS_3B1B.highlight
                      : isActive
                      ? COLORS_3B1B.positive
                      : COLORS_3B1B.neutral,
                    boxShadow: isActive ? `0 0 8px ${isHighlighted ? COLORS_3B1B.highlight : COLORS_3B1B.positive}` : "none",
                  }}
                />
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

export default NeuralNetwork3D;
