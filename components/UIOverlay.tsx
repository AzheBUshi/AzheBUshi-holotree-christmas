import React, { useState, useRef } from 'react';
import {
  Activity, Music, Hand, Maximize2, Minimize2, Settings, X, Upload,
  Image as ImageIcon, Trash2, Plus, Volume2, Sparkles, TreePine, Pause, Play, Type
} from 'lucide-react';
import { AppMode, Gesture, HandData, SceneConfig } from '../types';

interface Props {
  mode: AppMode;
  setMode: (mode: AppMode) => void;
  gesture: Gesture;
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
  handData: HandData;
  config: SceneConfig;
  setConfig: React.Dispatch<React.SetStateAction<SceneConfig>>;
  onImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  galleryImages: string[];
  onRemoveImage: (index: number) => void;
  audioName?: string;
  onAudioUpload?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  textMode: boolean;
  setTextMode: (v: boolean) => void;
}

const MODE_LABEL: Record<AppMode, string> = {
  [AppMode.TREE]: '圣诞树',
  [AppMode.FLOAT]: '星云漂浮',
};

const GESTURE_LABEL: Record<Gesture, string> = {
  [Gesture.IDLE]: '待机',
  [Gesture.HOVER]: '悬停',
  [Gesture.PINCH]: '捏合 · 炸开',
  [Gesture.OPEN]: '张开 · 炸开',
};

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="space-y-2.5">
    <div className="flex items-center gap-2">
      <span className="text-[11px] font-semibold tracking-[0.18em] text-amber-200/70">{title}</span>
      <span className="h-px flex-1 bg-gradient-to-r from-amber-400/25 to-transparent" />
    </div>
    {children}
  </div>
);

const Slider: React.FC<{
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
}> = ({ label, value, min, max, step, onChange }) => (
  <div className="space-y-1.5">
    <div className="flex items-baseline justify-between">
      <span className="text-xs text-stone-300">{label}</span>
      <span className="text-xs font-mono tabular-nums text-amber-300">{value}</span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(parseInt(e.target.value))}
      className="holo-range w-full"
    />
  </div>
);

const ColorField: React.FC<{ label: string; value: string; onChange: (v: string) => void }> = ({
  label, value, onChange,
}) => (
  <label className="group flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-2 py-1.5 cursor-pointer transition-colors hover:border-amber-400/40">
    <span className="relative h-5 w-5 shrink-0 overflow-hidden rounded-md ring-1 ring-white/20">
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="absolute -inset-2 h-9 w-9 cursor-pointer border-0 bg-transparent p-0"
      />
    </span>
    <span className="text-[11px] text-stone-400 group-hover:text-stone-200">{label}</span>
  </label>
);

