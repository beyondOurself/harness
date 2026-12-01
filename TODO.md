# 进度清单（唯一事实源）

> 只记任务与状态。规范见 `AGENTS.md`，需求见 `PRD.md`。

## 使用规则

- 分区：`进行中`、`待开发`、`阻塞`、`已完成`
- 标题：`HS-类型-序号 + 动词 + 结果`（`M` 业务 / `C` 组件 / `S` 样式 / `I` 工程 / `D` 文档）

## 进行中

（无）

## 待开发

- [ ] HS-M-001 增加静态站点首页入口
  - 范围：`index.html` 或后续 `site/`
  - 验收：首页可链到学习文档与 `ppt/index.html`
  - 来源：PRD F4

- [ ] HS-M-002 发布到 harness.loongzero.com
  - 范围：托管配置 + README 运行说明
  - 验收：公网可打开文档与 PPT
  - 来源：PRD F5

- [ ] HS-D-004 概念词典页（可搜索名词）
  - 范围：新 md 或静态页
  - 验收：六个核心词 + 功能名可检索
  - 来源：PRD 后续

## 阻塞

（无）

## 已完成

- [x] HS-D-006 基于 docs/ 重写学习文档与演示
  - 范围：`Harness学习文档.md`、`ppt/大纲-v2.md`、`ppt/slides-body.html`、`ppt/index.html`
  - 验收：学习文档覆盖架构/用户指南/进阶；PPT 20 页；presenter 0 error、swiss passed

- [x] HS-D-003 文档路径改为可发布符号路径
  - 范围：`Harness学习文档.md`
  - 验收：公网口径用 `~\.dsh` / `$DSH_HOME`

- [x] HS-D-005 拉取上游官方 docs 镜像
  - 范围：`docs/`、`docs/SOURCE.md`、README/TECH_DESIGN 索引
  - 验收：约 1475 文件；SOURCE 记录提交 `841f76d3`

- [x] HS-D-000 撰写 Harness 学习文档初稿
  - 范围：`Harness学习文档.md`
  - 验收：概念、文件地图、配置对照、上手与排障齐全

- [x] HS-M-000 生成瑞士风概念 PPT
  - 范围：`ppt/index.html`、`ppt/大纲-v1.md`
  - 验收：15 页可翻页；presenter / swiss 校验通过

- [x] HS-D-001 初始化 vibe-coding 模版文档
  - 范围：根目录 RESEARCH/PRD/TECH_DESIGN/AGENTS/DESIGN/README/TODO/.cursorignore
  - 验收：八件套齐全

- [x] HS-D-002 沉淀 guizang PPT 流程为项目 Skill
  - 范围：`.cursor/skills/guizang-ppt-harness/`、`TECH_DESIGN.md`、`AGENTS.md`、`README.md`、`Harness学习文档.md`
  - 验收：Skill 可触发；文档交叉引用齐全

## 变更记录（近 7 天）

- 2026-12-01：基于 `docs/` 重写 `Harness学习文档.md`；PPT 扩至 20 页（大纲 v2）；presenter/swiss 通过
- 2026-12-01：镜像上游 `deepseek-harness/docs` → `docs/`（commit 841f76d3）
- 2026-12-01：新增 `guizang-ppt-harness` Skill；文档交叉引用 PPT 维护流程
- 2026-12-01：落盘模版文档；学习文档与 PPT 初稿标为已完成；待开发列入首页与托管
