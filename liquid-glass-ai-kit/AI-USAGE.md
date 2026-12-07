# Liquid Glass AI Kit · AI 使用说明

> 面向：AI coding agent、自动化网页生成器、后续维护者  
> 对应版本：当前目录的 `index.html` / `css/*` / `js/*`  
> 先读这份文档，再改代码。这里是「如何安全复用」，不是组件宣传页。

---

## 0. 给 AI 的即用提示词

把下面这段直接交给另一个 agent，可以省掉它乱改 CSS 的概率：

```text
你在一个名为 Liquid Glass AI Kit 的纯静态组件套件中工作。先读项目根目录的 AI-USAGE.md。

硬性规则：
1. 先复制整套 css/ 和 js/，以 index.html 为骨架；不要只摘 components.css 里的几行样式。
2. 五个 CSS 的顺序必须是：tokens → glass → layout → components → editorial。
3. 不要引入高饱和度的紫色/青色/粉色渐变；颜色只使用 var(--accent)、var(--success)、var(--focus)、var(--danger)。
4. 保留 <html data-theme="light|dark" data-glass="clear|tinted|frosted">、SVG #lg-refract、.wallpaper 和页面底部两个 <script>。
5. 新按钮自动有按压反馈；运行时插入的 .glass--glow 需要调用 LiquidGlass.init(container)。
6. 不要复用 demo 里的固定 ID 去放你自己的第二个组件；交互见 AI-USAGE.md 的「固定 ID」表。
7. 完成后检查：控制台 0 报错、1440/390/320 无横向溢出、浅色/深色/减少动效各一次。
```

---

## 1. 这是什么

一套纯 HTML / CSS / JS 的液态玻璃组件套件：

- 无构建步骤、无 npm、无运行时依赖。
- 五个 CSS 文件 + 两个 JS 文件。
- 16 个可触摸组件，浅色 / 深色、桌面 / 手机、鼠标 / 触屏。
- 材质语言：暖纸、炭黑、黄铜（仅状态色）、玻璃折射、弹簧。
- 设计参考：PDAim 的黑白与点阵、Incipit 的编辑式排版、Apple 的响应/弹簧原则、Emil Kowalski 的 hover/pointer 规则。

**它不是**一个可以按需 tree-shake 的组件库；它更像一个**可直接改造的页面模板 + 组件配方**。

---

## 2. 文件地图

```text
index.html                 完整页面模板（首屏、五个分区、两个 dialog、toast 容器）
starter.html               最小可运行模板（壁纸 + SVG + 一张玻璃卡 + 按钮 + toast + 主题切换）
css/
  tokens.css               颜色、字体、动效、玻璃 token；主题和玻璃模式
  glass.css                .glass / .glass--refract / .glass-sheen / 壁纸 / 透镜
  layout.css               页面骨架、栅格、通用布局
  components.css           所有组件的结构与状态
  editorial.css            黑白编辑式视觉层；必须最后加载
js/
  spring.js                response + damping 的小弹簧（LG.spring）
  app.js                   主题、玻璃、控件、手势、抽屉、Toast、按压反馈、全局 API
screenshots/               当前设计的验收截图
README.md                  给人看的项目说明
AI-USAGE.md                本文件：给 AI 的复用说明
AGENTS.md                  根目录短约束，agent 通常会自动读取
```

### 2.1 CSS 加载顺序（不能改）

```html
<link rel="stylesheet" href="css/tokens.css" />
<link rel="stylesheet" href="css/glass.css" />
<link rel="stylesheet" href="css/layout.css" />
<link rel="stylesheet" href="css/components.css" />
<link rel="stylesheet" href="css/editorial.css" />
```

原因：后两层会用更具体的 `html[data-theme]`、`.demo__stage`、`.hero__stage` 规则覆盖前面的默认样式。单独摘 `components.css` 会得到一套没有 token、没有黑白覆盖、没有正确玻璃底色的半成品。

### 2.2 JS 加载顺序（不能提前）

```html
<script src="js/spring.js"></script>
<script src="js/app.js"></script>
```

必须放在 `</body>` 前。`app.js` 在加载时立即查询 DOM 并绑定事件；放在 `<head>` 会导致大量 `null` 引用。

`spring.js` 必须先于 `app.js`。

### 2.3 首屏预置脚本

`index.html` 的 `<head>` 里有一段内联脚本，负责：

