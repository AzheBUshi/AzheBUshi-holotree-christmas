import React, { useMemo, useRef, useLayoutEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AppMode, AudioData, Gesture, HandData } from '../types';
import { TREE_HEIGHT, TREE_RADIUS_BASE, PARTICLE_SIZE } from '../constants';
import { sampleTextPoints, textPalette } from '../textSampler';

interface Props {
  mode: AppMode;
  audioData: AudioData;
  handData?: HandData;
  count: number;
  color1: string;
  color2: string;
  textMode: boolean;
}

const ParticleTree: React.FC<Props> = ({ mode, audioData, handData, count, color1, color2, textMode }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const lightRef = useRef<THREE.PointLight>(null);
  const starRef = useRef<THREE.Mesh>(null);
  const starBlend = useRef(1);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  // 有棱角的五角星：十个轮廓点 + 前后两个尖顶，形成海星状的脊线
  const starGeometry = useMemo(() => {
    const outer = 0.95;
    const inner = 0.4;
    const depth = 0.32;
    const ring: [number, number][] = [];
    for (let i = 0; i < 10; i++) {
      const radius = i % 2 === 0 ? outer : inner;
      const angle = (i / 10) * Math.PI * 2 + Math.PI / 2;
      ring.push([Math.cos(angle) * radius, Math.sin(angle) * radius]);
    }
    const verts: number[] = [];
    for (let i = 0; i < 10; i++) {
      const [x1, y1] = ring[i];
      const [x2, y2] = ring[(i + 1) % 10];
      verts.push(0, 0, depth, x1, y1, 0, x2, y2, 0);   // 正面
      verts.push(0, 0, -depth, x2, y2, 0, x1, y1, 0);  // 背面
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    g.computeVertexNormals();
    return g;
  }, []);

  const positions = useMemo(() => {
    const tree = new Float32Array(count * 3);
    const random = new Float32Array(count * 3);
    const explosion = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const baseColor = new THREE.Color(color1);
    const secColor = new THREE.Color(color2);
    const deepColor = baseColor.clone().multiplyScalar(0.45);

    for (let i = 0; i < count; i++) {
      // TREE FORM: 圆锥树冠。高度按侧面积分布（底部更密），半径偏向表层（看起来更饱满）
      const ratio = 0.55 * Math.random() + 0.45 * (1 - Math.sqrt(1 - Math.random()));
      const h = (ratio * TREE_HEIGHT) - (TREE_HEIGHT / 2);
      const maxR = (1 - ratio) * TREE_RADIUS_BASE;
      const r = maxR * Math.pow(Math.random(), 0.55);
      const angle = Math.random() * Math.PI * 2;

      tree[i * 3] = Math.cos(angle) * r;
      tree[i * 3 + 1] = h;
      tree[i * 3 + 2] = Math.sin(angle) * r;

      // RANDOM FORM: Cube Cloud
      random[i * 3] = (Math.random() - 0.5) * 25;
      random[i * 3 + 1] = (Math.random() - 0.5) * 20;
      random[i * 3 + 2] = (Math.random() - 0.5) * 20;

      // EXPLOSION VECTORS (Normalized direction)
      const ex = (Math.random() - 0.5) * 2;
      const ey = (Math.random() - 0.5) * 2;
      const ez = (Math.random() - 0.5) * 2;
      const len = Math.sqrt(ex * ex + ey * ey + ez * ez) || 1;
      explosion[i * 3] = ex / len;
      explosion[i * 3 + 1] = ey / len;
      explosion[i * 3 + 2] = ez / len;

      // Color: mostly foliage green with depth variation, ~14% warm accents
      const roll = Math.random();
      let c: THREE.Color;
      if (roll > 0.86) {
        c = secColor; // 金色点缀
      } else if (roll > 0.72) {
        c = baseColor.clone().lerp(secColor, 0.35);
      } else {
        c = deepColor.clone().lerp(baseColor, Math.random());
      }
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    return { tree, random, explosion, colors };
  }, [count, color1, color2]);

  // 文字形态目标点（只算一次）
  const textPositions = useMemo(() => sampleTextPoints(count), [count]);

  const currentPositions = useRef(new Float32Array(positions.tree));

  useLayoutEffect(() => {
    currentPositions.current = new Float32Array(positions.tree);
  }, [count, positions]);

  useLayoutEffect(() => {
    if (meshRef.current) {
      for (let i = 0; i < count; i++) {
        const c = textMode
          ? textPalette(i)
          : new THREE.Color(
              positions.colors[i * 3],
              positions.colors[i * 3 + 1],
              positions.colors[i * 3 + 2]
            );
        meshRef.current.setColorAt(i, c);
      }
      meshRef.current.instanceColor!.needsUpdate = true;
    }
  }, [positions, count, textMode]);

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    const t = state.clock.getElapsedTime();
    const beat = audioData.averageFrequency / 255;

    // Pulse Light — warm white, gentle
    if (lightRef.current) {
      lightRef.current.intensity = 3 + beat * 12;
    }

    // Star breathing
    if (starRef.current) {
      starBlend.current += ((textMode ? 0 : 1) - starBlend.current) * Math.min(1, delta * 5);
      const s = (1 + Math.sin(t * 2) * 0.06 + beat * 0.25) * starBlend.current;
      starRef.current.scale.set(s, s, s);
      starRef.current.visible = starBlend.current > 0.01;
      // 星星是树的一部分：跟随树体一起自转，只叠一点自身的小幅摆动
      starRef.current.rotation.set(0, 0, Math.sin(t * 0.9) * 0.12);
    }

    const isShattering = handData?.gesture === Gesture.OPEN || handData?.gesture === Gesture.PINCH;
    const diffusionCoef = 10;

    for (let i = 0; i < count; i++) {
      const ix = i * 3;
      const iy = i * 3 + 1;
      const iz = i * 3 + 2;

      let targetX: number, targetY: number, targetZ: number;
      if (textMode) {
        targetX = textPositions[ix];
        targetY = textPositions[iy];
        targetZ = textPositions[iz];
      } else {
        targetX = mode === AppMode.TREE ? positions.tree[ix] : positions.random[ix];
        targetY = mode === AppMode.TREE ? positions.tree[iy] : positions.random[iy];
        targetZ = mode === AppMode.TREE ? positions.tree[iz] : positions.random[iz];
      }

      if (isShattering) {
        const explosionScale = 1.0 + (beat * 0.5);
        targetX += positions.explosion[ix] * diffusionCoef * explosionScale;
        targetY += positions.explosion[iy] * diffusionCoef * explosionScale;
        targetZ += positions.explosion[iz] * diffusionCoef * explosionScale;
      }

      const speed = isShattering ? 4 * delta : 2 * delta;

      currentPositions.current[ix] += (targetX - currentPositions.current[ix]) * speed;
      currentPositions.current[iy] += (targetY - currentPositions.current[iy]) * speed;
      currentPositions.current[iz] += (targetZ - currentPositions.current[iz]) * speed;

      dummy.position.set(
        currentPositions.current[ix],
        currentPositions.current[iy],
        currentPositions.current[iz]
      );

      if (mode === AppMode.FLOAT && !isShattering && !textMode) {
        dummy.position.y += Math.sin(t + i) * 0.02;
        dummy.position.x += Math.cos(t * 0.5 + i) * 0.02;
      }

      // Accent particles are slightly larger; beat pulses every 10th
      const isAccent = i % 7 === 0;
      const particleScale =
        PARTICLE_SIZE *
        (isAccent ? 1.35 : 1) *
        (1 + (mode === AppMode.TREE && i % 10 === 0 ? beat * 3 : 0));
      dummy.scale.set(particleScale, particleScale, particleScale);

      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      {/* Warm light at the top */}
      <pointLight ref={lightRef} position={[0, TREE_HEIGHT / 2 + 1, 0]} distance={26} decay={2} color="#fff1cc" />

      {/* The Star */}
      <mesh ref={starRef} geometry={starGeometry} position={[0, TREE_HEIGHT / 2 + 0.7, 0]}>
        <meshStandardMaterial
          color="#ffd76a"
          emissive="#ffb52e"
          emissiveIntensity={1.35}
          metalness={0.55}
          roughness={0.28}
          flatShading
          toneMapped={false}
        />
      </mesh>

      <instancedMesh key={count} ref={meshRef} args={[undefined, undefined, count]}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshBasicMaterial toneMapped={false} transparent opacity={0.92} />
      </instancedMesh>
    </group>
  );
};

export default ParticleTree;
