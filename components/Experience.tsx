import React, { useState, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, Environment, Lightformer } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import ParticleTree from './ParticleTree';
import PhotoGallery from './PhotoGallery';
import Ornaments from './Ornaments';
import LightStrip from './LightStrip';
import ErrorBoundary from './ErrorBoundary';
import { AppMode, AudioData, HandData, Gesture, SceneConfig } from '../types';
import * as THREE from 'three';

interface Props {
  mode: AppMode;
  audioData: AudioData;
  handData: HandData;
  config: SceneConfig;
  images: string[];
  textMode: boolean;
}

const SceneContent: React.FC<Props & { setHovered: (h: boolean) => void }> = ({ mode, audioData, handData, setHovered, config, images, textMode }) => {
    const rotationGroup = useRef<THREE.Group>(null);

    useFrame((state, delta) => {
        if (rotationGroup.current && mode === AppMode.TREE && !textMode) {
             rotationGroup.current.rotation.y += delta * 0.1;
        }
    });

    return (
        <group ref={rotationGroup}>
            <ParticleTree
                mode={mode}
                audioData={audioData}
                handData={handData}
                count={config.particleCount}
                color1={config.particleColor1}
                color2={config.particleColor2}
                textMode={textMode}
            />
            <Ornaments
                mode={mode}
                audioData={audioData}
                handData={handData}
                boxCount={config.boxCount}
                bellCount={config.bellCount}
                boxColor1={config.boxColor1}
                boxColor2={config.boxColor2}
                bellColor={config.bellColor}
                textMode={textMode}
            />
            <LightStrip
                color1={config.stripColor1}
                color2={config.stripColor2}
                turns={config.stripTurns}
                audioData={audioData}
                hidden={textMode}
            />
            <PhotoGallery handData={handData} setHovered={setHovered} images={images} textMode={textMode} />
        </group>
    )
}

const Experience: React.FC<Props> = ({ mode, audioData, handData, config, images, textMode }) => {
  const [hovered, setHovered] = useState(false);

  const cursorX = (handData.x * 2) - 1;
  const cursorY = -(handData.y * 2) + 1;

  return (
    <div className="w-full h-screen bg-black relative">
        <Canvas
            camera={{ position: [0, 0, 27], fov: 45 }}
            gl={{ antialias: false, toneMapping: THREE.ReinhardToneMapping, toneMappingExposure: 1.15 }}
            dpr={[1, 2]}
        >
            <color attach="background" args={['#030d08']} />
            <fog attach="fog" args={['#030d08', 14, 55]} />

            <ambientLight intensity={0.6} />

            {/* Locally generated environment (no HDR download) with fallback */}
            <ErrorBoundary fallback={<directionalLight position={[10, 10, 5]} intensity={2} />}>
                <Environment resolution={256} frames={1}>
                    <color attach="background" args={['#0a1a12']} />
                    <Lightformer form="rect" intensity={2.4} position={[0, 6, -6]} scale={[12, 4, 1]} color="#ffe9b8" />
                    <Lightformer form="rect" intensity={2.2} position={[-6, 2, 4]} rotation-y={Math.PI / 2} scale={[10, 4, 1]} color="#ff8a7a" />
                    <Lightformer form="rect" intensity={2.2} position={[6, 2, 4]} rotation-y={-Math.PI / 2} scale={[10, 4, 1]} color="#fff4d6" />
                    <Lightformer form="ring" intensity={3.5} position={[0, 8, 0]} rotation-x={Math.PI / 2} scale={6} color="#fff2cc" />
                    <Lightformer form="rect" intensity={1.1} position={[0, -8, 0]} rotation-x={-Math.PI / 2} scale={[20, 20, 1]} color="#1c3a2a" />
                </Environment>
            </ErrorBoundary>

            <group rotation={[0, -Math.PI / 4, 0]}>
                <SceneContent mode={mode} audioData={audioData} handData={handData} setHovered={setHovered} config={config} images={images} textMode={textMode} />
            </group>

            <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />

            {/* Post Processing */}
            <EffectComposer enableNormalPass={false}>
                <Bloom luminanceThreshold={0.35} mipmapBlur intensity={0.85} radius={0.7} />
                <Vignette eskil={false} offset={0.15} darkness={0.95} />
            </EffectComposer>

            <OrbitControls
                enableZoom={true}
                enablePan={false}
                enableRotate={true}
                maxDistance={55}
                minDistance={5}
                autoRotate={false}
            />

            {/* 3D Cursor Helper */}
            {handData.isPresent && (
                <mesh position={[cursorX * 10, cursorY * 10, 5]}>
                    <ringGeometry args={[0.1, 0.12, 32]} />
                    <meshBasicMaterial color={handData.gesture === Gesture.PINCH ? "#ff4d6d" : "#ffd76a"} />
                </mesh>
            )}

        </Canvas>
    </div>
  );
};

export default Experience;