- 读取 `localStorage` 的 `lg:theme` / `lg:glass` / `lg:blur` / `lg:chroma` / `lg:motion`。
- 在首帧前设置 `data-theme`、`data-glass`、`--glass-blur`、`--chroma`。
- 判断 Chromium 并加上 `is-chromium`，决定是否启用 SVG 折射。
- 根据系统 `prefers-reduced-motion` 加 `reduced-motion`。

**复制页面时要把这段一起复制。** 如果省略，页面仍能运行，但会出现主题闪烁、Chromium 折射不启用、系统减少动效不生效等问题。

---

## 3. 快速开始

### 3.1 最稳的复用方式（推荐）

1. 复制整个项目目录（或至少 `index.html` + `css/` + `js/`）。
2. 用 `index.html` 当骨架，替换五个 demo 分区里的业务内容。
3. 保留：`<html>` 的两个 data 属性、预置脚本、壁纸、SVG filter、`#toastStack`、底部两个 script。
4. 需要新页面时，把同一套 head / 壁纸 / script 复制过去。

如果只想要一个干净的起点，直接复制 **`starter.html`**：它已经接好壁纸、SVG 折射、玻璃卡、按压按钮、主题切换和 Toast，加载后没有缺失组件的报错。它适合作为新页面的第一版；需要完整 16 个组件时再参考 `index.html`。

```text
index.html 是「完整可运行样板」；starter.html 是「最小可运行起点」。
```

### 3.2 本地打开

直接双击 `index.html` 即可。若浏览器限制了 `file://` 的 `localStorage`，偏好不会保存，但页面照常工作。

更接近生产：

```bash
cd D:\code\liquid-glass-ai-kit
python -m http.server 8080
# http://localhost:8080
```

### 3.3 最小 HTML 骨架

> 下面代码用于说明最少结构；**完整可运行版本是 [starter.html](starter.html)**，它包含预置脚本、壁纸、SVG 滤镜和 Toast。实际复用建议直接从 starter.html 开始，而不是手抄这一段。

下面是一个最小可运行页面；实际复用建议保留完整壁纸/SVG/预置脚本，而不是省略。

```html
<!doctype html>
<html lang="zh-CN" data-theme="light" data-glass="clear">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport"
      content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content" />
    <meta name="color-scheme" content="dark light" />
    <meta id="themeColor" name="theme-color" content="#f2f1ed" />

    <link rel="stylesheet" href="css/tokens.css" />
    <link rel="stylesheet" href="css/glass.css" />
    <link rel="stylesheet" href="css/layout.css" />
    <link rel="stylesheet" href="css/components.css" />
    <link rel="stylesheet" href="css/editorial.css" />
  </head>
  <body>
    <!-- 玻璃需要折射的东西；建议保留 -->
    <div class="wallpaper" aria-hidden="true">
      <div class="wallpaper__blobs">
        <span class="blob blob--1"></span><span class="blob blob--2"></span><span class="blob blob--3"></span>
        <span class="blob blob--4"></span><span class="blob blob--5"></span><span class="blob blob--6"></span>
      </div>
      <div class="wallpaper__beam"></div>
      <div class="wallpaper__vignette"></div>
      <div class="wallpaper__grain"></div>
    </div>

    <!-- Chromium 的 SVG 位移滤镜；id 必须叫 lg-refract -->
    <svg width="0" height="0" aria-hidden="true" style="position:absolute">
      <defs>
        <filter id="lg-refract" x="-20%" y="-20%" width="140%" height="140%"
          color-interpolation-filters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.0065 0.0105"
            numOctaves="1" seed="11" result="noise" />
          <feGaussianBlur in="noise" stdDeviation="1.1" result="softNoise" />
          <feDisplacementMap in="SourceGraphic" in2="softNoise" scale="18"
            xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>

    <main id="main">
      <div class="demo__stage" style="max-width: 520px; margin: 80px auto;">
        <button class="gbtn glass glass--glow glass--refract" type="button">
          Get started
        </button>
      </div>
    </main>

    <div class="toast-stack" id="toastStack" role="status" aria-live="polite"></div>

    <script src="js/spring.js"></script>
    <script src="js/app.js"></script>
  </body>
</html>
```

> 这个例子里省略了首屏预置脚本和完整 header。正式页面请从 `index.html` 复制完整 head、预置脚本、header 和 footer。

---

## 4. 设计契约（改样式前必读）

### 4.1 主题与玻璃模式

