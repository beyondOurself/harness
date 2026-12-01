# harness.loongzero.com

DeepSeek Harness 中文学习站：概念文档 + 瑞士风翻页演示。

## 如何打开

1. 学习文档：打开根目录 `Harness学习文档.md`
2. 演示 PPT：用浏览器打开 `ppt/index.html`  
   - ← → / 滚轮翻页 · `P` 演讲者模式 · `ESC` 总览 · `B` 低功耗

## 目录摘要

| 路径 | 作用 |
|------|------|
| `Harness学习文档.md` | 主学习文档 |
| `docs/` | 上游官方文档镜像（见 `docs/SOURCE.md`） |
| `ppt/index.html` | 概念演示入口 |
| `ppt/大纲-v2.md` | PPT 大纲（现行） |
| `ppt/大纲-v1.md` | PPT 大纲（旧） |
| `DESIGN.md` | UI 规范 |
| `TODO.md` | 任务进度 |
| `AGENTS.md` | 协作与开发约束 |

## 规范摘要

- UI 以 `DESIGN.md` 为准（瑞士 × IKB）
- 详细规则见 `AGENTS.md`
- 提交信息中文 Conventional Commits

## 生成 / 改 PPT

用 Cursor Agent 时走项目 Skill **`guizang-ppt-harness`**（`.cursor/skills/guizang-ppt-harness/SKILL.md`），基于 [guizang-ppt-skill](https://github.com/op7418/guizang-ppt-skill)。固定：瑞士风 B + `ikb` → `ppt/index.html`。细则见 `TECH_DESIGN.md`。

## 文档索引

- `RESEARCH.md` · `PRD.md` · `TECH_DESIGN.md` · `DESIGN.md` · `TODO.md`
- Skill：`.cursor/skills/guizang-ppt-harness/`
