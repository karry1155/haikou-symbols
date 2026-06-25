# Emons 官网技术实现分析

- 分析对象：https://www.emons.de/en
- 分析日期：2026-06-13
- 分析范围：首页首屏 3D 视觉、滚动交互、前端技术栈
- 结论置信度：高（基于运行时 DOM、已加载资源、页面内联代码和交互状态验证）

## 一、核心结论

该页面**不是在浏览器中使用 Three.js 实时建模或渲染 3D 场景**。

首屏的卡车、道路、仓储、飞机、轮船等“3D 动画”是一段预先渲染好的 MP4 视频。页面通过 JavaScript 修改 `video.currentTime`，将 46 秒视频划分成 5 个片段，并根据用户滚轮或触摸操作切换片段。

页面**明确使用 GSAP 与 ScrollTrigger**：

- GSAP 负责首屏五个内容场景的上下位移动画。
- `ScrollTrigger.observe()` 拦截 `wheel` 和 `touch` 输入，将每次滚动转换为一次场景切换。
- `ScrollTrigger.create()` 判断首屏是否离开或重新进入。
- Lenis 负责后续页面的平滑滚动，并在首屏叙事完成前暂停普通页面滚动。

更准确的技术描述是：

> Webflow 页面 + 预渲染 3D 视频 + GSAP/ScrollTrigger 分屏状态机 + Lenis 平滑滚动

而不是：

> Three.js 实时 3D 场景 + ScrollTrigger 驱动模型动画

## 二、关键证据

### 1. 页面没有 WebGL/Three.js 渲染载体

运行时检查结果：

| 项目 | 数量 |
|---|---:|
| `canvas` 元素 | 0 |
| `video` 元素 | 1 |
| `.hero_section` | 5 |
| `.scroll_wrap` | 1 |

Three.js 的常规网页渲染需要 WebGL `canvas`。该页面首屏及完整 DOM 中均没有 `canvas`，加载资源中也没有发现 `.glb`、`.gltf`、`.fbx`、`.obj`、Three.js 脚本或相关 WASM。

因此，页面不存在浏览器端模型加载、材质计算、灯光、相机或实时 WebGL 绘制。

### 2. “3D”内容来自 MP4

首屏只有一个视频元素：

```html
<video class="hero_video_el" muted>
```

视频源：

```text
https://www.dropbox.com/scl/fi/250zdi0b12k0udljb6vtc/
Emons-3D-Animation_250528_Web.mp4?...&raw=1
```

运行时媒体信息：

| 属性 | 值 |
|---|---|
| 视频时长 | 46 秒 |
| 静音 | 是 |
| 自动循环属性 | 否，由脚本控制片段循环 |
| 解码状态 | 可完整播放 |

缩略图资源名同样包含 `Emons 3D Animation`，说明 3D 内容很可能在 Blender、Cinema 4D、Unreal、After Effects 等生产工具中提前渲染，再作为视频交付到网页。

仅凭网页产物无法确认具体使用了哪款离线 3D 软件。

### 3. 视频被划分为五个业务片段

页面内联代码定义了以下帧段：

```js
const videoSegments = [
  { index: 0, start: 0, end: 216 },
  { index: 1, start: 258, end: 403, transitionIn: { start: 220, end: 254 } },
  { index: 2, start: 470, end: 614, transitionIn: { start: 410, end: 467 } },
  { index: 3, start: 662, end: 788, transitionIn: { start: 622, end: 652 } },
  { index: 4, start: 827, end: 1091, transitionIn: { start: 795, end: 824 } }
];
```

页面假定视频约为 24 fps，并用如下比例把设计帧号映射到视频时间：

```js
const videoFrameRate = 24;
const frameRateFactor = 46 / 1103;
video.currentTime = frame * frameRateFactor;
```

每个业务场景包含：

- 一段进入转场 `transitionIn`
- 一段可循环播放的主体片段
- 用户向前或向后切换时重新定位 `currentTime`

这不是连续的“滚动进度映射到视频帧”，而是**离散的五状态切换**。

### 4. GSAP 和 ScrollTrigger 使用证据

页面直接加载：

```text
https://cdn.prod.website-files.com/gsap/3.15.0/gsap.min.js
https://cdn.prod.website-files.com/gsap/3.15.0/ScrollTrigger.min.js
https://cdn.prod.website-files.com/gsap/3.15.0/SplitText.min.js
```

并注册：

```js
gsap.registerPlugin(ScrollTrigger, SplitText);
```

