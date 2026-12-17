'use client';

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

function AstrolabeAssembly({
  pointerRef,
  reducedMotion,
  palette,
}: {
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
  palette: { accent: string; warm: string; hairline: string };
}) {
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    if (!groupRef.current) return;
    const targetX = reducedMotion ? 0 : pointerRef.current.y * 0.25;
    const targetY = reducedMotion ? 0 : pointerRef.current.x * 0.35;

    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      targetX,
      0.06
    );
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      targetY,
      0.06
    );

    if (reducedMotion) return;

    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += delta * 0.14;
      outerRingRef.current.rotation.x =
        Math.PI / 3 + Math.sin(state.clock.elapsedTime * 0.4) * 0.08;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.y -= delta * 0.22;
      innerRingRef.current.rotation.z += delta * 0.08;
    }
    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 0.18;
      coreRef.current.rotation.x += delta * 0.1;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Outer precision orbital ring */}
      <mesh ref={outerRingRef} rotation={[Math.PI / 3, 0.2, 0]}>
        <torusGeometry args={[2.05, 0.014, 10, 64]} />
        <meshStandardMaterial
          color={palette.accent}
          emissive={palette.accent}
          emissiveIntensity={0.45}
          metalness={0.6}
          roughness={0.25}
        />
      </mesh>

      {/* Secondary brass meridian ring */}
      <mesh ref={innerRingRef} rotation={[-Math.PI / 4, 0.4, 0.2]}>
        <torusGeometry args={[1.55, 0.01, 8, 56]} />
        <meshStandardMaterial
          color={palette.warm}
          emissive={palette.warm}
          emissiveIntensity={0.25}
          metalness={0.7}
          roughness={0.3}
        />
      </mesh>

      {/* Equatorial hairline ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.18, 0.008, 8, 64]} />
        <meshBasicMaterial color={palette.hairline} transparent opacity={0.28} />
      </mesh>

      {/* Architectural wireframe icosahedron core */}
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[0.92, 1]} />
        <meshStandardMaterial
          color={palette.hairline}
          wireframe
          transparent
          opacity={0.45}
          metalness={0.4}
          roughness={0.4}
        />
      </mesh>

      {/* Inner luminous octahedron */}
      <mesh>
        <octahedronGeometry args={[0.42, 0]} />
        <meshStandardMaterial
          color={palette.accent}
          emissive={palette.accent}
          emissiveIntensity={0.8}
          metalness={0.3}
          roughness={0.2}
          transparent
          opacity={0.75}
        />
      </mesh>
    </group>
  );
}

export default function HarmonicAstrolabeCanvas({
  reducedMotion,
  palette,
}: {
  reducedMotion: boolean;
  palette: { accent: string; warm: string; hairline: string };
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full"
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        pointerRef.current.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      }}
      onPointerLeave={() => {
        pointerRef.current = { x: 0, y: 0 };
      }}
      aria-hidden="true"
    >
      <Canvas
        dpr={[1, 1.35]}
        camera={{ position: [0, 0, 5.4], fov: 42 }}
        frameloop={isVisible ? "always" : "demand"}
        gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      >
        <ambientLight intensity={0.45} />
        <pointLight position={[4, 4, 4]} intensity={2.2} color={palette.accent} />
        <pointLight position={[-4, -3, 2]} intensity={1.1} color={palette.warm} />
        <AstrolabeAssembly
          pointerRef={pointerRef}
          reducedMotion={reducedMotion}
          palette={palette}
        />
      </Canvas>
    </div>
  );
}
