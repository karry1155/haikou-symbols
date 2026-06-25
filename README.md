# 海口城市符号动效网站

这是一个以海口城市符号为主题的滚动叙事网页项目。灵感来自 Emons 官网首屏：预先渲染一段 3D/动效视频，再通过网页滚动切换视频片段与信息面板。

## 当前进度

- 已完成 Emons 官网技术拆解，确认核心方案是 MP4 视频分段播放 + GSAP 状态机，而不是 Three.js 实时渲染。
- 已整理海口城市符号研究资料，明确核心视觉元素：骑楼老街、钟楼、海口湾、世纪大桥、云洞图书馆、椰林、火山玄武岩、老爸茶街市。
- 已生成海口城市符号 15 秒视频，并保留 Web 用压缩版与即梦原始导出版。
- 已把 Emons 复刻代码整理为主应用 `apps/haikou-scroll-site`，并切换到海口视频与海口文案。
- 早期 Three.js 实时 3D 方向已归档到 `prototypes/threejs-v1`。

## 目录

```text
.
├── apps/
│   └── haikou-scroll-site/        # 当前主应用，Vite + GSAP + 视频滚动章节
├── assets/
│   ├── images/reference/          # 海口符号系统参考图
│   └── videos/
│       ├── haikou/                # 海口项目视频资产
│       └── reference-emons/       # Emons 参考视频资产
├── docs/
│   ├── project/                   # 项目简报、资产清单、开发建议
│   ├── research/                  # 海口城市符号调研
│   └── technical/                 # Emons 技术分析
└── prototypes/
    └── threejs-v1/                # 已归档的 Three.js 实时 3D 探索
```

## 运行主应用

```bash
cd apps/haikou-scroll-site
npm install
npm run dev
```

## 下一步

优先把 15 秒视频按真实镜头重新切出章节帧点，然后再做视觉和交互打磨。详见 `docs/project/next-steps.md`。
