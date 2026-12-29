"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { motionClock, useMotionStore } from "./clock";
import { createStarfieldMaterial } from "./shaders/starfieldShader";
import { RocketScene } from "./scenes/RocketScene";
import { NeuralScene } from "./scenes/NeuralScene";
import { GrowthScene } from "./scenes/GrowthScene";
import { ShieldScene } from "./scenes/ShieldScene";
import { PrismScene } from "./scenes/PrismScene";

interface SceneDirectorProps {
  isMobile: boolean;
}

export function SceneDirector({ isMobile }: SceneDirectorProps) {
  const activeScene = useMotionStore((s) => s.activeScene);
  const warpPulse = useMotionStore((s) => s.warpPulse);
  const rocketLaunchPulse = useMotionStore((s) => s.rocketLaunchPulse);
  const { gl, camera } = useThree();

  const lastCssWrite = useRef(0);

  const starCount = isMobile ? 420 : 1250;

  const { starGeo, starMat } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(starCount * 3);
    const sizes = new Float32Array(starCount);
    const phases = new Float32Array(starCount);
    const colors = new Float32Array(starCount * 3);

    const palette = [
      new THREE.Color("#F4F7FC"),
      new THREE.Color("#00D4FF"),
      new THREE.Color("#006BFF"),
      new THREE.Color("#FFA800"),
    ];

    for (let i = 0; i < starCount; i++) {
      // Deterministic pseudo-random distribution
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233) * 43758.5453;
      const s3 = Math.sin(i * 39.425) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      const r3 = s3 - Math.floor(s3);

      positions[i * 3] = (r1 - 0.5) * 48;
      positions[i * 3 + 1] = (r2 - 0.5) * 28;
      positions[i * 3 + 2] = r3 * 80 - 55;

      sizes[i] = 0.7 + (i % 7) * 0.25;
      phases[i] = r1 * Math.PI * 2;

      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
    geo.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));

    return { starGeo: geo, starMat: createStarfieldMaterial() };
  }, [starCount]);

  // Single authoritative clock loop (useFrame) synchronizing Three.js + Lenis + CSS vars
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    motionClock.elapsed = state.clock.getElapsedTime();

    // Smooth pointer damping
    motionClock.pointerX = THREE.MathUtils.lerp(
      motionClock.pointerX,
      motionClock.targetPointerX,
      dt * 5.5
    );
    motionClock.pointerY = THREE.MathUtils.lerp(
      motionClock.pointerY,
      motionClock.targetPointerY,
      dt * 5.5
    );

    // Decay warp pulse over ~850ms
    const warpAge = warpPulse ? (Date.now() - warpPulse) / 850 : 2;
    const targetWarp = warpAge < 1 ? Math.sin(warpAge * Math.PI) : 0;
    motionClock.warpIntensity = THREE.MathUtils.lerp(motionClock.warpIntensity, targetWarp, dt * 10);

    // Decay rocket launch celebration pulse over ~2.2s
    const launchAge = rocketLaunchPulse ? (Date.now() - rocketLaunchPulse) / 2200 : 2;
    const targetBoost = launchAge < 1 ? Math.sin(launchAge * Math.PI) : 0;
    motionClock.rocketBoost = THREE.MathUtils.lerp(motionClock.rocketBoost, targetBoost, dt * 6);

    // Subtle luxury camera parallax
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, motionClock.pointerX * 0.45, dt * 3);
    camera.position.y = THREE.MathUtils.lerp(
      camera.position.y,
      -motionClock.pointerY * 0.3,
      dt * 3
    );
    camera.lookAt(0.4, 0, -1.5);

    // Update shader uniforms
    starMat.uniforms.uTime.value = motionClock.elapsed;
    starMat.uniforms.uWarp.value = motionClock.warpIntensity;
    starMat.uniforms.uScroll.value = motionClock.scrollY;
    starMat.uniforms.uPixelRatio.value = gl.getPixelRatio();

    // Sync CSS variables at ~30-60Hz without layout thrash
    const now = performance.now();
    if (now - lastCssWrite.current > 24 && typeof document !== "undefined") {
      lastCssWrite.current = now;
      const root = document.documentElement.style;
      root.setProperty("--scroll-y", motionClock.scrollY.toFixed(1));
      root.setProperty("--scroll-progress", motionClock.scrollProgress.toFixed(4));
      root.setProperty("--pointer-x", motionClock.pointerX.toFixed(3));
      root.setProperty("--pointer-y", motionClock.pointerY.toFixed(3));
      root.setProperty("--warp-intensity", motionClock.warpIntensity.toFixed(3));
      root.setProperty("--clock-t", motionClock.elapsed.toFixed(2));
    }
  });

  return (
    <>
      <color attach="background" args={["#050D26"]} />
      <fog attach="fog" args={["#050D26", 12, 42]} />

      <ambientLight intensity={0.45} color="#B8D4FF" />
      <directionalLight position={[6, 8, 6]} intensity={1.8} color="#00D4FF" />
      <pointLight position={[-4, -3, 3]} intensity={1.6} color="#FF5A00" />
      <pointLight position={[4, 3, -3]} intensity={1.4} color="#006BFF" />

      {/* Persistent starfield with warp shader */}
      <points geometry={starGeo} material={starMat} />

      {/* Active procedural scene */}
      {activeScene === "rocket" && <RocketScene />}
      {activeScene === "neural" && <NeuralScene />}
      {activeScene === "growth" && <GrowthScene />}
      {activeScene === "shield" && <ShieldScene />}
      {activeScene === "prism" && <PrismScene />}
    </>
  );
}
