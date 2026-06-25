import gsap from "gsap";
import "./style.css";

if ("scrollRestoration" in history) {
  history.scrollRestoration = "manual";
}
window.scrollTo(0, 0);

const FPS = 24;
const STOP_FRAMES = [0, 30, 88, 127, 186, 240, 360];
const TEXT_EXIT_DURATION = 0.36;
const TEXT_ENTER_DURATION = 0.72;
const TEXT_STAGGER = 0.16;

const video = document.querySelector(".hero__video");
const hero = document.querySelector(".hero");
const slides = [...document.querySelectorAll(".slide")];
const stepButtons = [...document.querySelectorAll("[data-step]")];
const progressLine = document.querySelector(".step-nav__track i");
const counter = document.querySelector(".counter b");
const counterTotal = document.querySelector(".counter .total");
const chapterName = document.querySelector(".chapter-name");
const loading = document.querySelector(".loading");
const loadingNumber = document.querySelector(".loading__number");
const loadingBar = document.querySelector(".loading__track i");
const preloadMeter = document.querySelector(".preload-meter");
const preloadCircle = document.querySelector(".preload-meter__value");
const videoSource = video.querySelector("source");
const fallback = document.querySelector(".video-fallback");
const homeLink = document.querySelector("[data-reset-home]");
const languageToggle = document.querySelector("[data-lang-toggle]");
const menuButton = document.querySelector(".menu");
const chapterMenu = document.querySelector(".chapter-menu");
const chapterMenuItems = [...document.querySelectorAll("[data-menu-step]")];
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const videoSourceUrl = videoSource?.getAttribute("src") || "";

