# DeepSeek Harness 学习文档（结合本机桌面版 0.2.1-rc.5）

> 官方文档站目前只有 `guide/quickstart` 可访问，其余页面 404。本文的原理部分来自本机已安装的 `@deepseek-ai/dsh` 包自带 README，文件对应关系来自你机器上的实际目录。

---

## 1. 一句话理解

**Harness = 一个"万物皆插件"的 AI Agent 运行底座。**

- 你看到的聊天界面、模型连接、读写文件、跑命令、子 Agent、技能（skill）、计划模式……全是**插件**。
- 一个 **Profile（配置档）** = 一组插件的有序叠加 + 你自己的覆盖配置。
- 桌面版、Web、命令行、SDK 只是**同一套插件，不同的 Profile 外壳**。

```
你的覆盖 cordis.patch.yml      ← 你只改这一层
        ▲
插件组合包 (bundles) 逐层叠加   ← dsh-base、dsh-web-app、第三方插件…
        ▲
dsh 启动器 (dsh.exe / dsh 命令)
```

---

## 2. 核心概念速查

| 概念 | 通俗解释 | 对应文件/命令 |
|---|---|---|
| `dsh` | 启动器，决定"用哪个 Profile 启动" | `G:\nodejs\dsh.ps1` |
| Profile | 一套运行配置（桌面版、网页版、无头版…） | `~\.dsh\profiles\<名字>\` |
| Bundle（组合包） | 一包预设好的插件 patch，按顺序叠加 | `package.json` → `dsh.profile.bundles` |
| Patch（补丁） | 对某个插件配置的"覆盖"，按 `id` 命中 | `cordis.patch.yml` |
| Plugin（插件） | 最小功能单元，如 `dsh-tool-fs`（读写文件） | `@deepseek-ai/dsh-*` |
| Workspace（工作区） | 你让 Agent 干活的项目目录 | 桌面版里"选择工作区" |
| Session（会话） | 一次对话，持久化，可恢复/fork | `~\.dsh\sessions\` |
| Agent | 能读写文件、跑命令、委派子任务、维护计划的 AI | 由 `dsh-base` 提供 |
| `DSH_HOME` | 数据根目录，默认 `~/.dsh` | `C:\Users\admin\.dsh` |

**记忆口诀：改配置只改 `cordis.patch.yml`；patch 会"整块替换"目标配置，不是合并，所以要把想保留的字段重写一遍。**

---

## 3. 你机器上的文件地图（最重要）

### 3.1 三个"家"

| 位置 | 是什么 | 能不能手改 |
|---|---|---|
| `G:\harness\` | **桌面版程序本体**（Electron，`DeepSeek Harness.exe`） | 不要动 |
| `G:\nodejs\node_modules\@deepseek-ai\dsh\` | **命令行 `dsh`**（npm 全局装的，同为 0.2.1-rc.5），内含全部官方插件及 README | 只读参考 |
| `C:\Users\admin\.dsh\` | **你的数据与配置**（Profile、会话、凭据） | 配置可改 |
| `C:\Users\admin\AppData\Roaming\@deepseek-ai\dsh-desktop\` | 桌面壳的 Electron 缓存、窗口设置 | 基本不用管 |
| `C:\Users\admin\AppData\Local\@deepseek-aidsh-desktop-updater\` | 自动更新下载的安装包 | 不用管 |

### 3.2 桌面程序目录 `G:\harness\`

```
G:\harness\
├─ DeepSeek Harness.exe          桌面版入口
├─ resources\
│  ├─ app.asar                   桌面版前端+主进程代码
│  └─ runtime\
│     ├─ bin\node                内置 Node（桌面版自带，不依赖你的 nvm）
│     ├─ cli\                    "桌面内置命令"运行时（command-manager.js）
│     ├─ office-skills\          内置 Office 技能：docx/pptx/xlsx/PDF 导出等
│     └─ primary-runtime\        内置 pnpm 等，用来装插件
└─ Uninstall DeepSeek Harness.exe
```

### 3.3 数据目录 `C:\Users\admin\.dsh\`

```
~\.dsh\
├─ profiles\                      ★ 所有 Profile
│  ├─ desktop\                    ★ 桌面版正在用的 Profile（保留名，CLI 不能启动）
│  │  ├─ package.json             声明用哪些插件包 + bundles 顺序
│  │  ├─ cordis.yml               空根（别改，写 patch）
│  │  ├─ cordis.patch.yml         ★ 你的覆盖配置（模型、主题、提供方…）
│  │  ├─ pnpm-lock.yaml / node_modules\   已安装插件
│  │  └─ .dsh-market\             插件市场缓存
│  ├─ web\                        `dsh web` 用的 Profile
│  ├─ headless\                   `dsh headless "任务"` 用的 Profile
│  └─ node_modules\               多个 Profile 共享的依赖
├─ sessions\                      ★ 会话记录（按工作区分目录）
│  └─ --H-Deepseek-harness-workspace-02--\session-<uuid>\session.v4.jsonl.zstd
├─ storages\workspace.json        工作区列表、置顶/归档的会话
├─ .credentials.yaml              ★ 密钥（API Key 等）——别提交、别分享
├─ settings.yaml.imported         旧版设置迁移痕迹
├─ pet.json                       桌面宠物状态（鲸鱼女孩 whale-girl）
├─ task-board\                    任务看板数据
├─ dsh-usage\                     用量快照
├─ dsh-agents\                    agent 账本
├─ dsh-session-archive\           会话归档状态
├─ dsh-market\ dsh-ops\ dsh-dafeiyu\   第三方插件的数据
└─ bili-duty\                     第三方插件生成的自治工作区（含独立 Python 环境）
```

### 3.4 会话目录名怎么来的

工作区路径 `H:\Deepseek\harness\workspace-02` → 分隔符换成 `-` → `--H-Deepseek-harness-workspace-02--`。
会话文件 `session.v4.jsonl.zstd` 是 zstd 压缩的 JSONL 事件日志（可回放、压缩、恢复、fork）。

---

## 4. Profile 是怎么拼出来的

配置树从空开始，按顺序叠加：

1. `package.json → dsh.profile.bundles` 里每个组合包的 patch（按列表顺序）
2. 该 Profile 自己的 `cordis.patch.yml`
3. 全局 `~\.dsh\cordis.patch.yml`（如果有）
4. 命令行 `--patch xxx.yml`

**你的 desktop Profile（`profiles\desktop\package.json`）：**

```
@deepseek-ai/dsh-base        核心：模型、工具、会话、权限默认值
@deepseek-ai/dsh-web-app     浏览器/桌面 GUI
dshmarket                    插件市场（第三方）
dsh-better-sidebar           侧边栏增强（第三方）
dsh-context                  上下文增强（第三方）
dsh-ego-browser              浏览器能力（第三方）
billion-context              上下文（第三方）
dsh-ops                      运维/ACL（第三方）
```

另有 `dsh-dafeiyu`、`dsh-dafeiyu-life`、皮肤 `maid-atelier` 也是第三方插件（桌宠、皮肤等）。

**各内置 Profile 的用途：**

| Profile | 命令 | 用途 |
|---|---|---|
| `desktop` | 双击桌面图标 | 桌面 GUI（Electron 持有，CLI 拒绝启动） |
| `web` | `dsh web` | 浏览器 GUI，会打印带 token 的 URL |
| `headless` | `dsh headless "任务"` | 一次性跑任务，打印结果退出 |
| `sdk` / `sdk-minimal` | `dsh --profile sdk` | JSON-RPC stdio，给 SDK 调用 |
| `acp` | `dsh --profile acp` | ACP 协议，给编辑器/自动化客户端 |

---

## 5. 配置改哪里（对照表）

| 我想改… | 改哪个文件 | 位置 |
|---|---|---|
| 默认模型 | `profiles\desktop\cordis.patch.yml` → `id: agent-default-model` | 你当前：`freellmapi / deepseek-v4-flash` |
| 主题 | 同上 → `id: ui-theme` → `preference` | 你当前：`dark` |
| 增加模型提供方 | 同上 → `id: llm-pi-ai` → `providers` | 你已加了 `freellmapi`（本地 `127.0.0.1:31415/v1`，OpenAI 兼容） |
| API Key | `.credentials.yaml`，或 GUI 设置→模型 | 通过 `apiKeyEnv` 引用，如 `FREELMAPI_API_KEY`、`DEEPSEEK_API_KEY` |
| 装/卸插件 | GUI 插件市场；或 `dsh plugin --profile <名> add <包>` | 写入 `package.json` |
| 权限强度 | 环境变量 `DSH_PERMISSION_MODE`，或 GUI 的 Permissions 选择器 | 默认 `workspace-write` + 询问 |
| 工作区列表 | GUI 添加 | `storages\workspace.json` |

**自定义 Provider 示例（你已有的写法）：**

```yaml
- id: llm-pi-ai
  name: "@deepseek-ai/dsh-llm-pi-ai"
  config:
    providers:
      freellmapi:
        api: openai-completions
        baseURL: http://127.0.0.1:31415/v1
        apiKeyEnv: FREELMAPI_API_KEY
        models:
          - id: deepseek-v4-flash
            contextWindow: 1048576
