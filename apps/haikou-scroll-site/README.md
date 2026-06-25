# Haikou Scroll Site

海口城市符号动效网站的主应用骨架。

当前实现继承 Emons 参考站的技术方式：用一段预渲染 MP4 作为首屏视觉主体，滚轮、触摸、键盘和章节按钮负责切换不同视频片段与文案面板。

## Run

```bash
npm install
npm run dev
```

Vite 的 `publicDir` 指向 `../../assets/videos/haikou`，因此网页里可以用根路径直接引用：

- `/haikou-symbols-15s-web.mp4`
- `/haikou-symbols-15s-poster.jpg`

当前 5 个章节的帧点是按 15 秒视频粗分的临时版本。后续应根据真实画面内容重新标记每个章节的 `start`、`end` 和 `transition`。