const TRANSLATIONS = {
  zh: {
    pageTitle: "海口城市符号动效网站",
    navConcept: "概念",
    navSymbols: "符号",
    navProcess: "过程",
    chapterMenuTitle: "章节导航",
    slide01Kicker: "骑楼与老爸茶",
    slide01Title: "海口从骑楼的拱廊里醒来。",
    slide01Summary: "南洋立面、椰树、电动车和一壶早茶，把老城的日常尺度放在第一眼。",
    slide01Caption: "画面重点：骑楼柱廊 / 老爸茶 / 电动车",
    slide02Kicker: "钟楼",
    slide02Title: "老城时间，在水岸中央停住。",
    slide02Summary: "电车贴近镜头后，画面切到钟楼居中停靠。文字只在主体清楚、前景不抢画的时候出现。",
    slide02Caption: "停靠点：钟楼居中 / 水岸栏杆 / 桥影远景",
    slide03Kicker: "云洞图书馆",
    slide03Title: "白色曲面，把海风收进洞口。",
    slide03Summary: "椰子树快速掠过后，云洞图书馆成为稳定主体。文字避开建筑洞口，留出完整观看空间。",
    slide03Caption: "停靠点：云洞主体稳定 / 前景无树干遮挡",
    slide04Kicker: "海湾桥影",
    slide04Title: "帆影穿过世纪大桥的线条。",
    slide04Summary: "海口湾不是背景装饰，而是城市展开的界面：桥、船、岸线共同构成开放感。",
    slide04Caption: "停靠点：桥索退到边缘 / 帆船完整出现",
    slide05Kicker: "港口门户",
    slide05Title: "琼州海峡，把海口接入更远的流动。",
    slide05Summary: "吊机、船只和水面提示海口的门户属性，让滨海省会不止停留在观光想象里。",
    slide05Caption: "停靠点：桥索通过后 / 吊机与船只清晰",
    slide06Kicker: "集装箱城市",
    slide06Title: "把海风、物流和热带色彩折叠成城市符号。",
    slide06Summary: "片尾的集装箱建筑把港口记忆转化为图形语言，适合作为后续视觉系统的延展母题。",
    slide06Caption: "画面重点：集装箱建筑 / 椰林 / 滨海天际线",
    scrollHint: "Scroll to explore",
    videoError: "视频加载失败。",
    reload: "重新加载",
    conceptLabel: "Project Intro",
    conceptTitle: "把海口的城市符号变成一次可滚动的影像叙事。",
    conceptBody: "海口城市符号动效网站是一个滚动叙事网页。项目以逐帧/预渲染视频作为主视觉，在滚动过程中分段呈现海口的地标、生活方式与城市气质。它不是传统城市介绍页，而是一次把城市符号转译为动态观看体验的设计实验。",
    symbolsLabel: "Symbol Overview",
    symbolsTitle: "这些符号不是景点清单，而是海口的城市性格。",
    symbolsIntro: "调研中最稳定的线索，是海口同时拥有侨乡老城、滨海公共空间、热带日常和港口流动性。网页中的符号由这些线索组合而成，让观看者从街巷生活逐步进入海湾、港口和城市天际线。",
    symbolOldCityTitle: "骑楼与钟楼",
    symbolOldCityBody: "骑楼老街和钟楼连接海口的侨乡历史、南洋建筑和老城水岸，是项目中“城市记忆”的起点。",
    symbolDailyTitle: "老爸茶与日常通勤",
    symbolDailyBody: "老爸茶、电动车、椰树和街市小吃让海口不只停留在地标层面，也呈现出慢节奏、湿热而真实的生活肌理。",
    symbolBayTitle: "海湾公共空间",
    symbolBayBody: "世纪大桥、海口湾、云洞图书馆和帆船共同指向现代滨海公共空间，形成老城之外更开阔的城市界面。",
    symbolPortTitle: "港口与流动性",
    symbolPortBody: "轮渡、吊机和集装箱延展了海口作为琼州海峡门户的身份，也让片尾的图形语言具有继续生长的可能。",
    processLabel: "Process",
    processTitle: "从符号调研到视频生成，再到滚动网页实现。",
    processIntro: "这个项目的重点不只是最终页面，而是把城市信息转译成可观看、可停顿、可继续扩展的动态系统。",
    referenceCaption: "符号与运镜参考：从独立城市符号到连续镜头节奏。",
    process01Title: "符号提取",
    process01Body: "基于调研材料筛选骑楼、钟楼、老爸茶、云洞图书馆、海口湾、港口等高识别度符号，并统一为玩具感、低饱和的视觉语言。",
    process02Title: "生成连续视频",
    process02Body: "将符号组织成 15 秒左右的预渲染视频，利用前景掠过、主体停顿和镜头切换形成滚动叙事的节奏。",
    process03Title: "网页叙事实现",
    process03Body: "页面把视频拆成 6 个关键停顿帧，文字只在画面主体清晰时逐行出现，并在过场动画中从下到上渐隐退出。",
    extensionsLabel: "Extensions",
    extensionsTitle: "这个系统可以继续长出不同版本的海口。",
    extension01Title: "节庆版",
    extension01Body: "面向春节、端午、消博会和城市活动，替换节日物件、色彩和场景节奏。",
    extension02Title: "夜景版",
    extension02Body: "展开骑楼夜市、海湾灯光、世纪大桥夜景和港口灯火，形成更强的夜间城市气质。",
    extension03Title: "文化版",
    extension03Body: "加入五公祠、火山地貌、博物馆、非遗和地方饮食，让符号系统更接近文化传播。",
    extension04Title: "多语言版",
    extension04Body: "保留本地词汇的同时提供英文解释，适合旅游传播、展览导览和城市形象展示。",
    siteFooter: "© 2026 Haikou City Symbols. All rights reserved.",
  },
  en: {
    pageTitle: "Haikou City Symbols Scroll Story",
    navConcept: "Concept",
    navSymbols: "Symbols",
    navProcess: "Process",
    chapterMenuTitle: "Chapters",
    slide01Kicker: "Qilou and Laoba Tea",
    slide01Title: "Haikou wakes beneath the arcades.",
    slide01Summary: "Nanyang facades, coconut palms, scooters and morning tea place the old city at a human scale.",
    slide01Caption: "Focus: Qilou arcades / Laoba tea / scooters",
    slide02Kicker: "Clock Tower",
    slide02Title: "Old-city time pauses by the water.",
    slide02Summary: "After the scooter passes close to the lens, the clock tower settles at the center of the frame while the foreground clears.",
    slide02Caption: "Stop point: centered tower / waterfront rail / bridge in the distance",
    slide03Kicker: "Yundong Library",
    slide03Title: "A white curve gathers the sea breeze.",
    slide03Summary: "After the palms sweep past, Yundong Library becomes the stable subject. The copy avoids the openings so the form can breathe.",
    slide03Caption: "Stop point: stable library form / no trunk blocking the view",
    slide04Kicker: "Bay and Bridge",
    slide04Title: "A sail slips through the bridge lines.",
    slide04Summary: "Haikou Bay is not just a backdrop. Bridges, boats and shoreline together create the city's open edge.",
    slide04Caption: "Stop point: cables move aside / full sailboat visible",
    slide05Kicker: "Port Gateway",
    slide05Title: "The Qiongzhou Strait carries Haikou outward.",
    slide05Summary: "Cranes, ships and water point to Haikou's role as a gateway, expanding the image beyond a resort-city reading.",
    slide05Caption: "Stop point: bridge cables clear / crane and ship visible",
    slide06Kicker: "Container City",
    slide06Title: "Sea wind, logistics and tropical color fold into one symbol.",
    slide06Summary: "The final container building turns port memory into a graphic motif that can extend into a broader visual system.",
    slide06Caption: "Focus: container building / palms / coastal skyline",
    scrollHint: "Scroll to explore",
    videoError: "Video failed to load.",
    reload: "Reload",
    conceptLabel: "Project Intro",
    conceptTitle: "Turning Haikou's city symbols into a scrollable moving-image story.",
    conceptBody: "Haikou City Symbols is a scroll-based narrative website. Instead of building a conventional city introduction page, the project uses frame-by-frame pre-rendered video as the main visual layer, revealing Haikou's landmarks, daily rituals and urban temperament through staged scroll moments.",
    symbolsLabel: "Symbol Overview",
    symbolsTitle: "These are not tourist spots. They are clues to Haikou's character.",
    symbolsIntro: "The research pointed to four stable layers of Haikou: overseas-Chinese old streets, coastal public space, tropical daily life and port mobility. The website combines these layers so viewers move from street-level life into the bay, the harbor and the skyline.",
    symbolOldCityTitle: "Qilou and Clock Tower",
    symbolOldCityBody: "The Qilou old street and clock tower connect overseas-Chinese history, Nanyang architecture and the waterfront old city. They anchor the project's sense of memory.",
    symbolDailyTitle: "Laoba Tea and Daily Mobility",
    symbolDailyBody: "Laoba tea, scooters, palms and street food keep the city grounded in ordinary life: slow-paced, humid, social and specific.",
    symbolBayTitle: "Bay Public Space",
    symbolBayBody: "Century Bridge, Haikou Bay, Yundong Library and sailboats point to a modern coastal public realm beyond the old city.",
    symbolPortTitle: "Port and Flow",
    symbolPortBody: "Ferries, cranes and containers extend Haikou's identity as a gateway to the Qiongzhou Strait, giving the final scene room to grow as a graphic system.",
    processLabel: "Process",
    processTitle: "From symbol research to generated video and scroll-based implementation.",
    processIntro: "The value of the project is not only the final page. It is the translation of city research into a watchable, pausable and expandable dynamic system.",
    referenceCaption: "Symbol and camera reference: from standalone icons to a continuous viewing rhythm.",
    process01Title: "Extract Symbols",
    process01Body: "The research was distilled into recognizable motifs such as Qilou arcades, the clock tower, Laoba tea, Yundong Library, Haikou Bay and port elements, then unified through a soft, toy-like visual language.",
    process02Title: "Generate the Video",
    process02Body: "The symbols were arranged into a short pre-rendered sequence, using foreground passes, subject pauses and scene transitions to create a scrollable rhythm.",
    process03Title: "Build the Web Story",
    process03Body: "The page splits the video into six key stop frames. Copy appears only when the subject is clear, then exits from bottom to top during each transition.",
    extensionsLabel: "Extensions",
    extensionsTitle: "The system can grow into multiple versions of Haikou.",
    extension01Title: "Festival Version",
    extension01Body: "Seasonal objects, colors and pacing can adapt the system for Spring Festival, Dragon Boat Festival, the Consumer Expo and city events.",
    extension02Title: "Night Version",
    extension02Body: "Qilou night markets, bay lights, Century Bridge at night and harbor glow could create a stronger nocturnal identity.",
    extension03Title: "Culture Version",
    extension03Body: "Wugong Temple, volcanic terrain, museums, intangible heritage and local food could move the system closer to cultural communication.",
    extension04Title: "Multilingual Version",
    extension04Body: "Local terms can be preserved while English explanations make the project useful for tourism, exhibitions and city-image communication.",
    siteFooter: "© 2026 Haikou City Symbols. All rights reserved.",
  },
};

