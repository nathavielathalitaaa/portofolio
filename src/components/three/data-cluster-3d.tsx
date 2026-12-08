"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useTheme } from "next-themes";
import * as THREE from "three";
import { usePerfProfile } from "@/hooks/use-perf-profile";
import { cn } from "@/lib/utils";
import { ThreeErrorBoundary } from "./three-error-boundary";

interface ParticleSeed {
  baseX: number;
  baseY: number;
  baseZ: number;
  clusterCenter: THREE.Vector3;
  phase: number;
  speed: number;
  clusterIndex: number;
}

const PARTICLE_COUNT = 520;

const CLUSTER_CENTERS = [
  new THREE.Vector3(-1.9, 1.1, 0.4),
  new THREE.Vector3(1.9, 0.9, -0.5),
  new THREE.Vector3(-1.3, -1.2, -0.4),
  new THREE.Vector3(1.6, -1.1, 0.6),
];

const DARK_PALETTE = ["#38bdf8", "#34d399", "#a78bfa", "#fbbf24"];
const LIGHT_PALETTE = ["#0284c7", "#059669", "#7c3aed", "#d97706"];

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function DataClusterScene({
  isLight,
  pointerRef,
}: {
  isLight: boolean;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
}) {
  const pointsRef = useRef<THREE.Points>(null);
  const groupRef = useRef<THREE.Group>(null);
  const elapsedRef = useRef(0);

  const { geometry, seeds } = useMemo(() => {
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const colors = new Float32Array(PARTICLE_COUNT * 3);
    const palette = (isLight ? LIGHT_PALETTE : DARK_PALETTE).map(
      (hex) => new THREE.Color(hex)
    );
    const particleSeeds: ParticleSeed[] = [];

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const clusterIndex = i % CLUSTER_CENTERS.length;
      const center = CLUSTER_CENTERS[clusterIndex];

      const u = seededRandom(i * 3 + 1);
      const v = seededRandom(i * 3 + 2);
      const w = seededRandom(i * 3 + 3);

      const theta = u * Math.PI * 2;
      const phi = Math.acos(2 * v - 1);
      const radius = 0.35 + Math.pow(w, 0.6) * 1.15;

      const x = center.x + radius * Math.sin(phi) * Math.cos(theta);
      const y = center.y + radius * Math.sin(phi) * Math.sin(theta);
      const z = center.z + radius * Math.cos(phi);

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      const col = palette[clusterIndex];
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;

      particleSeeds.push({
        baseX: x,
        baseY: y,
        baseZ: z,
        clusterCenter: center,
        phase: u * Math.PI * 2,
        speed: 0.4 + v * 0.6,
        clusterIndex,
      });
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geom.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return { geometry: geom, seeds: particleSeeds };
  }, [isLight]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    elapsedRef.current += dt;
    const t = elapsedRef.current;

    if (groupRef.current) {
      const targetY = pointerRef.current.x * 0.28 + t * 0.06;
      const targetX = -pointerRef.current.y * 0.18;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetY,
        0.04
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetX,
        0.04
      );
    }

    if (pointsRef.current) {
      const posAttr = geometry.getAttribute("position") as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const px = pointerRef.current.x * 2.8;
      const py = -pointerRef.current.y * 2.0;

      for (let i = 0; i < seeds.length; i++) {
        const s = seeds[i];
        const breathe = Math.sin(t * s.speed + s.phase) * 0.14;
        const orbitX = Math.cos(t * 0.35 + s.phase) * 0.08;
        const orbitY = Math.sin(t * 0.35 + s.phase) * 0.08;

        let x = s.baseX + (s.baseX - s.clusterCenter.x) * breathe + orbitX;
        let y = s.baseY + (s.baseY - s.clusterCenter.y) * breathe + orbitY;
        const z = s.baseZ + (s.baseZ - s.clusterCenter.z) * breathe;

        const dx = x - px;
        const dy = y - py;
        const distSq = dx * dx + dy * dy;
        if (distSq < 2.25 && distSq > 0.0001) {
          const force = (1 - distSq / 2.25) * 0.38;
          const dist = Math.sqrt(distSq);
          x += (dx / dist) * force;
          y += (dy / dist) * force;
        }

        arr[i * 3] = x;
        arr[i * 3 + 1] = y;
        arr[i * 3 + 2] = z;
      }
      posAttr.needsUpdate = true;
    }
  });

  return (
    <group ref={groupRef}>
      <points ref={pointsRef} geometry={geometry}>
        <pointsMaterial
          size={isLight ? 0.075 : 0.068}
          vertexColors
          transparent
          opacity={isLight ? 0.72 : 0.85}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
    </group>
  );
}

export function DataCluster3D({ className }: { className?: string }) {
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
          camera={{ position: [0, 0, 7.6], fov: 48 }}
          gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
          style={{ pointerEvents: "none" }}
        >
          <DataClusterScene isLight={isLight} pointerRef={pointerRef} />
        </Canvas>
      </ThreeErrorBoundary>
    </div>
  );
}

export default DataCluster3D;
