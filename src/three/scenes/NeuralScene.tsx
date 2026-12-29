"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { motionClock } from "../clock";

export function NeuralScene() {
  const rootRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);

  const { nodes, lineGeo } = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const count = 34;
    // Deterministic golden-spiral spherical lattice
    for (let i = 0; i < count; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 1.65 + (i % 3) * 0.35;
      pts.push(
        new THREE.Vector3(
          r * Math.sin(phi) * Math.cos(theta),
          r * Math.cos(phi),
          r * Math.sin(phi) * Math.sin(theta)
        )
      );
    }

    const linePositions: number[] = [];
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        if (pts[i].distanceTo(pts[j]) < 1.55) {
          linePositions.push(pts[i].x, pts[i].y, pts[i].z, pts[j].x, pts[j].y, pts[j].z);
        }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(linePositions, 3));
    return { nodes: pts, lineGeo: geo };
  }, []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = motionClock.elapsed;
    if (rootRef.current) {
      rootRef.current.rotation.y += dt * 0.22;
      rootRef.current.rotation.x = motionClock.pointerY * 0.22 + Math.sin(t * 0.3) * 0.1;
      rootRef.current.rotation.z = motionClock.pointerX * 0.14;
      rootRef.current.position.y = Math.sin(t * 0.9) * 0.18 - motionClock.scrollProgress * 0.9;
    }
    if (coreRef.current) {
      coreRef.current.rotation.y -= dt * 0.5;
      const s = 1 + Math.sin(t * 2.2) * 0.06;
      coreRef.current.scale.setScalar(s);
    }
  });

  return (
    <group ref={rootRef} position={[2.1, 0, -1.5]}>
      {/* Central AI brain core */}
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[0.78, 1]} />
        <meshStandardMaterial
          color="#0033A8"
          emissive="#006BFF"
          emissiveIntensity={1.2}
          wireframe
        />
      </mesh>

      <mesh>
        <octahedronGeometry args={[0.45, 0]} />
        <meshStandardMaterial
          color="#00D4FF"
          emissive="#00D4FF"
          emissiveIntensity={2.1}
          metalness={0.8}
          roughness={0.15}
          toneMapped={false}
        />
      </mesh>

      {/* Synaptic filaments */}
      <lineSegments geometry={lineGeo}>
        <lineBasicMaterial color="#00D4FF" transparent opacity={0.35} />
      </lineSegments>

      {/* Synaptic nodes */}
      {nodes.map((p, idx) => (
        <mesh key={idx} position={[p.x, p.y, p.z]}>
          <sphereGeometry args={[idx % 5 === 0 ? 0.095 : 0.055, 12, 12]} />
          <meshStandardMaterial
            color={idx % 5 === 0 ? "#FFA800" : "#00D4FF"}
            emissive={idx % 5 === 0 ? "#FF5A00" : "#00D4FF"}
            emissiveIntensity={2.0}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}
