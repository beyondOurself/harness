# DeepSeek Harness 学习文档

> 本站通俗层。技术事实以仓库内官方镜像 `docs/`（见 `docs/SOURCE.md`）为准；本文把官方术语翻成可上手地图，并**对照你这台机器上的真实路径**。  
> 本机实测版本：`dsh` / 桌面 **0.2.1-rc.5**（2026-12-01）。  
> 翻页演示：`h:\loongzero.com\harness.loongzero.com\ppt\index.html`。深度参考：`h:\loongzero.com\harness.loongzero.com\docs\`。

---

## 0. 怎么读

| 你想… | 先看 |
|---|---|
| 10 分钟建立心智模型 | §1–§4 + `ppt\index.html` |
| **文件到底在哪** | **§4 本机文件地图（最重要）** |
| 配模型、选工作区、跑第一句 | §5、§8 |
| 改配置 / 装插件 | §4、§6、§12 |
| 懂轮次、计划、目标、子 Agent | §7、§9 |
| 接 MCP / 定时 / 代理 / SDK | §10、§11、§13 |
| 查官方原文 | §16 阅读地图 → `docs\` |

---

## 1. 一句话

**Harness = 万物皆插件的 AI Agent 运行底座。**

- 聊天 UI、模型适配、读写文件、跑命令、Skill、计划模式、目标、MCP……全是**插件**。
- **配置档 Profile** = 有序叠加的组合包（Bundle）+ 你自己的覆盖（Patch）。
- 桌面版、Web、Headless、SDK、ACP 只是**同一套能力，不同外壳**。
- 底层框架是 **Cordis**：插件向共享上下文贡献服务、类型化事件与可逆副作用；卸载即撤销。不存在「打补丁的特权内核」。

本机 `dsh web`（干净 Profile）主界面：

![Web 主界面](assets/guide/01-main-ui.png)

侧边栏：会话 / 工作区 / 插件 / 自动化任务：

![侧边栏与会话](assets/guide/02-sidebar-sessions.png)

```
你的覆盖  cordis.patch.yml / --patch
        ▲
组合包 bundles（dsh-base → dsh-web-app / headless / sdk …）
        ▲
