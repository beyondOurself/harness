# Harness 学习站

Swiss Modernism × Klein Blue. Rational, sparse, teachable.

## Overview

本站服务「把 Harness 讲清楚」：白底纸色、单一克莱因蓝锚点、无衬线极细大字、发丝线分区。深度靠字号对比与留白，不用阴影卡片堆叠。PPT 与后续站点页共用同一语言，避免杂志风衬线/暖色混入。

**Key Characteristics:**
- 单一强调色 IKB `#002FA7`
- 大字字重 200，小字更粗（越大越细）
- 直角、纯色、1px hairline；无圆角装饰、无渐变、无彩色多高亮
- 一页一事；概念页优先左对齐标题轴

## Colors

- **Primary / Accent** (#002FA7): CTA、强调编号、唯一焦点块
- **On Accent** (#FFFFFF): 蓝底上的字
- **Ink** (#0A0A0A): 主文字
- **Body** (#3A3A3A): 正文
- **Muted / Helper** (#7A7A7A): 元数据、页眉
- **Canvas / Paper** (#FAFAF8): 页面底
- **Surface Fill** (#F5F5F4): 中性卡底
- **Hairline** (#E0E0E0): 分割线
- **Success** (#2F6B3A) / **Warning** (#9A6B00) / **Error** (#A31B1B): 语义色，慎用，不作第二品牌色

## Typography

- **Sans**: Inter, Helvetica Neue, "Microsoft YaHei UI", "Noto Sans SC", sans-serif
- **Mono**: JetBrains Mono, ui-monospace, monospace（路径、命令、编号）

- **Display**: Sans 200, `min(6.4vw,11.2vh)` 量级（中文标题按字数降档）, lh ~0.96, tracking -0.03em. 封面/幕封。
- **Headline**: Sans 200–300, ~32–48px. 章节题。
- **Subhead**: Sans 400, ~20–24px.
- **Body**: Sans 400, ≥18px 演示场景 / 16px 文档阅读, lh 1.55–1.6.
- **Caption / Meta**: Mono 500–600, ≥14px, uppercase + letter-spacing.
- **Code**: Mono 400, 14–15px.

中文大标题：优先改短；2 行且每行 ≤8 字用较小档，禁止 10–12px 注释字上屏。

## Spacing

- **Base unit:** 8px
- **Scale:** 4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 96
- **Section gap:** 桌面约 48–80px；PPT 用 vh 间隙（如 2.6–6vh）
- **Page padding（PPT canvas）:** 约 `5.6vh 5vw 4.4vh`，子层禁止再叠水平 padding

## Border Radius

- **None:** 0 — 默认所有色块、图片框、按钮外轮廓
- **Full:** 9999px — 仅分页圆点等极小控件可例外

禁止卡片 8px+ 圆角「互联网产品风」。

## Elevation

Flat + hairline。不用 drop-shadow 做层级。
- **Subtle:** 1px `#E0E0E0` 分割
- **Strong:** 2px ink 或 accent 底边强调
- **Focus Ring:** 2px accent 偏移或底边，不用发光晕

## Components

### Buttons
**Primary** — `bg: #002FA7`, `text: #FFF`, `font: Sans 500 14px`, `padding: 10px 18px`, `radius: 0`, `hover: 亮度略降`, `active: 更暗`
**Ghost** — `bg: transparent`, `border: 1px ink`, `text: ink`
**Destructive** — 仅危险操作；`bg/text` 用 Error，不作导航主色

### Cards
**Fill** — `bg: #F5F5F4`, 无描边无阴影, padding 16–24
**Accent** — 一组中仅允许一张 `bg: #002FA7` + 白字
**Ink** — `bg: #0A0A0A` + 反白，用于宣言半屏

### Doc body（Markdown 阅读）
- 标题层级清晰；代码块 mono；表格对齐概念对照
- 链接用 accent；正文不整段上色

### PPT chrome
- 顶栏左右 meta；底部分页点；不与内容抢安全区（内容底 ≥ ~93vh 之上）

## Do's and Don'ts

- **Do** 一页一个核心结论
- **Do** 中英专有名词并列首次出现
- **Do** 用发丝线与字号建立层级
- **Do** PPT 改完跑瑞士校验脚本
- **Don't** 同时使用第二高亮色（黄/橙/绿）
- **Don't** 渐变背景、大圆角、多层阴影
- **Don't** 用 emoji 代替图标
- **Don't** 把真实密钥或本机隐私路径写进公开页