let currentLanguage = localStorage.getItem("haikou-language") === "en" ? "en" : "zh";

let currentStop = 0;
let activeSlide = null;
let isTransitioning = false;
let touchStartY = 0;
let touchLastY = 0;
let touchHandled = false;
let isTouchingHero = false;
let loadProgress = 0;
let playbackToken = 0;
let isChapterMenuOpen = false;
let hasPrimedVideo = false;
let pendingStepDelta = 0;
let pendingAbsoluteNavigation = null;

document.documentElement.style.setProperty("--stop-count", String(STOP_FRAMES.length - 1));
if (counterTotal) counterTotal.textContent = String(STOP_FRAMES.length - 1).padStart(2, "0");

function applyLanguage(language) {
  const copy = TRANSLATIONS[language];
  document.documentElement.lang = language === "en" ? "en" : "zh-CN";
  document.title = copy.pageTitle;
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const key = element.dataset.i18n;
    if (copy[key]) element.textContent = copy[key];
  });
  if (languageToggle) {
    languageToggle.textContent = language === "en" ? "中" : "EN";
    languageToggle.setAttribute("aria-label", language === "en" ? "切换到中文" : "Switch to English");
  }
  if (currentStop !== undefined) setInterface(currentStop);
}

applyLanguage(currentLanguage);