```

> `.credentials.yaml` 里存的是密钥，不要提交到 git、不要发给别人。

---

## 6. 内置能力地图（插件 ↔ 功能）

| 功能 | 插件 | 说明 |
|---|---|---|
| 读写/搜索文件 | `dsh-tool-fs`、`dsh-tool-fs-search`、`dsh-fs-local` | `read` / `write` / `edit` |
| 跑命令 | `dsh-tool-pwsh`（Windows）/ `dsh-tool-bash`（Mac/Linux） | Windows 下用 PowerShell |
| 沙箱与权限 | `dsh-sandbox-*`、`dsh-user-approval`、`dsh-permission-presets` | 写入限制在工作区，危险操作先问你 |
| 计划模式 | `dsh-plan-mode` | `/plan` 先出方案、你批准再执行；`/plan off` 退出 |
| 长期目标 | `dsh-goal`、`dsh-command-goal` | 跨多轮/重启持续的完成目标，默认最多 256 轮 |
| 子 Agent | `dsh-tool-subagent` | 委派任务，立即返回子任务 id，可 `send_message` 继续对话 |
| 任务清单 | `dsh-tool-todo` | Agent 自己维护计划 |
| 技能 Skill | `dsh-skill`、`dsh-skill-filesystem`、`dsh-tool-skill` | 见 §7 |
| 项目指令 | `dsh-agent-instructions` | 自动读 `AGENTS.md` / `CLAUDE.md`，见 §7 |
| 定时提醒 | `dsh-schedule`、`dsh-tool-schedule` | 一次性/周期/cron，重启不丢 |
| MCP | `dsh-mcp-client`、`dsh-mcp-resources` | 接外部 MCP 服务器，默认不启用任何服务器 |
| 上下文压缩 | `dsh-command-compact`、`dsh-compaction-*` | `/compact` |
| 联网 | `dsh-tool-web` | 搜索 + 公开 HTTP(S) 抓取（拒绝内网地址） |
| 询问用户 | `dsh-tool-ask-user` | Agent 反问你 |
| 终端 | `dsh-terminal` | 内置终端 |
| Office | `dsh-skill-office` + `runtime\office-skills` | docx/pptx/xlsx/PDF |
| 实验特性 | `dsh-experimental-*` | 自动评审、ralph、会话搜索、语音输入、worktree 等 |

---

## 7. 让 Agent 更懂你的项目（最实用）

### 7.1 AGENTS.md（项目指令）

加载顺序（宽 → 窄）：

1. `~\.dsh\AGENTS.md`（全局）
2. `~\.agents\AGENTS.md`（与其他 agent 工具共享）
3. 工作区根（含 `.git` 的目录）到当前目录，每层的 `AGENTS.md` / `CLAUDE.md`
4. 本地叠加：`AGENTS.local.md` / `CLAUDE.local.md`（建议加入 `.gitignore`）

规则：内容相同的 `AGENTS.md` 与 `CLAUDE.md` 只加载一次；总预算默认 65536 字节，超了先丢宽泛的、再截断最具体的。

### 7.2 Skill（技能）

格式：`<名字>/SKILL.md`，开头 YAML frontmatter 必填 `name`（kebab-case）与 `description`。

扫描目录（优先级高 → 低）：

| 优先级 | 路径 |
|---|---|
| 100 | `<项目>\.dsh\skills` |
| 200 | `<项目>\.agents\skills` |
| 300 | 自定义 `customSkillDirs` |
| 400 | `~\.dsh\skills` |
| 500 | `~\.agents\skills` |

新增/改名/删除 skill 无需重启；改正文每次加载都重读。

---

## 8. 上手路线（照着做）

### 第 1 步：配模型
桌面版 → 设置 → 模型 → 填 API Key 保存（立即生效，无需重启）。你当前已有 `deepseek-official` 与自建 `freellmapi` 两条路。

### 第 2 步：选工作区
点"选择工作区"添加项目目录并选中（**不选工作区，输入框不可用**）。

### 第 3 步：跑第一个任务
> Summarize this repository and identify its main packages.

Agent 会读文件、跑命令、列计划。需要审批时桌面端会先问你。

### 第 4 步：写一个 `AGENTS.md`
放在项目根，写构建命令、代码规范、禁区。这是提升效果性价比最高的一步。

### 第 5 步：学会这几个操作
- `/plan`：复杂任务先出方案再动手
- `/compact`：上下文太长时压缩
- 目标（goal）：长任务设一个完成条件让它自己续跑
- 子 Agent：把调研/并行工作委派出去

### 第 6 步：进阶
- 装插件：GUI 插件市场，或 `dsh plugin --profile desktop add <包>`（桌面 Profile 只能用桌面内置命令管理）
- 接 MCP：在 `cordis.patch.yml` 里加 `dsh-mcp-client` 的服务器条目
- 写自定义 Profile：新建 `profiles\my\package.json`，bundles 第一个写 `@deepseek-ai/dsh-base`，然后 `dsh my "任务"`

---

## 9. 常用命令

```powershell
dsh --version                              # 0.2.1-rc.5
dsh web                                    # 启动网页版（打印带 token 的 URL）
dsh web --port 8080                        # 应用参数交给 web 应用
dsh headless "run the tests"               # 一次性任务
dsh --profile web --dump-config            # 查看合成后的完整配置树（不启动）
dsh --profile web --dump-default-config    # 不含用户层的配置树
dsh --profile web --dump-config-schema     # 输出配置 JSON Schema
dsh rescue --from-default-profile web      # 用 web 模板新建/重置 rescue 配置档
dsh web --patch .\extra.yml                # 临时叠加一份覆盖
dsh plugin --profile web add <包名>        # 给 web Profile 装插件
```

环境变量：`DSH_HOME`（数据根）、`DSH_AGENTS_HOME`（共享 agents 根，默认 `~/.agents`）、`DSH_PERMISSION_MODE`（`workspace-write` / `danger-full-access` 等）、`DSH_TELEMETRY_MODE`（默认 `FEEDBACK_ONLY`，`DISABLED` 关闭采集）。

---

## 10. 权限与安全（别踩坑）

- 默认：**文件写入限制在工作区内**，危险操作**先询问**。
- `DSH_PERMISSION_MODE=danger-full-access` 会取消询问，谨慎使用。
- Windows 沙箱使用 ACL 受限令牌；写入只限工作区 + 会话私有 temp 子目录。
- Web 抓取拒绝内网/非公开地址。
- 会话日志默认只在你提交**显式反馈**时上传（`FEEDBACK_ONLY`）；要彻底关闭设 `DISABLED`。
- 密钥只放 `.credentials.yaml` 或环境变量，不要写进 patch、不要入库。

---

## 11. 排障清单

| 现象 | 先查 |
|---|---|
| 输入框灰了 | 没选工作区 |
| 改了配置没生效 | 是否改在 `cordis.patch.yml`；patch 是**整块替换**，字段要写全；未启用 HMR 需重启 |
| 想删插件 | 在 `package.json` 的 `bundles` 去掉，或在 patch 里给对应 `id` 加 `disabled: true` |
| Profile 启动失败 | `dsh --profile <名> --dump-config` 看合成结果；`profiles\<名>\.plugin-manager\logs\` |
| 插件版本不兼容 | 插件声明 `engines.dsh`，不兼容需要显式确认版本豁免 |
| 在沙箱文件系统之上又加了普通 fs 插件 | 会导致 Profile 加载失败，只保留沙箱版 |
| `dsh desktop` 启动被拒 | `desktop` 是保留名，只能通过桌面程序启动 |

---

## 12. 一张图记住全部

```
桌面图标 ─► G:\harness\DeepSeek Harness.exe
                │ 内置 node + runtime
                ▼
        ~\.dsh\profiles\desktop\
           package.json      ← 用哪些插件/bundles
           cordis.patch.yml  ← 你的覆盖（改这里！）
                │
                ▼ 叠加
        @deepseek-ai/dsh-base + dsh-web-app + 第三方插件
                │
     ┌──────────┼───────────┐
     ▼          ▼           ▼
  模型提供方   工具(fs/shell/web)   会话(sessions\*.jsonl.zstd)
 (.credentials) (沙箱+审批)         工作区(storages\workspace.json)
                │
                ▼
         你的项目目录 + AGENTS.md + skills
