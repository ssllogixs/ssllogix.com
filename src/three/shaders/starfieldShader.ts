import * as THREE from "three";

export const starfieldVertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute vec3 aColor;
  uniform float uTime;
  uniform float uWarp;
  uniform float uScroll;
  uniform float uPixelRatio;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec3 pos = position;
    // Continuous subtle forward drift + hyperspace warp surge on route changes
    float speed = 0.6 + uWarp * 28.0;
    pos.z = mod(pos.z + uTime * speed + uScroll * 0.012, 80.0) - 55.0;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float dist = max(1.0, -mvPosition.z);
    float twinkle = 0.68 + 0.32 * sin(uTime * 1.8 + aPhase);
    gl_PointSize = aSize * uPixelRatio * (180.0 / dist) * (1.0 + uWarp * 1.4);

    vColor = aColor;
    vAlpha = twinkle * smoothstep(-55.0, -35.0, pos.z) * smoothstep(25.0, 2.0, pos.z);
  }
`;

export const starfieldFragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float glow = pow(1.0 - d * 2.0, 2.2);
    gl_FragColor = vec4(vColor, glow * vAlpha);
  }
`;

export function createStarfieldMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: starfieldVertexShader,
    fragmentShader: starfieldFragmentShader,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uWarp: { value: 0 },
      uScroll: { value: 0 },
      uPixelRatio: { value: 1 },
    },
  });
}
