# 技术设计

> 定义「怎么实现」。与 PRD MVP 对齐；任务映射见 `TODO.md`。

## 文档协作约束

- 需求变更先改 PRD
- 视觉变更同步 `DESIGN.md`

## 技术栈（MVP）

| 层 | 选型 | 说明 |
|----|------|------|
| 学习正文 | Markdown | `Harness学习文档.md` |
| 演示 | 单文件 HTML | `ppt/index.html`（guizang-ppt-skill 瑞士模板） |
| 校验 | Node 脚本 | skill 自带 `validate-swiss-deck` / `validate-presenter-mode` |
| 托管（后续） | 静态托管 | 对齐 loongzero 其它子域习惯（待定 uniCloud / 其它） |

暂不引入：框架脚手架、CMS、后端 API。

## 目录结构

```
harness.loongzero.com/
├─ RESEARCH.md / PRD.md / TECH_DESIGN.md / AGENTS.md
├─ DESIGN.md / README.md / TODO.md / .cursorignore
├─ Harness学习文档.md          # 主学习文档
├─ docs/                       # 上游 deepseek-harness/docs 镜像（SOURCE.md 记提交）
├─ ppt/
│  ├─ index.html               # 演示入口（打开即用）
│  ├─ slides-body.html         # 幻灯片片段源（便于改文案）
│  ├─ motion.min.js            # 动效离线兜底
│  ├─ images/                  # 配图（命名 {页号}-{语义}.ext）
│  ├─ 大纲-v2.md               # 现行大纲
│  └─ 大纲-v1.md               # 旧大纲
└─ （后续）site/ 或 app/        # 静态首页
```

## 内容与口径约定

- 概念真源优先级：本机 `dsh` 包 README ≈ 仓库内 `docs/` 上游镜像 > 实测目录 > 官方站页面
- `docs/` 来自 https://github.com/deepseek-ai/deepseek-harness/tree/master/docs ，版本见 `docs/SOURCE.md`；更新时重新 sparse/clone 覆盖并改 SOURCE 提交号
- 文档中本机绝对路径可写示例；发布到公网时改为 `~\.dsh` / `$DSH_HOME` 等符号路径
- PPT `data-slide-id` 稳定；演讲备注与页面 ID 对齐
- 本站通俗稿（`Harness学习文档.md` / PPT）与上游冲突时：技术事实以上游/`dsh` 为准，表述可保持通俗

## 关键技术方案

### PPT 维护（guizang）

**项目 Skill（强制入口）**：`.cursor/skills/guizang-ppt-harness/SKILL.md`  
上游：https://github.com/op7418/guizang-ppt-skill（本机常见路径 `C:\Users\admin\.agents\skills\guizang-ppt-skill`）

固定约定：风格 **B 瑞士**、主题 **`ikb`**、产物 **`ppt/index.html`**、片段 **`ppt/slides-body.html`**、大纲 **`ppt/大纲-v*.md`**、配图 **`ppt/images/`**。

1. Agent 生成/改 PPT 前先读项目 Skill，再读上游 `SKILL.md`（模板类名与校验以 upstream 为准）。
2. 改文案：优先改 `ppt/slides-body.html`，再拼回 `index.html` 的 slides 区 + 同步 `SPEAKER_NOTES`。
3. 改完必跑：
   ```powershell
   $SK = "C:\Users\admin\.agents\skills\guizang-ppt-skill"
   node "$SK\scripts\validate-presenter-mode.mjs" "ppt\index.html" --target-minutes 18
   node "$SK\scripts\validate-swiss-deck.mjs" "ppt\index.html"
   ```
4. 正文版式仅 S01–S22；封面/封底 `SWISS-COVER-ASCII` / `SWISS-CLOSING-ASCII`。禁止杂志风 A、禁止混用类名。
5. 内容真源：`Harness学习文档.md`；视觉：`DESIGN.md`。

### 后续静态站（草案）

- 首页：链到文档、PPT、版本说明
- 可用纯 HTML 或轻量 Nuxt/静态生成；选定后补本节

## 多端/环境差异

- Windows 开发：PowerShell；路径注意 `\`
- PPT 依赖外网字体/CDN 时，低功耗键 `B` 仍应可读

## 常见问题与排查

| 现象 | 处理 |
|------|------|
| PPT 样式崩 | 是否混用杂志风类名；是否缺 `data-layout` |
| 备注串页 | 检查 `data-slide-id` 与 `SPEAKER_NOTES.id` |
| 文档与 PPT 说法不一致 | 以学习文档为准回改 PPT |