```

## 13. 概念演示 PPT（本仓库）

翻页演示：浏览器打开 `ppt/index.html`（瑞士风 · IKB · 名词科普）。

生成/改演示：用项目 Skill `.cursor/skills/guizang-ppt-harness/SKILL.md`（上游 [guizang-ppt-skill](https://github.com/op7418/guizang-ppt-skill)）。流程与校验见 `TECH_DESIGN.md` §「PPT 维护（guizang）」。

## 14. 延伸阅读（本机可直接打开）

本仓库 `docs/`：上游官方文档镜像（来源与提交见 `docs/SOURCE.md`）。建议先看：

- `docs/glossary.zh.md` — 术语表
- `docs/architecture.zh.md` — 架构
- `docs/user/` — 用户指南
- `docs/cli-help.zh.md` — CLI 帮助

`G:\nodejs\node_modules\@deepseek-ai\dsh\README.zh.md`（启动器与 Profile）
`G:\nodejs\node_modules\@deepseek-ai\dsh\node_modules\@deepseek-ai\<插件名>\README.zh.md`（每个插件的中文说明，推荐先读 `dsh-base`、`dsh-agent-instructions`、`dsh-skill-filesystem`、`dsh-plan-mode`、`dsh-goal`、`dsh-tool-subagent`、`dsh-mcp-client`）
官方快速上手：https://deepseek-harness.github.io/deepseek-harness/guide/quickstart
