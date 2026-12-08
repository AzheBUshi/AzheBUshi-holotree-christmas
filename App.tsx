import React, { useState, Suspense, useEffect, useCallback } from 'react';
import { AppMode, Gesture, HandData, AudioData, SceneConfig } from './types';
import Experience from './components/Experience';
import UIOverlay from './components/UIOverlay';
import AudioHandler from './components/AudioHandler';
import { PARTICLE_COUNT, COLOR_PALETTE, GALLERY_IMAGES } from './constants';
import { createJingleBellsUrl } from './synthAudio';

const DEFAULT_AUDIO_NAME = '铃儿响叮当（内置合成）';

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>(AppMode.TREE);
  const [isPlaying, setIsPlaying] = useState(false);
  const [textMode, setTextMode] = useState(false);
  const [galleryImages, setGalleryImages] = useState<string[]>(GALLERY_IMAGES);

  // Audio State — default track is synthesized locally (no network)
  const [audioUrl, setAudioUrl] = useState<string>('');
  const [audioName, setAudioName] = useState<string>(DEFAULT_AUDIO_NAME);

  // Scene Configuration State
  const [config, setConfig] = useState<SceneConfig>({
    particleCount: PARTICLE_COUNT,
    boxCount: 170,
    bellCount: 180,
    particleColor1: COLOR_PALETTE.primary,
    particleColor2: COLOR_PALETTE.secondary,
    boxColor1: '#d92b3a',
    boxColor2: '#f2c14e',
    bellColor: '#ffd76a',
    stripColor1: '#ffcf5a',
    stripColor2: '#ff5a6e',
    stripTurns: 6
  });

  // Lifted state for audio and pointer to share between Canvas and UI
  const [handData, setHandData] = useState<HandData>({
    x: 0.5,
    y: 0.5,
    gesture: Gesture.IDLE,
    isPresent: false
  });

  const [audioData, setAudioData] = useState<AudioData>({
    averageFrequency: 0,
    frequencyData: new Uint8Array(0)
  });

  // Build the built-in track lazily so the page loads fast
  useEffect(() => {
    setAudioUrl(createJingleBellsUrl());
  }, []);

  const handlePointer = useCallback((clientX: number, clientY: number, gesture: Gesture) => {
    setHandData({
      x: clientX / window.innerWidth,
      y: clientY / window.innerHeight,
      gesture,
      isPresent: true
    });
  }, []);

  // Space bar = OPEN (shatter)
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        setHandData(prev => ({ ...prev, gesture: Gesture.OPEN }));
      }
    };
    const up = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setHandData(prev => ({ ...prev, gesture: prev.isPresent ? Gesture.HOVER : Gesture.IDLE }));
      }
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
        const newImages = Array.from(e.target.files).map(file => URL.createObjectURL(file));
        setGalleryImages(prev => [...prev, ...newImages]);
    }
  };

  const handleRemoveImage = (indexToRemove: number) => {
    setGalleryImages(prev => prev.filter((_, index) => index !== indexToRemove));
  };

  const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
        const file = e.target.files[0];
        setAudioUrl(URL.createObjectURL(file));
        setAudioName(file.name);
        setIsPlaying(true);
    }
  };

  return (
    <div
        className="w-full h-screen bg-black text-white overflow-hidden relative"
        onMouseMove={(e) => handlePointer(e.clientX, e.clientY, e.buttons > 0 ? Gesture.PINCH : Gesture.HOVER)}
        onMouseLeave={() => setHandData(prev => ({ ...prev, isPresent: false, gesture: Gesture.IDLE }))}
        onMouseDown={(e) => handlePointer(e.clientX, e.clientY, Gesture.PINCH)}
        onMouseUp={(e) => handlePointer(e.clientX, e.clientY, Gesture.HOVER)}
        onTouchStart={(e) => { const t = e.touches[0]; handlePointer(t.clientX, t.clientY, Gesture.PINCH); }}
        onTouchMove={(e) => { const t = e.touches[0]; handlePointer(t.clientX, t.clientY, Gesture.PINCH); }}
        onTouchEnd={() => setHandData(prev => ({ ...prev, isPresent: false, gesture: Gesture.IDLE }))}
    >

      <UIOverlay
        mode={mode}
        setMode={setMode}
        gesture={handData.gesture}
        isPlaying={isPlaying}
        setIsPlaying={setIsPlaying}
        handData={handData}
        config={config}
        setConfig={setConfig}
        onImageUpload={handleImageUpload}
        galleryImages={galleryImages}
        onRemoveImage={handleRemoveImage}
        audioName={audioName}
        onAudioUpload={handleAudioUpload}
        textMode={textMode}
        setTextMode={setTextMode}
      />

      <AudioHandler
        isPlaying={isPlaying}
        audioUrl={audioUrl}
        onAudioUpdate={setAudioData}
      />

      <Suspense fallback={
        <div className="absolute inset-0 flex items-center justify-center text-cyan-500 font-mono animate-pulse">
            正在生成全息圣诞树…
        </div>
      }>
        <Experience
            mode={mode}
            audioData={audioData}
            handData={handData}
            config={config}
            images={galleryImages}
            textMode={textMode}
        />
      </Suspense>
    </div>
  );
};

export default App;