```html
<html data-theme="light" data-glass="clear">
```

- `data-theme="light" | "dark"`：暖纸 / 炭黑。
- `data-glass="clear" | "tinted" | "frosted"`：清透 / 着色 / 磨砂。
- 不要只在局部元素上切换主题；CSS 以 `html[data-theme]` 为根。
- 运行时改状态优先用 API：`LiquidGlass.setTheme()`、`LiquidGlass.setGlassMode()`。

### 4.2 颜色只用于状态

| Token | 用途 |
| --- | --- |
| `--bg` / `--bg-2` | 纸面 / 面板底 |
| `--text` / `--text-2` / `--text-3` | 主文字 / 次文字 / 弱文字 |
| `--line` / `--line-strong` | 细线 / 强分隔 |
| `--accent` | 黄铜：进度、旋钮弧线、Pro 边线、焦点状态 |
| `--success` | 苔绿：Live、成功 Toast |
| `--focus` | 冷灰紫：键盘焦点圈 |
| `--danger` | 暗红：收藏、错误 |
| `--glass-bg` / `--glass-border` / `--glass-highlight` | 玻璃材质 |

**不要**新增高饱和紫、青、粉、亮蓝渐变。这个套件的辨识度来自黑白 + 极少状态色；多一种颜色就会花。

### 4.3 玻璃放在暗色样板上

浅色主题里，浅玻璃直接放在纸面上会显得脏。页面里所有玻璃组件都放在 `.demo__stage` 深色样板里：

```html
<div class="demo__stage">
  <!-- 玻璃组件 -->
</div>
```

如果你不用 `.demo__stage`，请自己给玻璃一个明确的暗色/深色背景，或使用 `glass--tinted` 等更实的模式。不要把浅玻璃叠在另一层浅玻璃上。

### 4.4 运行时变量

| 变量 | 值 | 来源 |
| --- | --- | --- |
| `--glass-blur` | 6–40px | Slider / `LiquidGlass.setBlur()` |
| `--chroma` | 0–1 | Dial / `LiquidGlass.setKnob(0..100)` |
| `--accent` 等 | 主题 token | tokens.css |

---

## 5. 组件复用等级

这是给 AI 最重要的一张表：哪些是「复制即用」，哪些「必须保留固定 ID / 自己接线」。

| 组件 | 核心选择器 / ID | 复用等级 |
| --- | --- | --- |
| 玻璃表面 | `.glass`、`.glass--refract`、`.glass--glow` | **高**：复制即可；动态插入调用 `init` |
| 方向性按压 | `button`、`.gbtn`、`.nav-cta` | **高**：委托事件，新增按钮自动生效 |
| 天光/指针 sheen | `.glass--glow` | **高**：静态自动；动态 `initSheen/init` |
| Toast | `#toastStack` + `LiquidGlass.toast()` | **高**：需要容器，API 完整 |
| 底部抽屉 | `dialog.sheet` | **高**：加载时可自动初始化；动态 `initSheet` |
| 主题/玻璃/模糊/色度 | API | **高**：`setTheme` / `setGlassMode` / `setBlur` / `setKnob` |
| Segmented | `#segmented`、`.segmented__btn` | **中**：视觉可复用，交互绑定固定 ID |
| 三个开关 | `#lensSwitch`、`#hapticsSwitch`、`#motionSwitch` | **中**：交互绑定固定 ID |
| Slider | `#blurTrack`、`#blurSlider` | **中**：交互绑定固定 ID；也可用 `setBlur` 自建 |
| Dial | `#auroraKnob` | **中**：交互绑定固定 ID；也可用 `setKnob` 自建 |
| Search | `#search`、`#searchInput`、`#searchResults` | **中/低**：完整交互绑定 demo 结构 |
| Composer | `#composer`、`#thread`、`#sendBtn`、`#toolsSelect`、`#modelSelect` | **中/低**：完整交互绑定 demo 结构 |
| Navigation bar | `#navdemo`、`#pagesBtn`、`#pagesItem` | **中/低**：Pages 菜单绑定 demo 结构 |
| Floating tab bar | `.tabbar`、`#tabPanel` | **中/低**：标签切换绑定 demo 结构 |
| Player | `#player`、`#playBtn`、`#playerRange` 等 | **中/低**：播放器逻辑绑定 demo 结构 |
| 指针透镜 | `#lens` + `#heroStage` | **低**：只对 hero stage 生效；可删 |
| 滚动进度 | `#scrollProgress` | **低**：可删 |

