# AGENTS

> 长期开发规范与协作规则。调研见 `RESEARCH.md`，需求见 `PRD.md`，技术见 `TECH_DESIGN.md`，进度见 `TODO.md`。

## 项目概述

- **项目**：`harness.loongzero.com` — DeepSeek Harness 中文学习站
- **形态**：静态文档 + 瑞士风单文件 PPT（MVP）；后续可加静态首页托管
- **内容准绳**：本机已装 Harness/`dsh` 包说明 + 仓库内上游镜像 `docs/` + 实测目录；官方站作补充
- `docs/` 为上游镜像，版本见 `docs/SOURCE.md`；勿把本站通俗改写直接当成上游贡献稿

## 开发规范

- 默认最小改动；优先用户指定路径；不扩散无关重构。
- Windows：Shell 用 PowerShell；路径注意 `\`。
- 文档顺序：`RESEARCH.md` → `PRD.md` → `TECH_DESIGN.md` → `AGENTS.md` → `TODO.md`。
- 进度只写 `TODO.md`；长期规范写本文件。
- 禁止把真实 API Key、`.credentials.yaml` 内容写入仓库或演示页。

## UI 与 DESIGN.md（强制）

- 根目录 **`DESIGN.md`** 为 UI 设计规范单一事实来源。
- 生成或修改任意页面、组件、样式、PPT 视觉前，须先阅读并遵守 `DESIGN.md`。
- 禁止自创与规范冲突的配色、圆角、阴影、渐变堆叠。
- PPT 继续遵循 guizang 瑞士锁定版式（S01–S22）；站点页对齐同一 IKB 瑞士语言。

## 概念 PPT（强制）

- 生成或迭代 `ppt/` 演示时，**必须先读并遵循**项目 Skill：`.cursor/skills/guizang-ppt-harness/SKILL.md`。
- 上游模板与校验来自 [guizang-ppt-skill](https://github.com/op7418/guizang-ppt-skill)；本仓库只固化风格 B + `ikb` 与目录约定。
- 流程摘要见 `TECH_DESIGN.md` §「PPT 维护（guizang）」。改完须跑 presenter + swiss 校验。

## 内容口径（强制）

- 专有名词首次出现：中文说明 + 英文原名（如「配置档 Profile」）。
- 同一概念在学习文档与 PPT 中说法一致。
- 不编造官方未证实的产品能力；不确定标「待核实」。
- 文案短句；少用破折号与空洞词（赋能、无缝、颠覆）。

## 跨设备开发流程（强制）

- 开工先读 `TODO.md`。
- 任务状态以 `TODO.md` 为单一事实来源。

## 提交规范（强制中文）

- 格式：`type(scope): 中文摘要`（Conventional Commits）
- 类型：`feat` / `fix` / `docs` / `style` / `refactor` / `perf` / `test` / `chore`
- 严禁 `fix: .`、`update`、`修改文件` 等笼统描述

## 测试与发布

- PPT 改动后跑瑞士校验与演讲者模式校验（见 `TECH_DESIGN.md`）。
- 浏览器直接打开 `ppt/index.html` 目视翻页。
- 密钥、本机绝对路径中的隐私信息不入库。