首屏初始化时，除第一屏外的内容都被放置在视口下方：

```js
gsap.set(sections.not(":first-child"), { y: "100%" });
gsap.set(sections.eq(0), {
  y: "0%",
  opacity: 1,
  visibility: "visible"
});
```

切换到下一场景时：

```js
tl.fromTo(prev, { y: "0%" }, {
  y: "-100%",
  duration: 1
});

tl.fromTo(active, { y: "100%" }, {
  y: "0%",
  duration: 1
}, "<");
```

因此，文案层是两个绝对定位的全屏面板同时上下移动，动画时长为 1 秒。

### 5. ScrollTrigger 接管滚轮，而不是 scrub

首屏使用：

```js
ScrollTrigger.observe({
  target: window,
  type: "wheel,touch",
  wheelSpeed: -1,
  tolerance: 10,
  onUp: () => animate(step + 1, "down"),
  onDown: () => animate(step - 1, "up")
});
```

这里没有使用常见的：

```js
scrollTrigger: {
  scrub: true
}
```

实际行为是：

1. 用户产生一次有效滚轮或触摸输入。
2. Observer 判断方向。
3. 状态机把 `step` 加一或减一。
4. 视频切换到目标片段。
5. 两个 `.hero_section` 用 GSAP 完成 1 秒换屏。

运行时验证：

- 初始 `window.scrollY = 0`
- 滚动一次后 `window.scrollY` 仍为 `0`
- 激活项从第 0 项切换到第 1 项
- 第 0 屏从 `translateY(0)` 变为 `translateY(-720px)`
- 第 1 屏从 `translateY(720px)` 变为 `translateY(0)`
- 视频播放位置从约 `0.89s` 跳到约 `10.42s`

这证明滚轮首先驱动内部场景状态，而不是移动文档滚动条。

### 6. Lenis 控制首屏锁定和普通滚动

页面加载：

```text
https://cdn.jsdelivr.net/gh/studio-freight/lenis@1.0.23/bundled/lenis.min.js
```

配置：

```js
lenis = new Lenis({
  lerp: 0.1,
  wheelMultiplier: 0.8,
  gestureOrientation: "vertical",
  normalizeWheel: false,
  smoothTouch: false
});
```

首屏交互期间调用 `lenis.stop()`；到达第 5 个场景后调用 `lenis.start()`，此时用户才进入正常的长页面滚动。

因此，首屏体验本质上是一个“滚动锁定的全屏幻灯状态机”。

## 三、页面整体技术栈

| 层级 | 技术 | 用途 |
|---|---|---|
| 建站与 CMS | Webflow | HTML、CMS 内容、样式和基础交互 |
| DOM 工具 | jQuery | 点击事件、集合筛选、类名切换 |
| 动画 | GSAP 3.15 | 时间线、位移、导航状态动画 |
| 滚动输入 | ScrollTrigger | Observer、首屏边界检测 |
| 文本动画 | SplitText / split-type | 文本拆分和进入动画 |
| 平滑滚动 | Lenis 1.0.23 | 页面惯性滚动、首屏锁定 |
| 轮播 | Splide 4.1.4 | 新闻等内容轮播 |
| 3D 视觉 | 预渲染 MP4 | 首屏视觉主体 |
| 图片 | WebP/JPEG/PNG | 卡车抠图、业务图、拼贴图等 |
| 分析与营销 | GTM、Google Analytics、Contentsquare | 数据分析与行为采集 |
| 辅助组件 | Finsweet Attributes、Rasa Chat、hCaptcha | 无障碍、折叠、聊天、表单验证 |

Webflow 证据：

```text
meta[name="generator"] = Webflow
data-wf-site = 66c856a2e1e5dc372a191eaa
data-wf-page = 66c856a2e1e5dc372a191ea3
```

## 四、首屏实现架构

```mermaid
flowchart TD
    A["Wheel / Touch 输入"] --> B["ScrollTrigger.observe"]
    B --> C["五状态 step 状态机"]
    C --> D["changeSegment"]
    D --> E["修改 video.currentTime"]
    E --> F["播放进入转场"]
    F --> G["循环当前业务视频段"]
    C --> H["GSAP timeline"]
    H --> I["上一屏 translateY(-100% / +100%)"]
    H --> J["下一屏 translateY(0)"]
    C --> K{"是否到达最后一屏"}
    K -- 否 --> L["Lenis.stop：锁定文档滚动"]
    K -- 是 --> M["Lenis.start：进入普通长页面"]
```