gsap.set(slides, { autoAlpha: 0 });
slides.forEach((slide) => {
  gsap.set(getLines(slide), { autoAlpha: 0, y: 16 });
  slide.classList.remove("is-active");
});
if (chapterMenu) gsap.set(chapterMenu, { autoAlpha: 0, y: -8 });
gsap.set(chapterMenuItems, { autoAlpha: 0, y: -6 });

function frameToTime(frame) {
  return frame / FPS;
}

function getLines(slide) {
  return [...slide.querySelectorAll(".kicker, h1, h2, .summary, .caption")];
}

function frameMonitor(callback) {
  if ("requestVideoFrameCallback" in video) {
    video.requestVideoFrameCallback(callback);
  } else {
    requestAnimationFrame(callback);
  }
}

function setVideoFrame(frame) {
  video.pause();
  video.currentTime = frameToTime(frame);
  document.body.dataset.frame = String(frame);
}

function waitForVideoMetadata() {
  if (video.readyState >= 1) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const finish = () => {
      cleanup();
      resolve();
    };
    const fail = () => {
      cleanup();
      reject(new Error("Video metadata failed to load"));
    };
    const cleanup = () => {
      video.removeEventListener("loadedmetadata", finish);
      video.removeEventListener("error", fail);
    };

    video.addEventListener("loadedmetadata", finish, { once: true });
    video.addEventListener("error", fail, { once: true });
  });
}

function waitForVideoReady() {
  if (video.readyState >= 2) return Promise.resolve();
  return new Promise((resolve) => {
    const finish = () => {
      cleanup();
      resolve();
    };
    const cleanup = () => {
      video.removeEventListener("loadeddata", finish);
      video.removeEventListener("canplay", finish);
      video.removeEventListener("seeked", finish);
    };

    video.addEventListener("loadeddata", finish, { once: true });
    video.addEventListener("canplay", finish, { once: true });
    video.addEventListener("seeked", finish, { once: true });
    setTimeout(finish, 900);
  });
}

async function primeVideoFrame() {
  if (hasPrimedVideo) return;
  hasPrimedVideo = true;

  try {
    await waitForVideoMetadata();
    video.muted = true;
    video.playsInline = true;

    // iOS Safari often needs an explicit decode pass before it paints a
    // script-controlled video frame. Keep the visible resting frame at 0.
    const playPromise = video.play();
    if (playPromise) {
      await playPromise.catch(() => {});
    }
    video.pause();

    await seekToFrame(0);
    await waitForVideoReady();
    setVideoFrame(0);
    finishLoading();
  } catch {
    showVideoFallback();
  }
}

async function seekToFrame(frame) {
  await waitForVideoMetadata();

  const targetTime = frameToTime(frame);
  video.pause();

  await new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      video.removeEventListener("seeked", finish);
      video.removeEventListener("timeupdate", check);
      document.body.dataset.frame = String(frame);
      resolve();
    };
    const check = () => {
      if (Math.abs(video.currentTime - targetTime) < 0.04) finish();
    };

    video.addEventListener("seeked", finish, { once: true });
    video.addEventListener("timeupdate", check);
    video.currentTime = targetTime;
    check();
    setTimeout(finish, 450);
  });
}

