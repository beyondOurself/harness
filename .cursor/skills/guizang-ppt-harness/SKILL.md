---
name: guizang-ppt-harness
description: >-
  用 guizang-ppt-skill 为 harness.loongzero.com 生成/迭代瑞士风概念演示 PPT。
  Use when 用户说做 PPT、演示页、翻页文档、guizang、瑞士风 PPT、概念科普幻灯片，
  或要更新 ppt/index.html、Harness 名词讲解演示。
---

# Harness 概念 PPT（guizang）

上游 Skill：https://github.com/op7418/guizang-ppt-skill  
本机克隆（若无则先 clone）：`C:\Users\admin\.agents\skills\guizang-ppt-skill`  
**动手前先 Read 上游 `SKILL.md`，再按本文件的项目约定执行。**

## 本仓库固定约定

| 项 | 值 |
|----|-----|
| 风格 | **B · 瑞士国际主义**（禁止杂志风 A、禁止混用） |
| 主题色 | `data-theme="ikb"` |
| 输出目录 | `ppt/` |
| 入口文件 | `ppt/index.html`（完整可运行） |
| 幻灯片段 | `ppt/slides-body.html`（便于改文案后重拼） |
| 大纲 | `ppt/大纲-v*.md` |
| 配图目录 | `ppt/images/`，命名 `{页号}-{语义}.ext` |
| 内容真源 | `Harness学习文档.md` + 本机 `dsh` 实测；口径见 `AGENTS.md` / `DESIGN.md` |

## 何时启用

- 新建或大改概念演示 PPT
- 增删页、改讲稿备注、换版式
- 用户点名 guizang / 瑞士风 / 翻页演示

不要用本 Skill 写学习正文 Markdown（那是改 `Harness学习文档.md`）。

## 工作流

### 0. 上游就绪

```powershell
$SK = "C:\Users\admin\.agents\skills\guizang-ppt-skill"
if (!(Test-Path $SK)) {
  git clone --depth 1 https://github.com/op7418/guizang-ppt-skill.git $SK
}
```

有 git remote 时可 `git -C $SK fetch`；有更新先问用户是否 `pull --ff-only`，勿擅自更新。

### 1. 澄清（可简）

本项目默认已定：**瑞士 B + ikb + 零基础科普 + 无图可先出结构**。  
仅当用户明确要改风格/主题/配图时再问；否则直接开干并在回复里写明假设。

### 2. 拷贝 / 复用模板

新 deck：

```powershell
New-Item -ItemType Directory -Force -Path "ppt\images" | Out-Null
Copy-Item "$SK\assets\template-swiss.html" "ppt\index.html"
Copy-Item "$SK\assets\motion.min.js" "ppt\motion.min.js" -ErrorAction SilentlyContinue
```

已有 `ppt/index.html` 则**不要**整文件覆盖；只改 slides 区与 `SPEAKER_NOTES`。

### 3. 大纲

先写/更新 `ppt/大纲-v*.md`：页码、`data-slide-id`、`data-layout`（S01–S22 或 `SWISS-COVER-ASCII` / `SWISS-CLOSING-ASCII`）、章节、目的、分钟。  
叙事弧：钩子 → 定调 → 主体概念 → 对比/流程 → 文件地图 → 上手 → 口诀 → 收束。

### 4. 填页

- 正文页必须 `data-layout="Sxx"`；封面/封底用 ASCII 变体并写对应 layout 名。
- 类名只用来自 `template-swiss.html` 的 CSS（如 `.sub-grid-3-2`、`.stack-row`、`.duo-compare`、`.timeline-h`）；**禁止**杂志风类、禁止发明未登记正文版式。
- 每页唯一稳定 `data-slide-id`；同步写 `SPEAKER_NOTES`（按 id，不按数组下标）。
- 中文大标题按上游字号分档；演示小字 ≥14px；无 emoji，图标 Lucide。
- 视觉对齐 `DESIGN.md`（单一 IKB、直角、无渐变阴影）。
- 建议维护 `ppt/slides-body.html` 为 section 片段，再拼回 `index.html` 的 `<!-- SLIDES_HERE -->` 至 `<div id="nav">` 之前。

### 5. 校验（必做）

```powershell
node "$SK\scripts\validate-presenter-mode.mjs" "ppt\index.html" --target-minutes 18
node "$SK\scripts\validate-swiss-deck.mjs" "ppt\index.html"
```

presenter 须 0 error；swiss 须 passed。时长预算 ≤ 目标分钟的 90%。

### 6. 预览

```powershell
Start-Process (Resolve-Path "ppt\index.html")
```

自检：←→ 翻页、`P` 演讲者、`ESC` 总览、首页/尾页、备注 id 不串页。

## 内容红线

- 不写真实 API Key / `.credentials.yaml` 内容
- 公网口径用 `~\.dsh` / `$DSH_HOME`；本机盘符仅作内部示例且勿提交隐私
- 文档与 PPT 同一概念同一说法；冲突以 `Harness学习文档.md` 为准回改 PPT
- 第三方插件细节从略，聚焦官方核心概念

## 与仓库文档的关系

- 流程摘要：`TECH_DESIGN.md` §「PPT 维护（guizang）」
- 协作约束：`AGENTS.md`
- 视觉：`DESIGN.md`
- 任务状态：`TODO.md`
