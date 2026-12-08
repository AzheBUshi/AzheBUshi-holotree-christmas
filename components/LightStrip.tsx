import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AudioData } from '../types';
import { TREE_HEIGHT, TREE_RADIUS_BASE } from '../constants';

interface Props {
  color1: string;
  color2: string;
  turns: number;
  audioData: AudioData;
  hidden?: boolean;
}

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uTurns;
  uniform float uBeat;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying vec2 vUv;

  void main() {
    // vUv.x 沿灯带长度方向 0..1
    float s = vUv.x * uTurns;

    // 向上流动的光脉冲：亮头 + 拖尾
    float flow = fract(s - uTime * 0.45);
    float head = smoothstep(0.0, 0.06, flow) * (1.0 - smoothstep(0.06, 0.55, flow));

    // 灯珠颗粒感
    float bulbs = 0.5 + 0.5 * sin(s * 6.2831853 * 14.0);
    bulbs = smoothstep(0.25, 0.95, bulbs);

    float intensity = 0.55 + bulbs * 0.45 + head * 2.2 + uBeat * 1.1;

    vec3 col = mix(uColorA, uColorB, 0.5 + 0.5 * sin(s * 1.5707963 + uTime * 0.6));
    gl_FragColor = vec4(col * intensity, 1.0);
  }
`;

const LightStrip: React.FC<Props> = ({ color1, color2, turns, audioData, hidden = false }) => {
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const blend = useRef(1);

  const geometry = useMemo(() => {
    const points: THREE.Vector3[] = [];
    const segments = 600;
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const y = t * TREE_HEIGHT - TREE_HEIGHT / 2;
      // 贴合树冠圆锥轮廓，略向外偏移
      const radius = (1 - t) * TREE_RADIUS_BASE * 1.08 + 0.12;
      const angle = t * turns * Math.PI * 2;
      points.push(new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius));
    }
    const curve = new THREE.CatmullRomCurve3(points);
    return new THREE.TubeGeometry(curve, 900, 0.055, 8, false);
  }, [turns]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uTurns: { value: turns },
      uBeat: { value: 0 },
      uColorA: { value: new THREE.Color(color1) },
      uColorB: { value: new THREE.Color(color2) },
    }),
    []
  );

  useFrame((state, delta) => {
    const m = materialRef.current;
    if (!m) return;
    // 文字形态下平滑收起
    blend.current += ((hidden ? 0 : 1) - blend.current) * Math.min(1, delta * 6);
    if (meshRef.current) {
      const k = blend.current;
      meshRef.current.scale.set(k, k, k);
      meshRef.current.visible = k > 0.01;
    }
    m.uniforms.uTime.value = state.clock.getElapsedTime();
    m.uniforms.uTurns.value = turns;
    m.uniforms.uBeat.value = audioData.averageFrequency / 255;
    m.uniforms.uColorA.value.set(color1);
    m.uniforms.uColorB.value.set(color2);
  });

  return (
    <mesh ref={meshRef} geometry={geometry}>
      <shaderMaterial
        ref={materialRef}
        vertexShader={VERT}
        fragmentShader={FRAG}
        uniforms={uniforms}
        toneMapped={false}
      />
    </mesh>
  );
};

export default LightStrip;
