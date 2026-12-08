"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useTheme } from "next-themes";
import * as THREE from "three";
import { usePerfProfile } from "@/hooks/use-perf-profile";
import { cn } from "@/lib/utils";
import { ThreeErrorBoundary } from "./three-error-boundary";

interface NodeData {
  position: THREE.Vector3;
  layer: number;
  phase: number;
}

interface EdgeData {
  from: THREE.Vector3;
  to: THREE.Vector3;
  speed: number;
  offset: number;
}

const LAYER_COUNTS = [4, 6, 5, 3];
const LAYER_X = [-3.6, -1.2, 1.2, 3.6];

function buildNetwork() {
  const nodes: NodeData[] = [];
  const layerBuckets: NodeData[][] = [];

  for (let l = 0; l < LAYER_COUNTS.length; l++) {
    const count = LAYER_COUNTS[l];
    const bucket: NodeData[] = [];
    for (let i = 0; i < count; i++) {
      const ySpread = (i - (count - 1) / 2) * 1.15;
      const zAngle = (i * 1.37 + l * 0.9) % (Math.PI * 2);
      const zOffset = Math.sin(zAngle) * 0.85;
      const node: NodeData = {
        position: new THREE.Vector3(LAYER_X[l], ySpread, zOffset),
        layer: l,
        phase: l * 0.8 + i * 0.65,
      };
      nodes.push(node);
      bucket.push(node);
    }
    layerBuckets.push(bucket);
  }

  const edges: EdgeData[] = [];
  for (let l = 0; l < layerBuckets.length - 1; l++) {
    const currentLayer = layerBuckets[l];
    const nextLayer = layerBuckets[l + 1];
    for (let i = 0; i < currentLayer.length; i++) {
      for (let j = 0; j < nextLayer.length; j++) {
        if ((i + j + l) % 2 === 0 || currentLayer.length <= 4) {
          edges.push({
            from: currentLayer[i].position,
            to: nextLayer[j].position,
            speed: 0.32 + ((i * 3 + j) % 5) * 0.08,
            offset: ((i * 0.27 + j * 0.41 + l * 0.19) % 1),
          });
        }
      }
    }
  }

  return { nodes, edges };
}

function NeuralNetworkScene({
  isLight,
  pointerRef,
}: {
  isLight: boolean;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const nodesRef = useRef<THREE.InstancedMesh>(null);
  const pulsesRef = useRef<THREE.InstancedMesh>(null);
  const elapsedRef = useRef(0);

  const { nodes, edges } = useMemo(() => buildNetwork(), []);
  const pulseEdges = useMemo(() => edges.slice(0, 24), [edges]);

  const lineGeometry = useMemo(() => {
    const positions = new Float32Array(edges.length * 6);
    for (let i = 0; i < edges.length; i++) {
      const e = edges[i];
      positions[i * 6] = e.from.x;
      positions[i * 6 + 1] = e.from.y;
      positions[i * 6 + 2] = e.from.z;
      positions[i * 6 + 3] = e.to.x;
      positions[i * 6 + 4] = e.to.y;
      positions[i * 6 + 5] = e.to.z;
    }
    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geom;
  }, [edges]);

  useEffect(() => {
    return () => {
      lineGeometry.dispose();
    };
  }, [lineGeometry]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tempVec = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    elapsedRef.current += dt;
    const t = elapsedRef.current;

    if (groupRef.current) {
      const targetRotY = pointerRef.current.x * 0.35 + Math.sin(t * 0.22) * 0.18;
      const targetRotX = -pointerRef.current.y * 0.22 + Math.cos(t * 0.18) * 0.08;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotY,
        0.06
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetRotX,
        0.06
      );
    }

    if (nodesRef.current) {
      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        const scale = 1 + Math.sin(t * 2.1 + node.phase) * 0.16;
        dummy.position.copy(node.position);
        dummy.scale.setScalar(scale);
        dummy.updateMatrix();
        nodesRef.current.setMatrixAt(i, dummy.matrix);
      }
      nodesRef.current.instanceMatrix.needsUpdate = true;
    }

    if (pulsesRef.current) {
      for (let i = 0; i < pulseEdges.length; i++) {
        const edge = pulseEdges[i];
        const progress = (t * edge.speed + edge.offset) % 1;
        tempVec.lerpVectors(edge.from, edge.to, progress);
        const pulseScale = Math.sin(progress * Math.PI) * 1.15 + 0.35;
        dummy.position.copy(tempVec);
        dummy.scale.setScalar(pulseScale);
        dummy.updateMatrix();
        pulsesRef.current.setMatrixAt(i, dummy.matrix);
      }
      pulsesRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  const nodeColor = isLight ? "#0284c7" : "#38bdf8";
  const pulseColor = isLight ? "#7c3aed" : "#a78bfa";
  const lineColor = isLight ? "#334155" : "#64748b";
  const lineOpacity = isLight ? 0.28 : 0.34;

  return (
    <group ref={groupRef}>
      <lineSegments geometry={lineGeometry}>
        <lineBasicMaterial
          color={lineColor}
          transparent
          opacity={lineOpacity}
          depthWrite={false}
        />
      </lineSegments>

      <instancedMesh ref={nodesRef} args={[undefined, undefined, nodes.length]}>
        <sphereGeometry args={[0.14, 16, 16]} />
        <meshBasicMaterial color={nodeColor} transparent opacity={0.92} />
      </instancedMesh>

      <instancedMesh
        ref={pulsesRef}
        args={[undefined, undefined, pulseEdges.length]}
      >
        <sphereGeometry args={[0.07, 12, 12]} />
        <meshBasicMaterial color={pulseColor} transparent opacity={0.95} />
      </instancedMesh>
    </group>
  );
}

export function NeuralNetwork3D({ className }: { className?: string }) {
  const { disable3D, maxDpr, ready } = usePerfProfile();
  const { resolvedTheme } = useTheme();
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (window.innerWidth === 0 || window.innerHeight === 0) return;
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, []);

  if (!ready || disable3D) {
    return null;
  }

  const isLight = resolvedTheme === "light";

  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none select-none", className)}
    >
      <ThreeErrorBoundary>
        <Canvas
          dpr={[1, Math.min(maxDpr, 1.5)]}
          camera={{ position: [0, 0, 8.2], fov: 45 }}
          gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
          style={{ pointerEvents: "none" }}
        >
          <NeuralNetworkScene isLight={isLight} pointerRef={pointerRef} />
        </Canvas>
      </ThreeErrorBoundary>
    </div>
  );
}

export default NeuralNetwork3D;
