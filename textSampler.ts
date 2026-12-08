import * as THREE from 'three';

// 采样 "MERRY / CHRISTMAS" 两行文字的点阵，映射为 3D 目标坐标。
// 字体走系统栈，苹方/鸿蒙黑体/微软雅黑 粗体，观感接近 PingFang Bold。

const FONT_STACK =
  '"PingFang SC","HarmonyOS Sans SC","Microsoft YaHei","Noto Sans SC","Source Han Sans SC",sans-serif';

interface TextMask {
  width: number;
  height: number;
  pixels: number[]; // 命中像素的线性索引
}

let cached: TextMask | null = null;

const buildMask = (): TextMask => {
  const W = 1600;
  const ctx = document.createElement('canvas').getContext('2d')!;

  // 先用基准字号量宽度，再整体缩放到画布 90% 宽
  let size = 200;
  ctx.font = `800 ${size}px ${FONT_STACK}`;
  const maxWidth = Math.max(
    ctx.measureText('MERRY').width,
    ctx.measureText('CHRISTMAS').width
  );
  size = Math.floor((size * (W * 0.9)) / maxWidth);

  const gap = Math.round(size * 0.14);
  const H = Math.ceil(size * 2 + gap + size * 0.3);

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext('2d')!;
  c.fillStyle = '#fff';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = `800 ${size}px ${FONT_STACK}`;

  const top = (H - (size * 2 + gap)) / 2;
  c.fillText('MERRY', W / 2, top + size / 2); // 上层
  c.fillText('CHRISTMAS', W / 2, top + size + gap + size / 2); // 下层

  const data = c.getImageData(0, 0, W, H).data;
  const pixels: number[] = [];
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (data[(y * W + x) * 4 + 3] > 128) pixels.push(y * W + x);
    }
  }
  return { width: W, height: H, pixels };
};

const WORLD_WIDTH = 24;

/** 分层均匀采样，字母笔画覆盖更平整 */
export const sampleTextPoints = (count: number): Float32Array => {
  if (!cached) cached = buildMask();
  const { width, height, pixels } = cached;
  const scale = WORLD_WIDTH / width;

  const out = new Float32Array(count * 3);
  if (pixels.length === 0) return out;

  const step = pixels.length / count;
  for (let i = 0; i < count; i++) {
    const pick = Math.min(
      pixels.length - 1,
      Math.floor(i * step + Math.random() * step)
    );
    const idx = pixels[pick];
    const px = idx % width;
    const py = Math.floor(idx / width);
    out[i * 3] = (px - width / 2) * scale + (Math.random() - 0.5) * scale * 0.35;
    out[i * 3 + 1] = -(py - height / 2) * scale + (Math.random() - 0.5) * scale * 0.35;
    out[i * 3 + 2] = (Math.random() - 0.5) * 0.18; // 薄薄一层，保持立体感
  }
  return out;
};

/** 文字形态下的粒子配色：暖白 → 金 */
export const textPalette = (i: number): THREE.Color => {
  const warm = new THREE.Color('#fff6dc');
  const gold = new THREE.Color('#ffcf5a');
  return warm.lerp(gold, (i * 0.6180339887) % 1);
};
