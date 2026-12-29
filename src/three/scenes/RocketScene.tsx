"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { motionClock } from "../clock";

export function RocketScene() {
  const groupRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const flameRef = useRef<THREE.Mesh>(null);

  const finAngles = useMemo(() => [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3], []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = motionClock.elapsed;
    const boost = motionClock.rocketBoost;

    if (groupRef.current) {
      groupRef.current.rotation.y += dt * (0.35 + boost * 1.8);
      groupRef.current.rotation.z = -0.26 + motionClock.pointerX * 0.14;
      groupRef.current.rotation.x = 0.12 + motionClock.pointerY * 0.1;
      groupRef.current.position.y =
        Math.sin(t * 1.2) * 0.25 + boost * 2.4 - motionClock.scrollProgress * 1.2;
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += dt * 0.55;
      ring1Ref.current.rotation.x = Math.PI / 2.4 + Math.sin(t * 0.6) * 0.12;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z -= dt * 0.4;
      ring2Ref.current.rotation.y = Math.cos(t * 0.5) * 0.3;
    }
    if (flameRef.current) {
      const pulse = 1 + Math.sin(t * 22) * 0.14 + boost * 1.6;
      flameRef.current.scale.set(1 + boost * 0.35, pulse, 1 + boost * 0.35);
    }
  });

  return (
    <group position={[2.2, 0.1, -1.5]} scale={1.15}>
      <group ref={groupRef}>
        {/* Sleek fuselages */}
        <mesh position={[0, 0.2, 0]}>
          <cylinderGeometry args={[0.36, 0.52, 2.2, 32]} />
          <meshStandardMaterial
            color="#0B1A42"
            metalness={0.85}
            roughness={0.18}
            emissive="#0033A8"
            emissiveIntensity={0.35}
          />
        </mesh>

        {/* Nose cone */}
        <mesh position={[0, 1.75, 0]}>
          <coneGeometry args={[0.36, 0.95, 32]} />
          <meshStandardMaterial
            color="#F4F7FC"
            metalness={0.7}
            roughness={0.2}
            emissive="#00D4FF"
            emissiveIntensity={0.25}
          />
        </mesh>

        {/* Illuminated cockpit ring */}
        <mesh position={[0, 0.85, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.41, 0.045, 16, 48]} />
          <meshStandardMaterial
            color="#00D4FF"
            emissive="#00D4FF"
            emissiveIntensity={2.2}
            toneMapped={false}
          />
        </mesh>

        {/* Secondary accent band */}
        <mesh position={[0, -0.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.5, 0.035, 16, 48]} />
          <meshStandardMaterial
            color="#FF5A00"
            emissive="#FF5A00"
            emissiveIntensity={2.0}
            toneMapped={false}
          />
        </mesh>

        {/* 3 architectural fins */}
        {finAngles.map((angle, i) => (
          <group key={i} rotation={[0, angle, 0]}>
            <mesh position={[0.58, -0.65, 0]} rotation={[0, 0, -0.25]}>
              <boxGeometry args={[0.42, 0.85, 0.08]} />
              <meshStandardMaterial
                color="#006BFF"
                metalness={0.75}
                roughness={0.22}
                emissive="#0033A8"
                emissiveIntensity={0.5}
              />
            </mesh>
          </group>
        ))}

        {/* Thruster bell */}
        <mesh position={[0, -1.08, 0]}>
          <cylinderGeometry args={[0.3, 0.44, 0.36, 24]} />
          <meshStandardMaterial color="#172554" metalness={0.9} roughness={0.2} />
        </mesh>

        {/* Plasma plume */}
        <mesh ref={flameRef} position={[0, -1.78, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.32, 1.25, 24]} />
          <meshStandardMaterial
            color="#FFA800"
            emissive="#FF5A00"
            emissiveIntensity={2.8}
            transparent
            opacity={0.9}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Orbital gyro rings */}
      <mesh ref={ring1Ref}>
        <torusGeometry args={[2.1, 0.018, 12, 96]} />
        <meshStandardMaterial
          color="#00D4FF"
          emissive="#00D4FF"
          emissiveIntensity={1.6}
          transparent
          opacity={0.65}
          toneMapped={false}
        />
      </mesh>
      <mesh ref={ring2Ref} rotation={[1.1, 0.5, 0]}>
        <torusGeometry args={[2.55, 0.012, 12, 96]} />
        <meshStandardMaterial
          color="#FF5A00"
          emissive="#FFA800"
          emissiveIntensity={1.4}
          transparent
          opacity={0.48}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}