---

## 6. 组件配方

### 6.1 玻璃表面

```html
<div class="glass glass--refract glass--glow" aria-label="玻璃卡片">
  <p>内容</p>
</div>
```

- `.glass` 自带 `position: relative`、`isolation: isolate`、边框、圆角、背景、`backdrop-filter`、内高光。
- `.glass--refract`：Chromium 下用 SVG `#lg-refract` 做真实背景弯折；其他浏览器自动回退。
- `.glass--glow`：指针进入时的柔光层；`app.js` 会自动插入 `.glass-sheen`，不要手动写。
- 新表面在页面加载前存在：自动初始化。
- 运行时插入：`LiquidGlass.init(container)` 或 `LiquidGlass.initSheen(el)`。

**不要**再给 `.glass--glow` 写会随指针变化的 `background-image` 径向渐变；那是旧实现，会跳。当前实现是独立 sheen 层 + `transform`/`opacity`。

### 6.2 按钮 + 按压反馈

```html
<button class="gbtn glass glass--glow glass--refract" type="button">
  Get started
</button>

<button class="icon-btn" type="button" aria-label="关闭">…</button>
```

- `app.js` 在 document 上委托 `pointerdown/pointermove/pointerup`，所以**新增的按钮自动有方向性按压**，不需要初始化。
- 按压：向鼠标方向最多移动 3.5–7.5px（随按钮尺寸），沿按压轴最多压缩约 4.5%；按住移动时持续朝当前鼠标位置偏移；松手 spring 回位。
- 只对 `button`、`.gbtn`、`.nav-cta` 生效；菜单项、搜索结果行、抽屉列表行不做位移。
- 按压使用独立的 `translate` / `scale` 属性。**不要**在 CSS 里给这些按钮再写 `translate`/`scale`，否则会被内联样式覆盖；需要额外动画时用 `transform`。
- 禁用按钮用 `disabled` 或 `aria-disabled="true"`，按压会自动跳过。
- 触屏不启用方向性按压，保留原有的 `:active`；键盘激活不位移。

### 6.3 Segmented control

```html
<div class="segmented" id="segmented" data-index="0"
  role="radiogroup" aria-label="玻璃材质">
  <span class="segmented__thumb" aria-hidden="true"></span>
  <button class="segmented__btn" type="button" role="radio"
    aria-checked="true" data-glass-mode="clear">Clear</button>
  <button class="segmented__btn" type="button" role="radio"
    aria-checked="false" data-glass-mode="tinted">Tinted</button>
  <button class="segmented__btn" type="button" role="radio"
    aria-checked="false" data-glass-mode="frosted">Frosted</button>
</div>
```

- 交互绑定 `#segmented`。页面里只应有一个；新页面复用请保留这个 ID / 改 app.js。
- 点击、横向拖动、← → 都能切换；拖动时实时改变玻璃。
- 程序化切换：`LiquidGlass.setGlassMode("frosted")`。

### 6.4 Switch

```html
<button class="switch" id="lensSwitch" type="button"
  role="switch" aria-checked="true" aria-label="指针透镜">
  <span class="switch__thumb" aria-hidden="true"></span>
</button>
```

- 交互绑定三个固定 ID：`#lensSwitch`、`#hapticsSwitch`、`#motionSwitch`。
- 新增开关需要自己写点击/键盘逻辑，或复用这三个 ID 的 demo。
- 按压反馈自动生效（它是 `button`）。

### 6.5 Slider / Dial

Slider 结构：

```html
<div class="slider" id="blurSlider">
  <div class="slider__head"><span>Glass blur</span><span id="blurValue">18 px</span></div>
  <div class="slider__track" id="blurTrack" role="slider" tabindex="0"
    aria-valuemin="6" aria-valuemax="40" aria-valuenow="18">
    <div class="slider__rail" aria-hidden="true"></div>
    <div class="slider__fill" aria-hidden="true"></div>
    <div class="slider__thumb" aria-hidden="true"></div>
    <div class="slider__bubble" id="blurBubble" aria-hidden="true">18 px</div>
  </div>
</div>
```

Dial 结构：

