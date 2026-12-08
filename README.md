# 全息圣诞树 · HoloTree

一个可交互的 3D 粒子圣诞树：螺旋荧光灯带、礼盒、铃铛、照片墙、音乐律动、鼠标/触摸/键盘交互，
并可一键变形为 **MERRY CHRISTMAS** 文字。

> 🔗 在线演示：<https://holotree-christmas.app.workbuddy.host/?sharecode=V5QZPKMXKQ>

---

## ⚠️ 来源与署名（请先读）

本仓库是**二次开发版本**，并非原创。

| 项目 | 信息 |
|---|---|
| 原作者 | GitHub [@123-qw-as](https://github.com/123-qw-as) |
| 原仓库 | <https://github.com/123-qw-as/3D--2025>（一个可交互的 3D 圣诞树） |
| 原项目形态 | Google AI Studio 导出的 React + Three.js 工程 |
| 原仓库许可证 | **无**（未提供 LICENSE，著作权归原作者所有） |

**本仓库作者的立场**

- 原始代码的著作权完全属于原作者 [@123-qw-as](https://github.com/123-qw-as)。
- 本仓库仅在原项目基础上做了功能增强、界面重做与打包方式改进，**不声称原创**。
- 由于原仓库没有开源许可证，严格来说再分发需要原作者许可。本仓库按「注明出处 + 标明改动」的
  方式公开，仅用于学习与展示用途。
- 如果原作者认为本仓库不合适，请通过 Issue 联系，会第一时间下架或按原作者要求处理。
- 想商用或正式开源，请先取得原作者授权。

---

## 本仓库做了哪些改动

### 1. 打包成零 CDN 的单文件 HTML

原版依赖多个外部 CDN（Tailwind、Google Fonts、MediaPipe、drei 的 HDR 环境贴图、默认音乐外链），
断网或 CDN 抽风就打不开。

- Tailwind CDN → 本地 `tailwindcss` 编译，CSS 内联
- Google Fonts（Rajdhani 300/500/700）→ 下载 woff2 后 base64 内联
- `vite-plugin-singlefile` 把 JS + CSS 全部内联，产物是**单个 `dist/index.html`**，
  双击即可离线运行，实测外部请求 0 个
- 顺手修了原版在 `@react-three/postprocessing` v3 下 `disableNormalPass` 的类型报错

### 2. 交互方式替换（去掉摄像头依赖）

原版的手势识别依赖 MediaPipe Hands（CDN 脚本 + 24MB 模型），无法内联到单文件，因此移除。

- 鼠标移动 = 悬停；按住左键 = 炸开 / 抓取照片
- 空格键 = 炸开
- 触摸：按住屏幕 = 炸开，双指旋转缩放

### 3. 配色重做

原版是赛博青 `#00f3ff` + 品红的霓虹配色，粒子因统一自发光而过曝成一片。

- 改为圣诞配色：树体绿 `#1fa35a`（带深浅渐变）+ 暖金 `#ffd76a` 点缀
- 礼盒红 `#d92b3a` / 金 `#f2c14e`，铃铛金，背景墨绿黑 `#030d08`
- 粒子材质由「统一 emissive」改为逐粒子着色，Bloom 阈值与强度下调，层次分明

### 4. 新增：螺旋荧光灯带

- 沿树冠圆锥轮廓生成螺旋线 → `TubeGeometry`，自写 `ShaderMaterial`
- 光脉冲沿灯带向上流动，带灯珠颗粒感与双色渐变，亮度随音乐频谱脉动
- 圈数（2–12）与两种颜色均可在设置面板调节

### 5. 新增：文字祝福形态

点击底栏「文字祝福」，整棵树变形重组为 **MERRY**（上层）/ **CHRISTMAS**（下层）两行大字，
再点一次变回圣诞树。

- Canvas 2D 渲染文字 → 扫描像素 → 分层采样为 3D 目标点阵
- 字体走系统粗体栈（PingFang SC / HarmonyOS Sans SC / Microsoft YaHei / Noto Sans SC）
- 文字形态下树体停止自转，中心固定；灯带、相框、树顶星平滑收起

### 6. 界面重做 + 全中文化

- 原版全英文赛博风 UI → 琥珀金 + 松绿主题的玻璃拟态面板，全中文
- 新增：分组标题、自定义滑块与颜色选择器、照片墙计数、底部操作提示条、形态/音乐快捷按钮

### 7. 树顶星、礼盒模型、粒子分布

- 树顶正八面体 → 有棱角的五角星（10 轮廓点 + 前后尖顶，flatShading 脊线），随树自转
- 礼盒纯立方体 → 立方体 + 十字丝带 + 蝴蝶结（独立实例网格，共用矩阵）
- 粒子分布由体积均匀改为按圆锥侧面积分布，底部不再稀疏；默认数量与密度经过多轮调校

### 8. 默认音乐改为本地合成

原版默认音乐是 Wikimedia 外链。改为用 WebAudio 合成一段「铃儿响叮当」生成 WAV Blob，完全离线。

---

## 需求迭代记录

本仓库的改动方向来自作者在开发过程中提出的需求，摘录如下（按时间顺序）：

1. 「打包成单文件 HTML，去掉所有 CDN」
2. 「颜色不对，对照着圣诞树颜色改一下；界面很粗糙，细致一点；界面里的英文换成中文」
3. 「在圣诞树周围加一圈荧光灯带，螺旋上升的那种」
4. 「树顶换成有棱角的五角星，中间向两边微微突出」「下层绿色粒子太少了，均衡一点」
   「红色和黄色正方体替换成什么模型比较好」
5. 「粒子太密了，视觉重心全在粒子上，适当就好」
6. 「下方加一个按钮，按下后主体变成全大写 MERRY CHRISTMAS，merry 放上层，中心点固定，
   字体近似苹方粗体，再点一次变回去」

---

## 运行

```bash
npm install
npm run dev      # 本地开发，默认 http://localhost:3000
npm run build    # 产出单文件 dist/index.html（可直接双击打开，无需服务器）
```

环境要求：Node.js 18+；浏览器需支持 WebGL。

## 目录结构

```
App.tsx                  主入口，状态管理（形态 / 文字模式 / 音频 / 指针交互）
components/
  Experience.tsx         Canvas、相机、环境光、后期（Bloom / Vignette）
  ParticleTree.tsx       粒子树 + 树顶五角星
  Ornaments.tsx          礼盒（含丝带）+ 铃铛
  LightStrip.tsx         螺旋荧光灯带（ShaderMaterial）
  PhotoGallery.tsx       照片墙（可上传、可删除、可抓取）
  UIOverlay.tsx          全部界面与设置面板
  AudioHandler.tsx       音频分析（频谱驱动律动）
  ErrorBoundary.tsx      环境贴图失败兜底
textSampler.ts           MERRY CHRISTMAS 文字点阵采样
synthAudio.ts            离线合成「铃儿响叮当」
constants.ts / types.ts  常量与类型
```

## 第三方资源与依赖

- [three.js](https://threejs.org/) / [@react-three/fiber](https://github.com/pmndrs/react-three-fiber) /
  [@react-three/drei](https://github.com/pmndrs/drei) / [@react-three/postprocessing](https://github.com/pmndrs/postprocessing) — MIT
- [React](https://react.dev/) — MIT
- [lucide-react](https://lucide.dev/) — ISC
- [Tailwind CSS](https://tailwindcss.com/) — MIT
- 字体 **Rajdhani** — SIL Open Font License 1.1（内联于 `src/index.css`）
- 「铃儿响叮当」旋律为公有领域乐曲，音频由 `synthAudio.ts` 实时合成