启动器 dsh（或桌面 Electron 壳）
```

---

## 2. 核心名词（对照官方术语表）

官方完整定义见 `docs/glossary.zh.md`。下表是零基础速查。

| 概念 | 通俗解释 | 你机器上的位置 |
|---|---|---|
| `dsh` | 启动器：选哪个 Profile 启动 | `G:\nodejs\dsh.ps1`（全局 CLI）；包本体 `G:\nodejs\node_modules\@deepseek-ai\dsh\` |
| Profile（配置档） | 一套组装 | `C:\Users\admin\.dsh\profiles\<名>\`（现有：`desktop` / `web` / `headless`） |
| Bundle（组合包） | 一包预设插件补丁 | 看各 Profile 的 `package.json` → `dsh.profile.bundles` |
| Patch（补丁） | 按 `id` **整块替换** config | 桌面：`C:\Users\admin\.dsh\profiles\desktop\cordis.patch.yml` |
| Plugin（插件） | 最小功能单元 | CLI 插件 README：`G:\nodejs\node_modules\@deepseek-ai\dsh\node_modules\@deepseek-ai\<插件>\` |
| Workspace（工作区） | Agent 干活的项目目录 | 列表：`C:\Users\admin\.dsh\storages\workspace.json` |
| Session（会话） | 仅追加事件日志 | `C:\Users\admin\.dsh\sessions\<工作区编码>\` |
| Agent（智能体） | 读改跑、委派、维护目标 | 由 `dsh-base` 等插件提供 |
| Turn / Step | 轮次 / 步骤 | 官方：`docs\architecture.zh.md` |
| Goal（目标） | 同会话持久完成目标 | 落在会话日志里 |
| Plan Mode | `/plan` 软指引 | 插件 `dsh-plan-mode` |
| Skill | 可选说明书 | 优先项目 `.dsh\skills`；用户级也可 `C:\Users\admin\.agents\skills\`（你已有） |
| Seam（能力缝） | Definition + Provider + Consumer | 官方：`docs\glossary.zh.md` |
| `$DSH_HOME` | 数据根 | **你本机 = `C:\Users\admin\.dsh`** |

**口诀：改配置找 Patch；干活在 Workspace；记忆落在 Session。**

---

## 3. 架构总览（官方 `architecture.zh.md` 精简）

### 3.1 Cordis

产品每一部分都是插件，包括模型适配器、工具注册表、会话日志、**agent loop 本身**，因此都可以从配置替换。扩展方式是把新插件挂到旁边，而不是改内核。

### 3.2 Profile 叠加顺序（空树 → 有序层）

1. Profile 的 `dsh.profile.bundles` 各组合包 patch（列表顺序）
2. 该 Profile 的 `cordis.patch.yml`
3. 全局 `$DSH_HOME/cordis.patch.yml`（若有）
4. 命令行 `--patch`（可重复）

查看本机合成结果（不启动应用）：

```powershell
dsh --profile web --dump-config
dsh --profile web --dump-default-config
dsh --profile web --dump-config-schema
```

### 3.3 随附 Profile

| Profile | 入口 | 用途 |
|---|---|---|
| `desktop` | 桌面程序 | Electron；保留名，**CLI 不能** `dsh desktop` |
| `web` | `dsh web` | 浏览器 GUI，打印带 token 的 URL |
| `headless` | `dsh headless "任务"` | 一次性任务，答完退出 |
| `sdk` | `dsh --profile sdk` | JSON-RPC stdio，给 SDK |
| `sdk-minimal` | 同左 | 刻意不叠 `dsh-base` 的极简树 |
| `acp` | `dsh --profile acp` | Agent Client Protocol，给编辑器/自动化 |

共享第一层通常是 **`dsh-base`**（模型、工具、持久化、沙箱与审批、设置、凭据、遥测）。其上：`dsh-web-app` / `dsh-headless` / `dsh-sdk-app` / `dsh-acp-app`。

### 3.4 桌面 vs CLI

- 桌面在签名资源里带匹配的 dsh 运行时，使用保留的 `$DSH_HOME/profiles/desktop`。
- 与 npm CLI **共享产品数据**（会话、工作区、凭据），但包、启用选择与锁文件相互独立。
- 桌面内置 CLI / pnpm 管理其已初始化插件；改桌面插件优先走 GUI 或桌面内置命令。

### 3.5 核心包（知道即可）

| 包域 | 职责 |
|---|---|
| `core/session` | 仅追加 SessionEvent 日志 |
| `core/system-prompt` | 提示词片段与工具 schema 组装 |
| `core/tools` | 作用域工具注册表 + 把关执行流水线 |
| `core/agent` + `agent-loop` | Agent 注册表与默认驱动器 |
| `llm/llm` | 消息、流式、适配器 seam |

事件三域：**会话事件**（持久）· **Agent 事件**（进行中）· **能力事件**（`fs/*`、`tools/*` 等策略钩子）。

---

## 4. 本机文件地图（对照用，最重要）

> 下面路径全部是你这台 Windows 上实测存在的。符号名 `$DSH_HOME` = `C:\Users\admin\.dsh`。

### 4.1 三个「家」

| 家 | 完整路径 | 是什么 | 手改？ |
|---|---|---|---|
| APP | `G:\harness\` | 桌面程序本体（`DeepSeek Harness.exe`） | 不要动 |
| CLI | `G:\nodejs\node_modules\@deepseek-ai\dsh\` | 全局 `dsh` 包（0.2.1-rc.5）+ 官方插件与 README | 只读参考 |
| DATA | `C:\Users\admin\.dsh\` | Profile、会话、凭据、用量、第三方插件数据 | 配置可改 |

顺带：

| 路径 | 用途 |
|---|---|
| `G:\nodejs\dsh.ps1` | PowerShell 里敲 `dsh` 时的入口脚本 |
| `C:\Users\admin\AppData\Roaming\@deepseek-ai\dsh-desktop\` | 桌面壳 Electron 缓存 / 窗口设置 |
| `h:\loongzero.com\harness.loongzero.com\` | 本学习站仓库（文档 + PPT + `docs\` 镜像） |

### 4.2 桌面程序 `G:\harness\`

```
G:\harness\
├─ DeepSeek Harness.exe          ★ 桌面入口（双击这个）
├─ Uninstall DeepSeek Harness.exe
├─ version
└─ resources\
   ├─ app.asar                   桌面前端 + 主进程
   ├─ app.asar.unpacked\
   └─ runtime\                   桌面内置运行时（不依赖你的 nvm）
      ├─ bin\                    内置 node 等
      ├─ cli\                    桌面内置命令
      ├─ office-skills\          Office 技能资源
      └─ primary-runtime\        内置 pnpm 等，用来装插件
```

### 4.3 数据目录 `C:\Users\admin\.dsh\`（你改配置主要来这）

```
C:\Users\admin\.dsh\
├─ profiles\                              ★ 所有 Profile
│  ├─ desktop\                            ★ 桌面正在用的（保留名，CLI 不能启动）
│  │  ├─ package.json                     bundles 顺序 + 已装依赖
│  │  ├─ cordis.yml                       空根（别往这堆业务）
│  │  ├─ cordis.patch.yml                 ★ 你的覆盖（模型/主题/提供方…）
│  │  ├─ pnpm-lock.yaml / node_modules\
│  │  └─ .dsh-market\ / .plugin-manager\
│  ├─ web\                                `dsh web` 用
│  ├─ headless\                           `dsh headless "任务"` 用
│  └─ node_modules\                       多 Profile 共享依赖
├─ sessions\                              ★ 会话记录（按工作区编码分目录）
│  ├─ --H-Deepseek-harness-workspace-02--\
│  ├─ --H-Harness-playground--\
│  ├─ --H-loongzero.com-app.vintage.loongzero.com--\
│  └─ --C-Users-admin-.dsh-bili-duty--\
├─ storages\
│  └─ workspace.json                      工作区列表 / 置顶归档
├─ .credentials.yaml                      ★ API Key（勿提交、勿分享）
├─ settings.yaml.imported
├─ pet.json                               桌宠状态
├─ task-board\                            任务看板
├─ dsh-usage\ / dsh-agents\ / dsh-session-archive\
├─ dsh-market\ / dsh-ops\ / dsh-dafeiyu\  第三方插件数据
└─ bili-duty\                             第三方插件自治工作区
```

你当前 **desktop** Profile 的 bundles（`profiles\desktop\package.json`）：

```
@deepseek-ai/dsh-base
@deepseek-ai/dsh-web-app
dshmarket
dsh-better-sidebar
dsh-context
dsh-ego-browser
billion-context
dsh-ops
dsh-cost-meter
```

另有依赖里的皮肤 / 桌宠等：`dsh-dafeiyu`、`dsh-dafeiyu-life`、`@smalltailqwq/dsh-client-ui-skin-maid-atelier`。

### 4.4 会话目录名怎么来的

工作区绝对路径 → 分隔符换成 `-`：

| 真实工作区路径 | 会话子目录 |
|---|---|
| `H:\Deepseek\harness\workspace-02` | `C:\Users\admin\.dsh\sessions\--H-Deepseek-harness-workspace-02--\` |
| `H:\Harness\playground` | `...\sessions\--H-Harness-playground--\` |
| `H:\loongzero.com\app.vintage.loongzero.com` | `...\sessions\--H-loongzero.com-app.vintage.loongzero.com--\` |

会话文件常见为 `session.v4.jsonl.zstd`（zstd 压缩 JSONL；generation 只增不改名）。

### 4.5 CLI 包里怎么读官方插件说明

```
G:\nodejs\node_modules\@deepseek-ai\dsh\
├─ README.zh.md                           启动器 / Profile 总说明
└─ node_modules\@deepseek-ai\
   ├─ dsh-base\README.zh.md
   ├─ dsh-agent-instructions\README.zh.md
   ├─ dsh-skill-filesystem\README.zh.md
   ├─ dsh-plan-mode\README.zh.md
   ├─ dsh-goal\README.zh.md
   ├─ dsh-tool-subagent\README.zh.md
   └─ dsh-mcp-client\README.zh.md
   …（其它 @deepseek-ai/dsh-*）
```

---

## 5. 五分钟上手（对齐 `docs/user/guide/index.zh.md`）

1. **配模型**：设置 → 模型 → 填 DeepSeek API Key 并保存（立即生效，不必重启）。第三方 / 自定义 OpenAI 兼容端点见 `docs/user/guide/providers.zh.md`。

![设置 · 模型](assets/guide/10-settings-models.png)

输入框旁也可快速换模型 / 推理等级：

![模型列表](assets/guide/05-model-list.png)

2. **选工作区**：点「选择工作区」添加并选中项目目录（**不选则输入框不可用**）。

![选择工作区](assets/guide/03-workspace-picker.png)

3. **发第一句**：`Summarize this repository and identify its main packages.`
4. **写 `AGENTS.md`**：项目根写构建命令、规范、禁区（性价比最高）。
5. **试 `/plan`**：复杂任务先方案再动手；长任务再用 Goal。

权限策略要求审批时，UI 会先问你（输入框「访问模式」）：

![访问模式](assets/guide/06-permission-mode.png)

Agent 模式（标准 / PTC / 极简 / 创造）：

![Agent 模式](assets/guide/07-agent-modes.png)

---

## 6. 配置改哪里

| 想改… | 完整路径 / 做法 |
|---|---|
| 默认模型 / 提供方 | `C:\Users\admin\.dsh\profiles\desktop\cordis.patch.yml`（`id: llm-pi-ai` / `agent-default-model`）；或 GUI 设置 → 模型 |
| Web Profile 覆盖 | `C:\Users\admin\.dsh\profiles\web\cordis.patch.yml` |
| API Key | `C:\Users\admin\.dsh\.credentials.yaml` 或 GUI（只写；保存后只见脱敏） |
| 主题等 UI | 同上 `cordis.patch.yml` 对应 `id` |
| 装/卸插件 | GUI 插件页；或 `dsh plugin --profile web add\|remove <包>`（desktop 优先桌面内置命令） |
| 临时叠加 | `dsh web --patch .\extra.yml` |
| 权限强度 | GUI Permissions；或环境变量 `DSH_PERMISSION_MODE` |
| 工作区列表 | GUI；文件 `C:\Users\admin\.dsh\storages\workspace.json` |
| 合成后的完整配置树 | `dsh --profile web --dump-config`（不启动） |

![插件页](assets/guide/08-plugins.png)

侧栏「更多」可进市场 / 创造插件：

![更多菜单](assets/guide/15-more-menu.png)

**自定义 Provider 示例**（patch **整块替换**该条目，编辑时保留其它字段）：

```yaml
- id: llm-pi-ai
  name: "@deepseek-ai/dsh-llm-pi-ai"
  config:
    providers:
      my-gateway:
        api: openai-completions   # 或 openai-responses / anthropic-messages / google-generative-ai
        baseURL: https://gateway.example/v1
        apiKeyEnv: GATEWAY_API_KEY
        models:
          - id: my-model
            contextWindow: 128000
            input: [text, image]  # 可选；视觉模型
```

协议必须与网关一致；一种提供方一种协议。Provider ID 永久，重命名请新建再删旧。密钥经 `apiKeyEnv` / 凭据引用，**不要**写进 patch 明文。

---

## 7. 一轮任务怎么跑

通俗五步：读指令 → 探项目 →（可选）计划 → 动手改 → 回报。

官方轮次（`docs/architecture.zh.md`）：

- **步骤 Step** = 一次模型请求 + 其工具调用  
- **轮次 Turn** = 领取输入后，直到不再欠工作  

持久事实进会话日志；**模型可见即已记录**——能重建每次请求。`deriveMessages()` 从日志投影模型历史。fork / 恢复 / 遥测都从已提交 settlement 派生。

对话页（「对话」Tab）：

![会话对话](assets/guide/12-session-chat.png)

轨迹页（「轨迹」Tab）：输入 / 模型 / 工具时间线，对应 Turn · Step：

![会话轨迹](assets/guide/13-session-trace.png)

---

## 8. 能力地图（功能 ↔ 插件族）

| 能力 | 代表插件 / 入口 | 说明 |
|---|---|---|
| 读写/搜索文件 | `dsh-tool-fs`、`dsh-tool-fs-search`、`dsh-fs-*` | 默认写入受工作区/沙箱约束 |
| Shell | `dsh-tool-pwsh`（Windows）/ `dsh-tool-bash` | 经 `ctx.shell` + 沙箱 |
| 计划模式 | `dsh-plan-mode` | `/plan` · `/plan off`；`exit_plan_mode` 呈交评审 |
| 同会话目标 | `dsh-goal`、`dsh-command-goal` | `/goal`；Goal Round 上限；恢复后需人类再授权激活 |
| 子 Agent | `dsh-tool-subagent` | 委派；树内 `send_message` |
| 跨 Session 消息 | `tool-session-control`（Web） | 默认关；见 `docs/user/session-control.zh.md` |
| Todo | `dsh-tool-todo` | Agent 自维护清单 |
| Skill | `dsh-skill*`、`dsh-tool-skill` | §9 |
| 项目指令 | `dsh-agent-instructions` | `AGENTS.md` / `CLAUDE.md` |
| Schedule | `dsh-schedule*` | 提醒 / 自动化任务页；见 `docs/user/guide/schedule.zh.md` |
| MCP | `dsh-mcp-client` | 默认不启服务器；记忆示例见 mcp-memory |
| 压缩 | `dsh-command-compact` 等 | `/compact` |
| 联网 | `dsh-tool-web` | 搜索 + 公开 HTTP(S)；拒内网 |
| 询问用户 | `dsh-tool-ask-user` | |
| Office | `dsh-skill-office` | 统一 `office` 技能 + 文档工具 |
| 插件市场 | 实验性自定义索引 | `docs/user/guide/plugin-market.zh.md` |
| GitHub 评审 webhook | 实验 overlay | `docs/user/guide/github-review.zh.md` |

更全子系统索引：`docs/subsystems/README.zh.md`。

---

## 9. 让 Agent 更懂项目

### 9.1 AGENTS.md / CLAUDE.md

加载由宽到窄（同内容的 `AGENTS.md` 与 `CLAUDE.md` 只载一次；有总字节预算，超了先丢宽泛再截断最具体）：

1. `C:\Users\admin\.dsh\AGENTS.md`（你目前没有这个文件，可按需新建）
2. `C:\Users\admin\.agents\AGENTS.md`（共享 agents 根；目录已存在）
3. 工作区 git 根到 cwd 每层的 `AGENTS.md` / `CLAUDE.md`
4. 本地叠加 `AGENTS.local.md` / `CLAUDE.local.md`（建议 gitignore）

### 9.2 Skill

格式：`<name>/SKILL.md`，YAML frontmatter 必填 `name`（kebab-case）与 `description`。

本地发现优先级（高 → 低，官方 `docs\subsystems\skills.zh.md`）：

| Rank | 根（本机对照） |
|---:|---|
| 100 | `<项目>\.dsh\skills` |
| 200 | `<项目>\.agents\skills` |
| 300 | `customSkillDirs`（patch 配置） |
| 400 | `C:\Users\admin\.dsh\skills`（你目前没有此目录） |
| 500 | `C:\Users\admin\.agents\skills`（**已存在**，Cursor/其它 agent 技能也在这） |
| 600 | 随包 `bundledSkillDir`（若配置） |

新增/改名/删 skill 通常不必重启；改正文每次加载重读。同名时更具体层覆盖。

---

## 10. 进阶功能速查

### 10.1 计划模式 Plan

- `/plan` 进入；`/plan off` 退出；可 `/plan 后接任务文本`。
- 激活时注入 `plan:policy` 软指引；**不替代**沙箱与审批。
- 退出工具要求完整 markdown 计划，经用户评审批准后才真正退出。

### 10.2 目标 Goal

- 附着在**现有会话**上的单个持久完成目标，不是独立对话、不是调度器。
- 阶段：`active` / `paused` / `blocked` / `complete`；有 Goal Round 上限。
- 激活态（armed/disarmed）是进程本地：恢复或 fork 后，需再次经 `/goal` 或工具的人类授权才会自动续跑。

### 10.3 Schedule

- Web profile 自带自动化任务页；也可让模型调 `schedule_*` 工具。
- 投递到现有对话 / 首次新建并复用 / 每次新建；宿主关闭则调度停止，重启会补投逾期。
- 详见 `docs/user/guide/schedule.zh.md`。

![自动化任务](assets/guide/09-schedule.png)

### 10.4 MCP 与记忆

- DSH 负责按 overlay 启动/连接 MCP，并把工具暴露为 `mcp__<server>__<tool>`。
- **不负责**下载服务器、建库、选 embedding、开云账号。
- 记忆互操作参考（默认关）：Memorix / MCP Reference Memory / Engram → `docs/user/guide/mcp-memory.zh.md`。
- stdio 桥会剥离典型凭据环境变量与全部 `DSH_*`；密钥放 `config.env` 覆盖，勿写 YAML 明文。

### 10.5 跨 Session 发消息

- 仅含 `dsh-web-app` 的 profile；默认 `tool-session-control` 禁用。
- patch：`disabled: false` 后重启；成功只表示进收件箱，不等回复。
- 归档目标拒收；不能用此工具打 subagent。见 `docs/user/session-control.zh.md`。

---

## 11. 权限、沙箱、代理、遥测

### 11.1 权限预设

默认表（`docs/subsystems/permission-presets.zh.md`）：

| 预设 | 沙箱 | 审批 |
|---|---|---|
| `workspace-write`（默认） | 工作区写 | `ask` |
| `danger-full-access` | 放开 | `never` |

`custom` / `auto` 为保留名。环境变量 `DSH_PERMISSION_MODE` 可切换。Windows 沙箱常用 ACL 受限令牌；写入限工作区 + 会话私有 temp。

设置 → 通用设置（权限 / 主题 / 字号等）：

![通用设置](assets/guide/11-settings-general.png)

### 11.2 网络代理

- 读 `HTTPS_PROXY` / `HTTP_PROXY` / `ALL_PROXY` / `NO_PROXY`（启动时）；也可写 `$DSH_HOME/.env`。
- **不读**操作系统「系统代理」；TUN 模式可透明代理。
- 不支持 SOCKS；`NO_PROXY` 不认 CIDR；loopback 始终直连。
- 项目仓库里的 `.env` **不能**设代理（防 clone 劫持出口）。见 `docs/user/guide/network-proxy.zh.md`。

### 11.3 遥测

- 默认多为 `FEEDBACK_ONLY`（显式反馈才上传会话相关数据）；彻底关闭用 `DSH_TELEMETRY_MODE=DISABLED`。

### 11.4 密钥

- 只放 `.credentials.yaml` 或环境变量；GUI 只写不可回读明文。
- 勿提交 git、勿写进 patch、勿贴进演示页。

---

## 12. 常用命令

```powershell
dsh --version
dsh web
dsh web --port 8080
dsh headless "run the tests"
dsh headless --json "run the tests"
dsh --profile web --dump-config
dsh rescue --from-default-profile web
dsh web --patch .\extra.yml
dsh plugin --profile web add <包名>
dsh --profile acp
dsh --profile sdk
```

完整帮助正文：`docs/cli-help.zh.md`。

常用环境变量：`DSH_HOME`、`DSH_AGENTS_HOME`、`DSH_PERMISSION_MODE`、`DSH_TELEMETRY_MODE`。

---

## 13. Python SDK（摘要）

见 `docs/user/guide/python-sdk.zh.md`。

- `pip install deepseek-harness-sdk`（含匹配原生运行时与 `dsh`）
- 默认拉起 `dsh --profile sdk`；极简示例用 `sdk-minimal`
- 暴露 profile 选择与有序 patch，不暴露完整 Cordis 树；持久插件仍用 `dsh plugin`
- 需要隔离的 workspace 与隔离的 Harness home

---

## 14. 插件开发入口（本站不展开）

官方路径：

- 基础：`docs/user/develop/basic/`（config / tool / publish）
- 框架：`docs/user/develop/framework/`（service / events）
- 实践：`docs/user/develop/practice/`
- Cordis 入门：`docs/cordis-tutorial/`、`docs/cordis-primer.zh.md`
- Cookbook：`docs/cookbook/`（加包、加工具、加 LLM 适配器、设置卡）
- 设计规范：`docs/core-guidelines/`、`docs/defensive-patterns/`

创造模式文档 skill 现为统一的 `dsh-doc`（升级说明见 `docs/upgrade-guide/`）。

---

## 15. 排障

| 现象 | 先查 |
|---|---|
| 输入框灰 | 未选工作区；或默认模型指向已删提供方 |
| 改配置无效 | 是否写在 `cordis.patch.yml`；是否整块替换丢字段；未开 HMR 需重启 |
| 想禁用插件 | `package.json` bundles 去掉，或 patch 对应 `id` 加 `disabled: true` |
| Profile 起不来 | `--dump-config`；`profiles/<名>/.plugin-manager/logs/` |
| 插件版本不符 | `engines.dsh`；需显式版本豁免 |
| 沙箱 fs 与普通 fs 叠 | 加载失败；只留沙箱提供方 |
| `dsh desktop` 被拒 | 保留名，只能开桌面程序 |
| 代理「浏览器通、终端不通」 | 导出 `HTTP(S)_PROXY` 或开 TUN |
| 跨 Session 工具找不到 | 非 web profile，或未启用 `tool-session-control` |

公开部署 / 反代：`docs/user/guide/public-deployments.zh.md`。  
桌面卸载清理：`docs/user/guide/desktop-uninstall-cleanup.zh.md`。

---

## 16. 官方文档阅读地图（本仓库镜像）

根目录：`h:\loongzero.com\harness.loongzero.com\docs\`

| 完整路径 | 内容 |
|---|---|
| `...\docs\glossary.zh.md` | 术语表 |
| `...\docs\architecture.zh.md` | 架构、轮次、seam、扩展点 |
| `...\docs\user\guide\` | 产品用户指南（模型、日程、MCP、市场、代理、SDK…） |
| `...\docs\user\session-control.zh.md` | 跨 Session 消息 |
| `...\docs\cli-help.zh.md` | CLI 帮助 |
| `...\docs\subsystems\` | 子系统词汇与 Cordis API |
| `...\docs\tool-catalog*.md` 等 | 生成目录（工具/配置/持久化） |
| `...\docs\cookbook\` | 分步 how-to |
| `...\docs\upgrade-guide\` | 升级破坏性变更 |
| `...\docs\SOURCE.md` | 上游仓库与提交号 |

同步方式见 `...\docs\README.md`。冲突时以 `docs\` / 上游为准。  
插件级中文 README 也可用：`G:\nodejs\node_modules\@deepseek-ai\dsh\node_modules\@deepseek-ai\<插件>\README.zh.md`。

---

## 17. 概念演示 PPT

- 打开：`h:\loongzero.com\harness.loongzero.com\ppt\index.html`
- 大纲：`h:\loongzero.com\harness.loongzero.com\ppt\大纲-v2.md`
- 生成/改演示：`h:\loongzero.com\harness.loongzero.com\.cursor\skills\guizang-ppt-harness\SKILL.md`
- 流程：`h:\loongzero.com\harness.loongzero.com\TECH_DESIGN.md` §「PPT 维护（guizang）」

---

## 18. 一张图（本机路径）

```
G:\harness\DeepSeek Harness.exe
        │ 内置 runtime
        ▼
C:\Users\admin\.dsh\profiles\desktop\
   package.json       ← bundles
   cordis.patch.yml   ← 你的覆盖（改这里！）
        │ 叠加
        ▼
dsh-base + dsh-web-app + 第三方插件
        │
   ┌────┼────────────┬──────────────────┐
   ▼    ▼            ▼                  ▼
模型   工具         会话日志            工作区
C:\Users\admin\.dsh\.credentials.yaml
               C:\Users\admin\.dsh\sessions\
               C:\Users\admin\.dsh\storages\workspace.json
                                    你的项目 + AGENTS.md + skills

CLI 旁路：G:\nodejs\dsh.ps1 → G:\nodejs\node_modules\@deepseek-ai\dsh\
学习站：  h:\loongzero.com\harness.loongzero.com\
```
