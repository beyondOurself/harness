# DeepSeek Harness 官方文档工程

本目录是 [deepseek-ai/deepseek-harness](https://github.com/deepseek-ai/deepseek-harness) 仓库 **`docs/` 完整文档工程** 的同步副本（非整仓，仅文档树）。  
写作规范以本目录 `AGENTS.md` 为准；同步元数据见 `SOURCE.md`。

与本站通俗层分工：

| 层级 | 路径 | 角色 |
|------|------|------|
| 官方文档工程 | `docs/`（本目录） | 术语、架构、用户指南、子系统、手册、目录表——完整权威正文 |
| 本站入门 | `../Harness学习文档.md`、`../ppt/` | 零基础对照、文件地图、演示 |

技术事实冲突时以本目录 / 上游为准；通俗表述可留在本站入门稿。

## 怎么读（中文优先）

1. [`glossary.zh.md`](glossary.zh.md) — 术语表  
2. [`architecture.zh.md`](architecture.zh.md) — 架构总图  
3. [`user/index.zh.md`](user/index.zh.md) → [`user/guide/`](user/guide/) — 产品向用户指南（站点发布源）  
4. [`cli-help.zh.md`](cli-help.zh.md) — CLI 帮助  
5. [`development.zh.md`](development.zh.md) — 贡献者开发流程  
6. [`cookbook/`](cookbook/) — 操作手册（如加包）  
7. [`subsystems/`](subsystems/) — 子系统参考  

多数主题成对出现：`*.md`（英）/ `*.zh.md`（中）/ `*.i18n.yaml`（对照元数据）。i18n 约定见 [`i18n/README.md`](i18n/README.md)。

## 目录地图

| 路径 | 类型 | 说明 |
|------|------|------|
| `AGENTS.md` | 规范 | 文档分层、写作规则、字数预算 |
| `glossary*.md` | 参考 | 领域术语 |
| `architecture*.md` | 参考 | 组合、核心包、循环、seam、扩展点 |
| `user/` | 教程/指南 | 对外产品文档（quickstart、模型、工作区等） |
| `user/develop/` | 教程 | 开发实践 / 框架 / 基础 |
| `cookbook/` | 教程 | 分步 how-to |
| `cordis-tutorial/` | 教程 | Cordis 入门 |
| `cordis-api/` | 参考 | Cordis API |
| `subsystems/` | 参考 | 子系统类型与语义 |
| `core-guidelines/` | 规范 | 写代码设计规则 |
| `defensive-patterns/` | 规范 | 评审防御模式 |
| `tool-catalog*` / `config-catalog*` / `persistence-catalog*` | 生成参考 | 工具/配置/持久化目录 |
| `module-graph*` / `graph-atlas*` | 生成参考 | 模块图 |
| `cli-help*` | 生成参考 | CLI 帮助正文 |
| `agent-lifecycle*` / `tool-execution-pipeline*` 等 | 参考 | 运行时链路 |
| `persistence-changes/` | 历史 | 持久化格式演进 |
| `postmortem/` | 事故 | 唯一允许「战报叙事」的层 |
| `upgrade-guide/` | 指南 | 升级 |
| `assets/` | 资源 | 图与静态资源 |
| `i18n/` | 工程 | 中英配对与术语 |

## 同步

见 [`SOURCE.md`](SOURCE.md)。更新：从上游 `master` 再拉 `docs/` 覆盖本目录，并改写 SOURCE 中的提交号。