async function playToFrame(frame) {
  const token = ++playbackToken;
  const stopTime = frameToTime(frame);

  try {
    await video.play();
  } catch {
    video.muted = true;
    await video.play().catch(showVideoFallback);
  }

  return new Promise((resolve) => {
    const check = () => {
      if (token !== playbackToken) return resolve(false);
      if (video.currentTime >= stopTime - 0.06) {
        video.pause();
        video.currentTime = stopTime;
        document.body.dataset.frame = String(frame);
        return resolve(true);
      }
      frameMonitor(check);
    };
    frameMonitor(check);
  });
}

function setInterface(stopIndex) {
  stepButtons.forEach((button) => {
    const buttonStop = Number(button.dataset.step);
    const isActive = buttonStop === stopIndex;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-current", isActive ? "step" : "false");
  });

  progressLine.style.height = `${(stopIndex / (STOP_FRAMES.length - 1)) * 100}%`;
  counter.textContent = String(stopIndex).padStart(2, "0");
  chapterName.textContent = stopIndex === 0 ? "开场" : slides[stopIndex - 1]?.querySelector(".kicker")?.textContent.replace(/^[0-9]+/, "").trim() || "";
  document.body.classList.toggle("is-intro", stopIndex === 0);
}

function updateHeaderState() {
  const threshold = Math.max(80, hero.offsetHeight - 90);
  document.body.classList.toggle("is-past-hero", window.scrollY > threshold);
}

async function hideActiveSlide() {
  if (activeSlide === null) return Promise.resolve();
  const slide = slides[activeSlide];
  const lines = getLines(slide).reverse();
  return gsap.to(lines, {
    autoAlpha: 0,
    y: 14,
    duration: reducedMotion ? 0.01 : TEXT_EXIT_DURATION,
    stagger: reducedMotion ? 0 : TEXT_STAGGER,
    ease: "power2.inOut",
    onComplete: () => {
      slide.classList.remove("is-active");
      gsap.set(slide, { autoAlpha: 0 });
      activeSlide = null;
    },
  });
}

async function showSlide(stopIndex) {
  if (stopIndex <= 0) return;
  const slideIndex = stopIndex - 1;
  const slide = slides[slideIndex];
  const lines = getLines(slide);

  slides.forEach((item, index) => {
    if (index !== slideIndex) {
      item.classList.remove("is-active");
      gsap.set(item, { autoAlpha: 0 });
      gsap.set(getLines(item), { autoAlpha: 0, y: 16 });
    }
  });

  slide.classList.add("is-active");
  gsap.set(slide, { autoAlpha: 1 });
  gsap.set(lines, { autoAlpha: 0, y: 16 });
  activeSlide = slideIndex;

  await gsap.to(lines, {
    autoAlpha: 1,
    y: 0,
    duration: reducedMotion ? 0.01 : TEXT_ENTER_DURATION,
    stagger: reducedMotion ? 0 : TEXT_STAGGER,
    ease: "power2.out",
  });
}

async function goToStop(nextStop, { jump = false, force = false } = {}) {
  if (nextStop < 0 || nextStop >= STOP_FRAMES.length) return;
  if (nextStop === currentStop && !force) return;

  isTransitioning = true;
  document.body.classList.add("is-switching");

  if (jump || nextStop < currentStop) {
    await hideActiveSlide();
    ++playbackToken;
    await seekToFrame(STOP_FRAMES[nextStop]);
  } else {
    await Promise.all([
      hideActiveSlide(),
      playToFrame(STOP_FRAMES[nextStop]),
    ]);
  }

  currentStop = nextStop;
  setInterface(currentStop);
  await showSlide(currentStop);

  isTransitioning = false;
  document.body.classList.remove("is-switching");

  flushPendingNavigation();
}

function requestStop(nextStop, options = {}) {
  if (isTransitioning) {
    pendingAbsoluteNavigation = { nextStop, options };
    pendingStepDelta = 0;
    return;
  }
  goToStop(nextStop, options);
}

function requestStep(direction, options = {}) {
  if (isTransitioning) {
    pendingStepDelta = Math.max(-STOP_FRAMES.length, Math.min(STOP_FRAMES.length, pendingStepDelta + direction));
    return;
  }
  goToStop(currentStop + direction, options);
}