const UIOverlay: React.FC<Props> = ({
    mode, setMode, gesture, isPlaying, setIsPlaying, handData, config, setConfig,
    onImageUpload, galleryImages, onRemoveImage, audioName, onAudioUpload, textMode, setTextMode
}) => {
  const [showSettings, setShowSettings] = useState(false);
  const [showGallery, setShowGallery] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);

  const handleConfigChange = (key: keyof SceneConfig, value: string | number) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  const isShatter = gesture === Gesture.PINCH || gesture === Gesture.OPEN;

  return (
    <div className="absolute inset-0 pointer-events-none z-10 flex flex-col justify-between p-5 sm:p-7">

      {/* ── 顶栏 ── */}
      <div className="flex justify-between items-start gap-4">

        {/* 左上：品牌 */}
        <div className="pointer-events-auto flex flex-col items-start gap-3">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-amber-400/30 bg-amber-400/10 text-amber-300">
                <TreePine size={17} />
              </span>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                <span className="bg-gradient-to-r from-amber-200 via-amber-300 to-emerald-300 bg-clip-text text-transparent">全息圣诞树</span>
              </h1>
            </div>
            <div className="mt-1.5 flex items-center gap-2 pl-0.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399] animate-pulse" />
              <span className="text-[11px] tracking-[0.2em] text-emerald-300/80">系统运行中</span>
            </div>
          </div>

          <button
            onClick={() => setShowGallery(!showGallery)}
            className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs transition-all duration-200 backdrop-blur-md ${
              showGallery
                ? 'border-amber-400/60 bg-amber-400/15 text-amber-200 shadow-[0_0_20px_rgba(251,191,36,0.2)]'
                : 'border-white/10 bg-black/30 text-stone-400 hover:border-amber-400/35 hover:text-amber-200'
            }`}
          >
            <ImageIcon size={13} />
            <span>照片墙</span>
            <span className="rounded-full bg-white/10 px-1.5 text-[10px] tabular-nums text-stone-300">{galleryImages.length}</span>
          </button>
        </div>

        {/* 右上：状态 + 设置 */}
        <div className="pointer-events-auto flex items-start gap-2">
          <div className="hidden sm:flex items-center divide-x divide-white/10 rounded-xl border border-white/10 bg-black/40 backdrop-blur-md">
            <div className="flex items-center gap-2 px-3 py-2 text-xs text-stone-300">
              <Activity size={13} className="text-emerald-400" />
              <span className="text-stone-500">形态</span>
              <span className="font-medium text-stone-100">{MODE_LABEL[mode]}</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 text-xs text-stone-300">
              <Hand size={13} className={isShatter ? 'text-rose-400' : 'text-stone-500'} />
              <span className="text-stone-500">手势</span>
              <span className={`font-medium ${isShatter ? 'text-rose-300' : 'text-stone-100'}`}>{GESTURE_LABEL[gesture]}</span>
            </div>
          </div>

          <button
            onClick={() => setShowSettings(!showSettings)}
            aria-label="设置"
            className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-all backdrop-blur-md ${
              showSettings
                ? 'border-amber-400/60 bg-amber-400/15 text-amber-200'
                : 'border-white/10 bg-black/40 text-stone-400 hover:border-amber-400/35 hover:text-amber-200'
            }`}
          >
            {showSettings ? <X size={16} /> : <Settings size={16} />}
          </button>
        </div>
      </div>

      {/* ── 照片墙面板 ── */}
      {showGallery && (
        <div className="pointer-events-auto absolute left-5 sm:left-7 top-32 z-50 w-72 rounded-2xl border border-white/10 bg-black/80 p-4 backdrop-blur-xl shadow-[0_20px_60px_rgba(0,0,0,0.7)] animate-in">
          <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2.5">
            <div className="flex items-center gap-2">
              <Sparkles size={13} className="text-amber-300" />
              <h3 className="text-xs font-semibold tracking-[0.15em] text-amber-200">照片墙</h3>
            </div>
            <span className="text-[11px] tabular-nums text-stone-500">{galleryImages.length} 张</span>
          </div>

          <div className="mb-3 grid max-h-[280px] grid-cols-4 gap-2 overflow-y-auto custom-scrollbar pr-1">
            <input type="file" ref={fileInputRef} onChange={onImageUpload} className="hidden" multiple accept="image/*" />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex aspect-square flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-white/20 bg-white/[0.03] text-stone-500 transition-colors hover:border-amber-400/50 hover:text-amber-300"
            >
              <Plus size={16} />
              <span className="text-[9px]">添加</span>
            </button>

            {galleryImages.map((img, idx) => (
              <div key={idx} className="group relative aspect-square overflow-hidden rounded-lg border border-white/10 bg-white/5">
                <img src={img} alt={`照片 ${idx + 1}`} className="h-full w-full object-cover opacity-80 transition-opacity group-hover:opacity-100" />
                <button
                  onClick={() => onRemoveImage(idx)}
                  aria-label="删除"
                  className="absolute inset-0 flex items-center justify-center bg-black/70 opacity-0 transition-opacity group-hover:opacity-100 text-rose-400 hover:text-rose-300"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>

          <p className="text-center text-[10px] text-stone-500">支持 JPG / PNG / WEBP，可多选</p>
        </div>
      )}

      {/* ── 设置面板 ── */}
      {showSettings && (
        <div className="pointer-events-auto absolute right-5 sm:right-7 top-20 z-50 w-80 max-h-[calc(100vh-9rem)] overflow-y-auto custom-scrollbar rounded-2xl border border-white/10 bg-black/80 p-5 backdrop-blur-xl shadow-[0_20px_60px_rgba(0,0,0,0.7)] animate-in">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold tracking-[0.15em] text-amber-200">场景设置</h3>
            <button onClick={() => setShowSettings(false)} className="text-stone-500 transition-colors hover:text-stone-200">
              <X size={16} />
            </button>
          </div>

          <div className="space-y-5">
            <Section title="形态切换">
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setMode(AppMode.TREE)}
                  className={`flex items-center justify-center gap-2 rounded-lg border py-2 text-xs transition-all ${
                    mode === AppMode.TREE
                      ? 'border-emerald-400/60 bg-emerald-400/15 text-emerald-200'
                      : 'border-white/10 text-stone-400 hover:border-white/25 hover:text-stone-200'
                  }`}
                >
                  <Minimize2 size={13} /> 圣诞树
                </button>
                <button
                  onClick={() => setMode(AppMode.FLOAT)}
                  className={`flex items-center justify-center gap-2 rounded-lg border py-2 text-xs transition-all ${
                    mode === AppMode.FLOAT
                      ? 'border-emerald-400/60 bg-emerald-400/15 text-emerald-200'
                      : 'border-white/10 text-stone-400 hover:border-white/25 hover:text-stone-200'
                  }`}
                >
                  <Maximize2 size={13} /> 星云漂浮
                </button>
              </div>
            </Section>

            <Section title="音乐">
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className={`flex w-full items-center justify-center gap-2 rounded-lg border py-2 text-xs transition-all ${
                  isPlaying
                    ? 'border-amber-400/60 bg-amber-400/15 text-amber-200'
                    : 'border-white/10 text-stone-300 hover:border-white/25'
                }`}
              >
                {isPlaying ? <Pause size={13} /> : <Play size={13} />}
                {isPlaying ? '暂停播放' : '播放音乐'}
              </button>

              <div className="rounded-lg border border-white/10 bg-white/[0.03] p-2.5">
                <div className="mb-2 flex items-center gap-2">
                  <Volume2 size={13} className="shrink-0 text-amber-300" />
                  <span className="truncate text-[11px] text-stone-300">{audioName || '未选择音乐'}</span>
                </div>
                <input type="file" ref={audioInputRef} onChange={onAudioUpload} className="hidden" accept="audio/*" />
                <button
                  onClick={() => audioInputRef.current?.click()}
                  className="flex w-full items-center justify-center gap-1.5 rounded-md bg-white/[0.06] py-1.5 text-[11px] text-stone-300 transition-colors hover:bg-amber-400/15 hover:text-amber-200"
                >
                  <Upload size={11} /> 上传本地音乐
                </button>
              </div>
            </Section>

            <Section title="树体粒子">
              <Slider
                label="粒子数量"
                value={config.particleCount}
                min={1000} max={12000} step={500}
                onChange={(v) => handleConfigChange('particleCount', v)}
              />
              <div className="grid grid-cols-2 gap-2">
                <ColorField label="树体主色" value={config.particleColor1} onChange={(v) => handleConfigChange('particleColor1', v)} />
                <ColorField label="点缀色" value={config.particleColor2} onChange={(v) => handleConfigChange('particleColor2', v)} />
              </div>
            </Section>

            <Section title="礼盒">
              <Slider
                label="礼盒数量"
                value={config.boxCount}
                min={0} max={1000} step={10}
                onChange={(v) => handleConfigChange('boxCount', v)}
              />
              <div className="grid grid-cols-2 gap-2">
                <ColorField label="礼盒 A" value={config.boxColor1} onChange={(v) => handleConfigChange('boxColor1', v)} />
                <ColorField label="礼盒 B" value={config.boxColor2} onChange={(v) => handleConfigChange('boxColor2', v)} />
              </div>
            </Section>

            <Section title="灯带">
              <Slider
                label="螺旋圈数"
                value={config.stripTurns}
                min={2} max={12} step={1}
                onChange={(v) => handleConfigChange('stripTurns', v)}
              />
              <div className="grid grid-cols-2 gap-2">
                <ColorField label="灯带主色" value={config.stripColor1} onChange={(v) => handleConfigChange('stripColor1', v)} />
                <ColorField label="灯带辅色" value={config.stripColor2} onChange={(v) => handleConfigChange('stripColor2', v)} />
              </div>
            </Section>

            <Section title="铃铛">
              <Slider
                label="铃铛数量"
                value={config.bellCount}
                min={0} max={1000} step={10}
                onChange={(v) => handleConfigChange('bellCount', v)}
              />
              <ColorField label="铃铛颜色" value={config.bellColor} onChange={(v) => handleConfigChange('bellColor', v)} />
            </Section>
          </div>
        </div>
      )}

      {/* ── 准星 ── */}
      {handData.isPresent && (
        <div
          className="pointer-events-none absolute transition-all duration-75 ease-out"
          style={{
            left: `${handData.x * 100}%`,
            top: `${handData.y * 100}%`,
            transform: 'translate(-50%, -50%)'
          }}
        >
          <div className={`relative flex items-center justify-center transition-all duration-200 ${
            gesture === Gesture.PINCH ? 'h-11 w-11' : gesture === Gesture.OPEN ? 'h-16 w-16' : 'h-8 w-8'
          }`}>
            <div className={`absolute inset-0 rounded-full border-2 opacity-80 ${
              gesture === Gesture.PINCH
                ? 'scale-110 border-rose-400'
                : gesture === Gesture.OPEN
                  ? 'border-dashed border-amber-300 animate-spin-slow'
                  : 'border-emerald-300/70'
            }`} />
            <div className="h-1 w-1 rounded-full bg-white" />
            {gesture === Gesture.PINCH && (
              <div className="absolute -top-6 whitespace-nowrap text-[10px] font-semibold tracking-widest text-rose-300 animate-pulse">
                已锁定
              </div>
            )}
            {gesture === Gesture.OPEN && (
              <div className="absolute -top-6 whitespace-nowrap text-[10px] font-semibold tracking-widest text-amber-300">
                炸开
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── 底栏：操作提示 + 快捷按钮 ── */}
      <div className="flex flex-col-reverse items-center gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="pointer-events-auto hidden sm:flex items-center gap-4 rounded-xl border border-white/10 bg-black/35 px-3.5 py-2 text-[11px] text-stone-400 backdrop-blur-md">
          <span className="flex items-center gap-1.5"><kbd className="rounded border border-white/15 bg-white/5 px-1.5 py-0.5 text-[10px] text-stone-300">移动鼠标</kbd>悬停</span>
          <span className="h-3 w-px bg-white/10" />
          <span className="flex items-center gap-1.5"><kbd className="rounded border border-white/15 bg-white/5 px-1.5 py-0.5 text-[10px] text-stone-300">按住左键</kbd>炸开 / 抓取照片</span>
          <span className="h-3 w-px bg-white/10" />
          <span className="flex items-center gap-1.5"><kbd className="rounded border border-white/15 bg-white/5 px-1.5 py-0.5 text-[10px] text-stone-300">空格</kbd>炸开</span>
          <span className="h-3 w-px bg-white/10" />
          <span className="flex items-center gap-1.5"><kbd className="rounded border border-white/15 bg-white/5 px-1.5 py-0.5 text-[10px] text-stone-300">拖拽 / 滚轮</kbd>旋转缩放</span>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            onClick={() => setMode(mode === AppMode.TREE ? AppMode.FLOAT : AppMode.TREE)}
            className="flex items-center gap-2 rounded-full border border-white/10 bg-black/40 px-3.5 py-2 text-xs text-stone-300 backdrop-blur-md transition-all hover:border-emerald-400/40 hover:text-emerald-200"
          >
            {mode === AppMode.TREE ? <Maximize2 size={13} /> : <Minimize2 size={13} />}
            {mode === AppMode.TREE ? '星云漂浮' : '回到圣诞树'}
          </button>
          <button
            onClick={() => setTextMode(!textMode)}
            className={`flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs backdrop-blur-md transition-all ${
              textMode
                ? 'border-amber-400/60 bg-amber-400/20 text-amber-100 shadow-[0_0_20px_rgba(251,191,36,0.25)]'
                : 'border-white/10 bg-black/40 text-stone-300 hover:border-amber-400/40 hover:text-amber-200'
            }`}
          >
            <Type size={13} />
            {textMode ? '回到圣诞树' : '文字祝福'}
          </button>
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs backdrop-blur-md transition-all ${
              isPlaying
                ? 'border-amber-400/50 bg-amber-400/15 text-amber-200'
                : 'border-white/10 bg-black/40 text-stone-300 hover:border-amber-400/40 hover:text-amber-200'
            }`}
          >
            <Music size={13} className={isPlaying ? 'animate-bounce' : ''} />
            {isPlaying ? '暂停' : '播放音乐'}
          </button>
        </div>
      </div>

    </div>
  );
};

export default UIOverlay;