```html
<div class="knob" id="auroraKnob" role="slider" tabindex="0"
  aria-valuemin="0" aria-valuemax="100" aria-valuenow="20">
  <div class="knob__ticks" id="knobTicks" aria-hidden="true"></div>
  <div class="knob__arc" id="knobArc" aria-hidden="true"></div>
  <div class="knob__dial" aria-hidden="true">
    <span class="knob__pointer"></span><span class="knob__hub"></span>
  </div>
</div>
```

- 两个控件的完整交互绑定 `#blurTrack` / `#auroraKnob`；不要重复 ID。
- 程序化控制：`LiquidGlass.setBlur(24)`、`LiquidGlass.setKnob(60)`。

### 6.6 Search / Composer / Tabs / Player

这些组件的视觉与 HTML 结构可以完整复用，但 **JS 是这段 demo 的控制器**，绑定固定 ID：

| 组件 | 必要结构 / ID | 行为 |
| --- | --- | --- |
| Search | `#search`、`#searchInput`、`#searchResults`、`#searchClear`、`#searchSubmit` | 聚焦展开、模糊筛选、↑↓/Enter/Esc |
| Composer | `#composer`、`#composer textarea`、`#thread`、`#sendBtn`、`#toolsSelect`、`#modelSelect` | 发送、气泡、工具/模型菜单、语音、附件 |
| Tabs | `.tabbar`、`[role=tab]`、`#tabPanel`、`#tabPanelTitle` | 选中项展开、面板切换 |
| Player | `#player`、`#playBtn`、`#prevBtn`、`#nextBtn`、`#playerRange`、`#playerHeart` | 播放、切歌、进度、收藏 |

复用方式：

1. **整页复用**：保留 `index.html` 的对应区块和 ID，改文案/数据；最稳。
2. **只复用视觉**：复制 `.search` / `.composer` / `.tabbar` / `.player` 的 HTML，自己写交互；不要指望 `app.js` 自动接管第二份。
3. 不要复制两个相同 ID；如果页面需要两个搜索组件，复制后改 ID，并写自己的 JS。

完整结构见 `index.html` 的 `#input` 与 `#navigation`、`#surfaces` 分区。

### 6.7 Bottom sheet

```html
<button class="gbtn glass glass--glow" type="button" data-sheet-open="mySheet">
  Open sheet
</button>

<dialog class="sheet" id="mySheet" aria-labelledby="mySheetTitle">
  <div class="sheet__panel glass glass--glow glass--refract">
    <div class="sheet__grabber" aria-hidden="true"></div>
    <div class="sheet__head">
      <div><h2 id="mySheetTitle">Glass, with detents.</h2></div>
      <button class="sheet__close" type="button" data-sheet-close aria-label="关闭">×</button>
    </div>
    <div class="sheet__rows">…</div>
  </div>
</dialog>
```

- 页面加载时，`app.js` 会自动初始化所有 `dialog.sheet`（包括新增的静态 dialog）。
- 运行时插入：`LiquidGlass.initSheet(dialog)`。
- `data-sheet-open="id"` 会在 `initSheet` 执行时绑定；如果触发器是后插入的，直接用 `LiquidGlass.openSheet("mySheet")`。
- 支持：拖拽 grabber 关闭、Esc/cancel、点击 backdrop、`[data-sheet-close]` 关闭。
- `LiquidGlass.openSheet(idOrDialog)` / `closeSheet(idOrDialog)` 可直接控制。
- 不要在同一个页面重复 `id`。

### 6.8 Toast

页面必须有：

```html
<div class="toast-stack" id="toastStack" role="status" aria-live="polite"></div>
```

调用：

```js
LiquidGlass.toast({
  title: "Saved",
  message: "你的改动已经保存。",
  tone: "success",      // 可选：成功样式
  icon: "bell"          // 可选：铃铛 / info
});
```

- 自动 4.4 秒退场；点击卡片或关闭按钮也可关闭；最多保留 3 条。
- 当前 API 不支持自定义时长；需要自定义时改 `showToast()` 或自己实现。
- Toast 需要 `#toastStack`，否则不显示（不会报错）。

### 6.9 Pointer lens / Scroll progress

- 指针透镜：`#lens` + `#heroStage`。只在 hero stage 上跟随鼠标；没有 hero 可删掉 `#lens`，不影响其他组件。
- 滚动进度：`#scrollProgress`，可删。
- 顶部导航：`.site-header` / `.nav-glass` 不是必须；如果你的页面没有 sticky header，可以删掉对应 HTML。

---

## 7. JS API

`app.js` 加载后会暴露 `window.LiquidGlass`。