function flushPendingNavigation() {
  if (isTransitioning) return;

  if (pendingAbsoluteNavigation) {
    const pending = pendingAbsoluteNavigation;
    pendingAbsoluteNavigation = null;
    requestStop(pending.nextStop, pending.options);
    return;
  }

  if (pendingStepDelta === 0) return;
  const direction = Math.sign(pendingStepDelta);
  const nextStop = currentStop + direction;
  if (nextStop < 0 || nextStop >= STOP_FRAMES.length) {
    pendingStepDelta = 0;
    return;
  }
  pendingStepDelta -= direction;
  requestStep(direction, direction < 0 ? { jump: true } : {});
}

async function playIntroFromLogo(event) {
  event?.preventDefault();
  if (isTransitioning) return;

  closeChapterMenu();
  isTransitioning = true;
  document.body.classList.add("is-switching");

  await hideActiveSlide();
  ++playbackToken;
  currentStop = 0;
  setVideoFrame(0);
  setInterface(0);
  window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });

  await playToFrame(STOP_FRAMES[1]);
  currentStop = 1;
  setInterface(currentStop);
  await showSlide(currentStop);

  isTransitioning = false;
  document.body.classList.remove("is-switching");
}

function openChapterMenu() {
  if (!chapterMenu || isChapterMenuOpen) return;
  isChapterMenuOpen = true;
  chapterMenu.hidden = false;
  document.body.classList.add("is-menu-open");
  menuButton?.classList.add("is-open");
  menuButton?.setAttribute("aria-expanded", "true");

  gsap.killTweensOf([chapterMenu, ...chapterMenuItems]);
  gsap.fromTo(
    chapterMenu,
    { autoAlpha: 0, y: -8 },
    { autoAlpha: 1, y: 0, duration: reducedMotion ? 0.01 : 0.25, ease: "power2.out" },
  );
  gsap.fromTo(
    chapterMenuItems,
    { autoAlpha: 0, y: -6 },
    {
      autoAlpha: 1,
      y: 0,
      duration: reducedMotion ? 0.01 : 0.28,
      stagger: reducedMotion ? 0 : 0.055,
      ease: "power2.out",
    },
  );
}

function closeChapterMenu() {
  if (!chapterMenu || !isChapterMenuOpen) return;
  isChapterMenuOpen = false;
  document.body.classList.remove("is-menu-open");
  menuButton?.classList.remove("is-open");
  menuButton?.setAttribute("aria-expanded", "false");

  gsap.killTweensOf([chapterMenu, ...chapterMenuItems]);
  gsap.to(chapterMenuItems, {
    autoAlpha: 0,
    y: -4,
    duration: reducedMotion ? 0.01 : 0.12,
    stagger: reducedMotion ? 0 : 0.025,
    ease: "power2.in",
  });
  gsap.to(chapterMenu, {
    autoAlpha: 0,
    y: -8,
    duration: reducedMotion ? 0.01 : 0.18,
    delay: reducedMotion ? 0 : 0.05,
    ease: "power2.in",
    onComplete: () => {
      if (!isChapterMenuOpen) chapterMenu.hidden = true;
    },
  });
}

function toggleChapterMenu() {
  if (isChapterMenuOpen) {
    closeChapterMenu();
  } else {
    openChapterMenu();
  }
}

function jumpToMenuStep(step) {
  closeChapterMenu();
  window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  requestStop(step, { jump: true, force: true });
}

function atHeroTop() {
  return window.scrollY <= 2 && hero.getBoundingClientRect().top >= -2;
}

function onWheel(event) {
  if (!atHeroTop()) return;

  const movingDown = event.deltaY > 0;
  const canLeaveHero = currentStop === STOP_FRAMES.length - 1 && movingDown;
  if (canLeaveHero) return;

  event.preventDefault();

  if (movingDown) {
    requestStep(1);
  } else {
    requestStep(-1, { jump: true });
  }
}

function onKeyDown(event) {
  if (!atHeroTop()) return;
  if (["ArrowDown", "PageDown", " "].includes(event.key)) {
    event.preventDefault();
    requestStep(1);
  }
  if (["ArrowUp", "PageUp"].includes(event.key)) {
    event.preventDefault();
    requestStep(-1, { jump: true });
  }
}

function onTouchStart(event) {
  isTouchingHero = atHeroTop();
  touchStartY = event.touches[0].clientY;
  touchLastY = touchStartY;
  touchHandled = false;
}

