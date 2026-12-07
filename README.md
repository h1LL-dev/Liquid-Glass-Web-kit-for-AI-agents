# Liquid Glass AI Kit

AI-ready Liquid Glass 组件套件：16 个 iOS 风格玻璃控件，纯 HTML / CSS / JS，附 `AGENTS.md`、`AI-USAGE.md` 和 `starter.html`，专门为「交给 AI agent 继续做网页」准备。无构建、无依赖。

> **AI-ready**：把整个目录交给 AI agent，先读 [AI-USAGE.md](AI-USAGE.md)；根目录的 [AGENTS.md](AGENTS.md) 是自动读取的短约束；新页面从 [starter.html](starter.html) 开始。

> 视觉方向：配色参考 [PDAim](https://pidanai.com/#about) 的黑白与极淡折射，界面结构参考 [Incipit](https://github.com/caelyreth/incipit) 与 [incipit.elm.fm](https://incipit.elm.fm/) 的安静排版、左侧索引和细线分隔。仅为设计参考，不包含对方的代码或素材。

![桌面浅色](screenshots/desktop-light.png)

## 打开方式

无需安装、无需构建，直接双击 `index.html` 即可。

只想快速做一个新页面，可以从 `starter.html` 开始；它是已验证的最小模板，包含壁纸、玻璃卡、按压按钮、主题切换和 Toast。

如果想用本地服务器（推荐，便于测试剪贴板等 API）：

```bash
cd D:\code\liquid-glass-ai-kit
python -m http.server 8080
# 打开 http://localhost:8080
```

页面没有外部依赖、没有远程字体或图片，断网也能完整运行。

## 设计概览

- **暖纸 / 炭黑**：浅色主题是 `#f2f1ed` 的暖白纸面，深色主题是 `#171716` 的炭黑；没有高饱和底色。
- **点阵与细线**：固定点阵作为玻璃的折射纹理；索引栏、组件卡和页脚都用 1px 细线分隔，而不是大面积白卡与投影。
- **黑色样板**：每个控件都放在一块深色「样板」上，玻璃本身保持清透，在浅色主题下形成强烈的黑白对比。
- **颜色只出现在状态里**：
  - 黄铜 `#8d6135 / #bd9976`：滑杆进度、旋钮弧线、播放进度、Go Pro 边线、滚动进度等「进行中」状态。
  - 苔绿 `#4c7663 / #7dad96`：Live 指示与成功 Toast。
  - 冷灰紫 `#696685 / #a19ec2`：键盘焦点圈。
  - 暗红 `#9a5255 / #c98a8a`：收藏等语义状态。
- **Chroma 旋钮**：唯一会改变全页色彩量的控件。默认 20，几乎纯黑白；向上拖动会带出非常克制的暖 / 冷 / 苔绿折射雾，到 0 恢复纯单色。

## 组件（16）

| 分区 | 组件 | 来源 / 说明 |
| --- | --- | --- |
| Hero | 圆形加号、Get started 胶囊 | 重构自「纯CSS液态玻璃」 |
| Controls | Segmented control | Clear / Tinted / Frosted 三档玻璃浓度，可拖动、键盘操作 |
| Controls | Switches | 指针透镜、触感反馈、减少动效，真实生效并本地保存 |
| Controls | Slider | 全局玻璃模糊半径，6–40px，支持拖拽 / 滚轮 / 方向键 |
| Controls | Dial | Chroma 背景色度，拖拽 / 滚轮 / 双击复位，0–100 |
| Input | Search | 聚焦展开建议、模糊筛选、↑↓ / Enter / Esc |
| Input | Prompt composer | Gemini 风格输入框、自动增高、工具与模型菜单、语音、附件、对话气泡 |
| Actions | Go Pro | 黑色玻璃 + 黄铜折射边，可切换 Pro 状态 |
| Actions | Launch | 白玻璃启动盘 + 黄铜轨道，启动倒计时与 Toast |
| Actions | Toasts | 玻璃通知、自动退场、可手动关闭 |
| Navigation | Navigation bar | 桌面胶囊导航、Pages 下拉、当前项下划线 |
| Navigation | Floating tab bar | iOS 浮动标签栏，选中项展开标签，方向键切换 |
| Surfaces | Player card | 播放 / 切歌 / 拖动进度 / 收藏 / 频谱 |
| Surfaces | Bottom sheet | 玻璃抽屉，支持拖拽关闭、Esc、点击背景 |
| System | Pointer lens | 桌面指针透镜（触屏自动关闭） |

> 参考仓库中的拟态 / 平面 demo 没有照搬，而是只保留与「液态玻璃」相关的控件，并将它们统一到同一套材质和交互里。

## 交互速查

| 操作 | 方式 |
| --- | --- |
| 切换主题 | 右上角日 / 月图标；默认浅色，偏好写入本地 |
| 玻璃浓度 | Controls 的 Segmented control（点击、横向拖动、← →） |
| 玻璃模糊 | Slider（拖拽、滚轮、← →、Home / End） |
| 背景色度 | Dial（上下拖拽、滚轮、方向键、双击回 20） |
| 搜索 | 输入即筛选，↑ ↓ 选择，Enter 跳转，Esc 关闭 |
| 发送消息 | Enter 发送，Shift + Enter 换行 |
| 导航下拉 | Navigation 区点击 Pages |
| 标签栏 | 点击，或 ← → / Home / End |
| 抽屉 | 打开后：向下拖拽、Esc、点击背景关闭 |
| 按下按钮 | 按下时向鼠标方向倾斜/压缩；按住不放时持续向鼠标当前位置偏移，释放后弹回 |
| 动效 / 透镜 / 触感 | Controls 的三个开关；系统「减少动效」会自动同步 |

## 技术说明

- **纯静态三件套**：HTML + CSS + 原生 JS，没有框架、构建步骤或第三方运行时。
- **玻璃材质**：
  - 基础层使用 `backdrop-filter: blur() saturate() brightness()`。
  - Chromium 下叠加 SVG `feTurbulence` + `feDisplacementMap` 做真正的背景弯折；触屏设备与不支持该特性的浏览器回退到纯模糊 + 高光边缘。
  - 通过 `is-chromium` 能力判断启用；`prefers-reduced-transparency` 下改为接近实色。
- **弹簧**：`js/spring.js` 是一个约 100 行的阻尼 / 响应弹簧；透镜跟随、拖拽释放等动态手势使用它，普通状态变化用 CSS transition。
- **指针光效**：Prompt composer、Search、Player card、Floating tab bar、Bottom sheet 等大面积玻璃不再把高光写进会随指针重算的 `background-image`。现在使用独立的 `.glass-sheen` 层：一个 460px 软光斑只通过 `transform` 跟随指针，光斑本身用 `opacity` 在 0.3s 内淡入、0.55s 内淡出；指针位置由 spring（response 0.32 / damping 1）平滑追随。指针离开时原地淡出，不再闪回中心；快速重新进入也会从上次位置滑入。这套交互按 [emilkowalski/skills](https://github.com/emilkowalski/skills) 的 hover / pointer-tracking 规则处理，并且只在精确指针设备上启用，减少动效时直接落位。
- **按下反馈**：指针按下立即响应，按钮通过独立的 `translate` / `scale` 属性向鼠标方向移动最多 `3.5–7.5px`（随按钮尺寸），并沿按压轴最多压缩约 `4.5%`；按住不放时持续监听 `pointermove`，方向会一直跟随鼠标当前位置，即使鼠标移出按钮也继续偏移（到最大值后停靠）。释放后由 spring（response 0.22 / damping 1.0）回到原位。它只改变合成属性，不触发布局，且不会覆盖组件已有的 `transform`。键盘激活不做位移；减少动效时直接落位；触屏保留原有的 `:active` 反馈。菜单项、搜索结果行和抽屉列表行不做位移，避免列表在按压时抖动。
- **触感**：在支持 Vibration API 的 Android 浏览器上提供轻震；iOS Safari 不支持该 API，开关仍会保存偏好。
- **持久化**：`localStorage` 保存主题、玻璃模式、模糊、色度、动效、透镜和触感偏好。
- **可访问性**：语义化地标、`role="switch"` / `slider` / `radio` / `tablist`、可见焦点圈、Skip link、原生 `<dialog>` 焦点陷阱、键盘可操作的滑杆 / 旋钮 / 标签栏、`prefers-reduced-motion` 与 `prefers-contrast` 适配。
- **多端**：`viewport-fit=cover` 与安全区内边距；16px 输入字号避免 iOS 聚焦缩放；所有悬停动效都在 `(hover:hover) and (pointer:fine)` 下启用；拖拽区域设置 `touch-action`；桌面显示指针透镜，触屏自动关闭。320px 下把隐藏下拉菜单改为向左展开，并给 `.demo` / `.bento` 补 `min-width:0`，消除窄屏横向溢出。
- **性能**：移动端关闭 SVG 位移滤镜，减少大面积 blur；抽屉内容使用 `overscroll-behavior: contain`。

## 文件

```
index.html
starter.html      最小可运行起点：壁纸 + 玻璃卡 + 按钮 + toast + 主题切换
css/
  tokens.css       设计变量、主题、玻璃材质 token
  glass.css        壁纸、点阵、玻璃、透镜、滚动进度
  layout.css       页面骨架与基础响应式
  components.css   所有组件的结构与状态
  editorial.css    黑白编辑式视觉层（最后加载）
js/
  spring.js        阻尼 / 响应弹簧
  app.js           主题、玻璃、控件、手势、抽屉、Toast
screenshots/
  desktop-light.png
  desktop-dark.png
  mobile-light.png
  mobile-dark.png
  detail-sheet.png
  detail-menu.png
  detail-hover.png
AGENTS.md            给 AI agent 的根目录短约束
AI-USAGE.md          给 AI agent 的复用说明、组件配方与 API
```

## 截图

**深色**

![桌面深色](screenshots/desktop-dark.png)

**移动端**

![移动端浅色](screenshots/mobile-light.png)

![移动端深色](screenshots/mobile-dark.png)

**细节**

![玻璃抽屉](screenshots/detail-sheet.png)

![移动端菜单](screenshots/detail-menu.png)

**指针光效（深色，Prompt composer）**

![指针光效](screenshots/detail-hover.png)

## 验收

- 1440 / 390 / 320 三档宽度：横向溢出均为 0；320px 下模型菜单不再撑破布局。
- 浅色 / 深色主题、Clear / Tinted / Frosted、搜索筛选、Composer 发送、标签栏切换、底部抽屉打开与取消均通过 smoke 测试。
- 悬停光效：进入 0.3s 后 sheen 透明度到 1，离开 0.55s 后回到 0，玻璃背景本身不参与变化。
- 按压反馈：按钮在 pointerdown 后向触点偏移并轻微压缩；按住移动鼠标时方向持续跟随，pointerup 后回位；未产生布局位移。
- 测试期间控制台 0 报错。

## 参考与致谢

- 原始控件参考：[greyd097/yzrt](https://gitee.com/greyd097/yzrt) —— 纯CSS液态玻璃、声音控制旋钮、导航栏对比、Gemini UI、launch start、Go Pro 升级按钮等。
- 配色参考：[PDAim](https://pidanai.com/#about)。
- 界面设计参考：[caelyreth/incipit](https://github.com/caelyreth/incipit) / [incipit.elm.fm](https://incipit.elm.fm/)。
- Hover / pointer-tracking 规则参考：[emilkowalski/skills](https://github.com/emilkowalski/skills)。
- iOS 26 Liquid Glass 的材质与动效语言是整体方向；本页为独立实现，不包含上述项目的代码或品牌素材。

## 说明

- 截图由 headless Edge 生成，并在截图时强制 `prefers-reduced-motion: no-preference`；实际页面仍跟随系统偏好。
- Chromium 下能看到最完整的折射；Safari / Firefox / 触屏上会使用更轻的玻璃回退，这是刻意的性能取舍。
- 页面中的「Go Pro」「Launch」「消息发送」等都是演示交互，不会发起真实支付、上传或网络请求。