| 方法 | 参数 | 说明 |
| --- | --- | --- |
| `LiquidGlass.setTheme(theme)` | `"light" \| "dark"` | 切换并持久化；直接 API 调用不做 view-transition 动画 |
| `LiquidGlass.setGlassMode(mode)` | `"clear" \| "tinted" \| "frosted"` | 更新 `<html data-glass>`；同步存在的 segmented |
| `LiquidGlass.setBlur(px)` | `6..40` | 更新全局玻璃模糊与相关读数；持久化 |
| `LiquidGlass.setKnob(value)` | `0..100` | 更新 `--chroma` 与旋钮状态；持久化 |
| `LiquidGlass.toast(options)` | `{ title, message, tone?, icon? }` | 需要 `#toastStack`；4.4s 自动关闭 |
| `LiquidGlass.init(root?)` | 容器或省略 | 扫描子树中的 `.glass--glow` 与 `dialog.sheet`；可重复调用 |
| `LiquidGlass.initSheen(el)` | 单个元素 | 初始化一个玻璃表面上的 sheen；精确指针才生效 |
| `LiquidGlass.initSheet(dialog)` | `<dialog>` | 初始化抽屉；重复调用安全 |
| `LiquidGlass.openSheet(idOrDialog)` | ID 或 dialog | 打开已初始化的抽屉 |
| `LiquidGlass.closeSheet(idOrDialog)` | ID 或 dialog | 关闭抽屉 |

示例：

```js
LiquidGlass.setTheme("dark");
LiquidGlass.setGlassMode("frosted");
LiquidGlass.setBlur(26);
LiquidGlass.setKnob(72);

LiquidGlass.toast({
  title: "Glass ready",
  message: "组件已加载。",
  tone: "success"
});
```

动态内容：

```js
const wrap = document.createElement("div");
wrap.innerHTML = `
  <div class="glass glass--glow glass--refract">New surface</div>
  <button class="gbtn glass glass--glow" data-sheet-open="newSheet">Open</button>
  <dialog class="sheet" id="newSheet">
    <div class="sheet__panel glass glass--glow">
      <div class="sheet__grabber"></div>
      <div class="sheet__head"><h2>New sheet</h2>
        <button class="sheet__close" data-sheet-close>×</button></div>
    </div>
  </dialog>`;
document.body.append(wrap);
LiquidGlass.init(wrap);      // sheen + sheet 初始化
LiquidGlass.openSheet("newSheet");
```

### 7.1 API 的边界

- `init()` **不会**重新接线 Search / Composer / Tabs / Player / Segmented / Slider / Dial；这些仍绑定 demo 的固定 ID。
- `init()` 会为新的 `.glass--glow` 插入 sheen，并初始化新的 `dialog.sheet`。
- 按压反馈不需要任何初始化；它是 document 级委托，新增按钮自动生效。
- `setTheme` 不会自动更新你自己的主题切换按钮状态；如果你有自定义按钮，自己同步 `aria-pressed`。
- `setGlassMode` 只在 `#segmented` 存在时同步它。

---

## 8. 新增组件的工作流

给 AI 的推荐步骤：

1. 决定是「整页复用」还是「只取一个组件」。
   - 整页：复制 `index.html`，替换内容，保留 head/body 骨架。
   - 单组件：复制对应 HTML + 五个 CSS + 两个 JS；保留必要 ID；缺的 demo 区块会被 `app.js` 跳过。
2. 新玻璃表面加 `.glass`，需要折射加 `.glass--refract`，需要指针柔光加 `.glass--glow`。
3. 新按钮用 `<button>` / `.gbtn` / `.nav-cta`，不要自己实现按压；不要给按钮写 `translate`/`scale` CSS。
4. 新抽屉用 `dialog.sheet` + `.sheet__panel`；静态页面加载前存在会自动初始化；动态插入后调用 `initSheet`/`init`。
5. 新 Toast 用 API；确保 `#toastStack` 存在。
6. 动态插入的玻璃/抽屉用 `LiquidGlass.init(container)`。
7. 跑 QA。

### 8.1 在 React / Vue / Svelte 中使用

这个包不是 npm 组件库；推荐把它当**页面模板**或**静态路由**：