function shouldCaptureTouch(distance) {
  if (!isTouchingHero || !atHeroTop()) return false;
  const movingDown = distance > 0;
  return !(currentStop === STOP_FRAMES.length - 1 && movingDown);
}

function onTouchMove(event) {
  if (!event.touches.length) return;
  const currentY = event.touches[0].clientY;
  const distance = touchStartY - currentY;
  const instantDelta = touchLastY - currentY;
  touchLastY = currentY;

  if (!shouldCaptureTouch(distance || instantDelta)) return;
  event.preventDefault();

  if (touchHandled || Math.abs(distance) < 42) return;
  touchHandled = true;
  requestStep(distance > 0 ? 1 : -1, { jump: distance < 0 });
}

function onTouchEnd() {
  isTouchingHero = false;
  touchHandled = false;
}

function updateLoading(target) {
  loadProgress = Math.max(loadProgress, Math.min(target, 100));
  const progress = Math.round(loadProgress);
  loadingNumber.textContent = String(progress).padStart(2, "0");
  loadingBar.style.width = `${loadProgress}%`;
  preloadMeter?.classList.toggle("is-complete", progress >= 100);
  if (preloadCircle) {
    const circumference = 97.39;
    preloadCircle.style.strokeDashoffset = String(circumference * (1 - loadProgress / 100));
  }
}

function testVideoPreload() {
  if (!videoSource || !videoSourceUrl) return;
  ++playbackToken;
  hasPrimedVideo = false;
  loadProgress = 0;
  loading.classList.remove("is-finished");
  updateLoading(0);
  preloadMeter?.classList.remove("is-complete");
  video.pause();
  videoSource.src = `${videoSourceUrl}?preloadTest=${Date.now()}`;
  video.load();
  primeVideoFrame();
}

function finishLoading() {
  updateLoading(100);
  setTimeout(() => loading.classList.add("is-finished"), 250);
}

function showVideoFallback() {
  loading.hidden = true;
  fallback.hidden = false;
  fallback.style.display = "grid";
}

function init() {
  currentStop = 0;
  activeSlide = null;
  window.scrollTo(0, 0);
  setVideoFrame(0);
  setInterface(0);
}

video.addEventListener("progress", () => {
  if (!video.duration || !video.buffered.length) return;
  const buffered = video.buffered.end(video.buffered.length - 1);
  updateLoading((buffered / video.duration) * 92);
});

video.addEventListener("loadedmetadata", () => {
  init();
  updateLoading(35);
  primeVideoFrame();
});

video.addEventListener("loadeddata", () => updateLoading(70));
video.addEventListener("canplay", primeVideoFrame);
video.addEventListener("error", showVideoFallback);
preloadMeter?.addEventListener("click", testVideoPreload);

stepButtons.forEach((button) => {
  button.addEventListener("click", () => requestStop(Number(button.dataset.step), { jump: true, force: true }));
});

homeLink?.addEventListener("click", playIntroFromLogo);
menuButton?.addEventListener("click", toggleChapterMenu);
chapterMenuItems.forEach((button) => {
  button.addEventListener("click", () => jumpToMenuStep(Number(button.dataset.menuStep)));
});

languageToggle?.addEventListener("click", () => {
  currentLanguage = currentLanguage === "en" ? "zh" : "en";
  localStorage.setItem("haikou-language", currentLanguage);
  applyLanguage(currentLanguage);
});

document.addEventListener("click", (event) => {
  if (!isChapterMenuOpen) return;
  if (chapterMenu?.contains(event.target) || menuButton?.contains(event.target)) return;
  closeChapterMenu();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeChapterMenu();
});

window.addEventListener("wheel", onWheel, { passive: false });
window.addEventListener("scroll", updateHeaderState, { passive: true });
window.addEventListener("keydown", onKeyDown);
hero.addEventListener("touchstart", onTouchStart, { passive: true });
hero.addEventListener("touchmove", onTouchMove, { passive: false });
hero.addEventListener("touchend", onTouchEnd, { passive: true });
hero.addEventListener("touchcancel", onTouchEnd, { passive: true });
updateHeaderState();

video.load();
primeVideoFrame();

setTimeout(() => {
  if (!loading.classList.contains("is-finished") && video.readyState >= 1) {
    init();
    finishLoading();
  }
}, 1200);