## 五、为什么选择视频而不是 Three.js

从成品特征推断，项目选择预渲染视频可能出于以下考虑：

1. **视觉一致性高**：复杂材质、灯光、景深、粒子和转场在所有设备上保持一致。
2. **开发成本较低**：不需要实现模型加载、PBR 材质、后期处理和多端 GPU 降级。
3. **设计交付简单**：3D 团队只需输出一条视频，网页团队负责切片和交互。
4. **品牌动画可精确控制**：每个业务场景对应固定帧区间，转场不会受实时渲染波动影响。

代价包括：

- MP4 首屏资源通常较大。
- 无法自由改变视角、灯光或模型。
- 视频 seek 精度依赖编码关键帧和浏览器解码。
- 慢网、低端设备或 iOS 自动播放策略可能影响首屏。
- Dropbox 作为核心视频源的稳定性和缓存策略不如自有 CDN。

## 六、复刻建议

### 方案 A：忠实复刻，推荐

继续采用“预渲染视频 + GSAP 状态机”：

1. 离线制作一条包含五个场景和过渡段的 MP4/WebM。
2. 为每个场景记录开始帧、结束帧和进入转场帧。
3. 使用 `ScrollTrigger.observe()` 将滚轮映射为离散场景切换。
4. 使用 GSAP Timeline 切换文案面板。
5. 使用 Lenis 或原生锁定逻辑，在最后一屏后恢复文档滚动。
6. 视频放到支持 Range Request、CDN 缓存和跨域播放的对象存储中。

建议补充：

- MP4 H.264 + WebM 双格式。
- 首帧 poster。
- `preload="auto"` 或按网络条件降级。
- `prefers-reduced-motion` 静态替代。
- 视频加载失败时展示静态业务图片。
- 为每个片段附近设置合理关键帧，提升 seek 稳定性。

### 方案 B：Three.js 实时重做

只有在需要以下能力时才值得使用 Three.js：

- 鼠标或陀螺仪控制视角。
- 模型可点击、拆解或高亮。
- 实时换色、换车、换路线。
- 根据用户数据生成场景。
- 镜头严格连续映射滚动进度。

对应实现可采用：

```text
Three.js / React Three Fiber
+ GLTF/GLB 模型
+ Draco 或 Meshopt 压缩
+ KTX2 纹理
+ GSAP ScrollTrigger
+ 相机与 AnimationMixer 时间轴
```

但这会显著增加资源优化、GPU 兼容、移动端降级和测试成本。若目标只是复刻当前官网视觉，没有必要引入实时 Three.js。

## 七、工程风险与改进点

1. **视频帧换算存在硬编码**

   `46 / 1103` 把帧号映射到时间，视频重新编码或时长轻微变化都可能造成片段漂移。应基于明确 fps、媒体元数据或配置生成时间点。

2. **转场依赖 `setTimeout`**

   浏览器卡顿、后台标签页降频或视频缓冲时，定时器可能先于视频到达目标帧。更可靠的方法是监听 `timeupdate`、`requestVideoFrameCallback` 或媒体时间。

3. **视频托管在 Dropbox**

   建议迁移到自有 CDN、Cloudflare R2、S3/CloudFront 或 Webflow/CDN 可控资源域名。

4. **滚轮方向通过 `wheelSpeed: -1` 反转**

   代码的 `onUp` 实际承担向下一屏逻辑，命名容易误导维护者，建议封装为 `goNext()` / `goPrevious()`。

5. **全局 Observer 生命周期不明显**

   若后续加入 SPA 导航或动态重挂载，需要保存 Observer 实例并在离开页面时销毁，避免重复监听。

6. **无障碍和减弱动画**

   应为键盘、辅助技术和 `prefers-reduced-motion` 提供等价路径，避免用户被强制锁定在动画步骤中。

## 八、最终判断

| 判断项 | 结论 |
|---|---|
| 是否使用 Three.js | 否，未发现 Three.js、WebGL canvas 或模型资源 |
| 是否有 3D 内容 | 有，但为离线渲染后输出的视频 |
| 是否使用 GSAP | 是 |
| 是否使用 ScrollTrigger | 是 |
| 是否使用 ScrollTrigger scrub | 首屏核心交互不是 scrub，而是 Observer 驱动的离散状态切换 |
| 是否使用平滑滚动 | 是，Lenis |
| 是否由 Webflow 构建 | 是 |
| 首屏核心机制 | 视频分段播放 + 五屏文案位移 + 滚动锁定 |