- 在应用入口按顺序 import 五个 CSS；把壁纸/SVG defs 放在应用壳层一次。
- `app.js` 是单页 demo 控制器，不是响应式组件。若框架会反复挂载/卸载 DOM，不要直接依赖它接管所有状态。
- 如果必须按组件拆：
  - 复制所需的 CSS 类与 HTML。
  - 自己管理 `data-theme` / `data-glass`。
  - 保留按钮的 `button` 结构，按压会自动生效。
  - 需要 sheen 的话，在每次渲染后调用 `LiquidGlass.initSheen(el)`；注意 React 重新渲染会移除 sheen 子节点。
  - 需要抽屉时，挂载后调用 `LiquidGlass.initSheet(dialogRef.current)`。
- 不要在 CSS Module 里重命名 `.glass` 等类；整套选择器依赖这些名字。

---

## 9. 常见错误（AI 最容易犯）

1. 只复制 `components.css`，没有 `tokens.css` / `glass.css` → 颜色、玻璃、sheen 全错。
2. 把 `app.js` 放到 `<head>` → 所有查询为 null，交互全死。
3. 把 `editorial.css` 放到 `components.css` 前面 → 黑白覆盖失效。
4. 复制了 `index.html` 但删掉 `#toastStack` → `LiquidGlass.toast()` 静默失败。
5. 删掉 SVG `#lg-refract` 或改 id → Chromium 折射回退或失效。
6. 在按钮 CSS 里写 `translate` / `scale` → 被按压反馈内联样式覆盖；用 `transform`。
7. 给 `.glass--glow` 写 `background-image` 径向高光 → 会与 sheen 冲突，重新引入生硬跳变。
8. 用高饱和紫/青/粉渐变 → 破坏黑白设计契约。
9. 动态插入 `.glass--glow` 不调用 `init` → 没有指针柔光。
10. 复制第二个 Search / Composer / Tabs / Player 但保留相同 ID → 交互串台或只控制第一个。
11. 浅玻璃叠浅玻璃 → 对比度崩；把玻璃放到深色底或调 `data-glass`。
12. 用 `overflow: hidden` 包住整个玻璃表面（尤其含菜单）→ 菜单被裁；sheen 自己会裁，别乱裁父级。
13. 直接用 `alert` / 自写 toast → 破坏材质；用 API。
14. 删除 `viewport-fit=cover` 或 16px 输入字号 → 手机安全区/缩放问题。
15. 忽略 `prefers-reduced-motion` → 无障碍回归。

---

## 10. QA 清单

每次改动后至少做：

- [ ] 控制台 0 报错。
- [ ] 1440 / 390 / 320 宽度无横向溢出。
- [ ] 浅色 / 深色各一次；Clear / Tinted / Frosted 各一次。
- [ ] 悬停大玻璃：光斑平滑跟随，不闪回中心。
- [ ] 按钮：按下、按住移动、松手回位；菜单项/列表行不应位移。
- [ ] 抽屉：打开、Esc、点击背景、grabber 拖拽、按钮关闭。
- [ ] Toast：出现、自动消失、手动关闭、最多 3 条。
- [ ] 键盘：Tab 焦点可见，Segmented ← →，Tabs ← →，抽屉 Esc。
- [ ] 系统减少动效：没有大位移动画，反馈仍可用。
- [ ] 触屏：无粘滞 hover；输入框不触发 iOS 缩放。
- [ ] 所有 ID 唯一；所有 `href="#..."` 有对应目标。
- [ ] `node --check js/app.js` 和 `node --check js/spring.js` 通过（如果你有 Node）。

---

## 11. 设计与实现来源

- 原始控件参考：[greyd097/yzrt](https://gitee.com/greyd097/yzrt)
- 配色参考：[PDAim](https://pidanai.com/#about)
- 界面设计参考：[caelyreth/incipit](https://github.com/caelyreth/incipit) / [incipit.elm.fm](https://incipit.elm.fm/)
- Hover / pointer-tracking 规则参考：[emilkowalski/skills](https://github.com/emilkowalski/skills)
- 动效与按压原则参考：Apple *Designing Fluid Interfaces* 等 WWDC 设计内容。

复用前请自行确认上游代码、名称、字体和商标的授权范围；当前页面没有外部字体/图片资源。

---

## 12. 一句话总结

**复制整套骨架，保留五个 CSS 的顺序、两个 JS 的位置、`data-theme`/`data-glass`、SVG `#lg-refract`、`#toastStack`；新按钮自动按，新玻璃/抽屉用 `LiquidGlass.init()`。黑白为主，颜色只做状态。**
