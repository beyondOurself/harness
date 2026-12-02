# DeepSeek Harness 学习文档

> 本站通俗层。技术事实以仓库内官方镜像 `docs/`（见 `docs/SOURCE.md`）为准；本文把官方术语翻成可上手地图，并**对照你这台机器上的真实路径**。  
> 本机实测版本：`dsh` / 桌面 **0.2.1-rc.5**（2026-12-01）。  
> 翻页演示：`h:\loongzero.com\harness.loongzero.com\ppt\index.html`。深度参考：`h:\loongzero.com\harness.loongzero.com\docs\`。

---

## 0. 怎么读

| 你想… | 先看 |
|---|---|
| 10 分钟建立心智模型 | §1–§4 + `ppt\index.html` |
| **启动→干活→关闭怎么流** | **§3.6** |
| **文件到底在哪** | **§4 本机文件地图（最重要）** |
| 配模型、选工作区、跑第一句 | §5、§8 |
| 改配置 / 装插件 | §4、§6、§12 |
| **bundles 名单是啥** | **§3.2「dsh.profile.bundles」** |
| **cordis.patch.yml 怎么读** | **§3.2「cordis.patch.yml」** |
| 懂轮次、计划、目标、子 Agent | §7、§9 |
| 接 MCP / 定时 / 代理 / SDK | §10、§11、§13 |
| 查官方原文 | §16 阅读地图 → `docs\` |
| **整机运转总图（环节+文件）** | **§19** |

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
| Bundle（组合包） | 一箱预设插件补丁（开机配方里的一箱） | 见 §3.2「dsh.profile.bundles」 |
| `dsh.profile.bundles` | Profile「开机要贴哪些箱子」的有序名单 | `profiles\<名>\package.json` → `dsh.profile.bundles` |
| Patch（补丁） | 个人贴纸：按 `id` **整块替换** config | 见 §3.2「cordis.patch.yml」 |
| `cordis.patch.yml` | bundles 贴完后再盖的个人覆盖 | `profiles\<名>\cordis.patch.yml` |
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

#### Profile 是什么（通俗）

**Profile ≠ 用户资料。** 它是一张「开机配方 / 启动卡」：决定这次启动装哪些插件、默认模型、权限、有没有 Web UI / 桌宠等。

| 概念 | 通俗类比 | 你机器上 |
|---|---|---|
| **Profile** | 启动卡：桌面 / 浏览器 / 无界面跑一次… | `C:\Users\admin\.dsh\profiles\<名>\`（如 `desktop` / `web` / `headless`） |
| **Bundle** | 卡上预装的扩展包合集 | `package.json` → `dsh.profile.bundles` |
| **Patch** | 你自己贴的贴纸：换模型、开关插件、改主题 | 同目录 `cordis.patch.yml`（按 `id` **整块替换**） |

同一套 Harness 底座，插不同 Profile → 界面和能力不同。改行为找当前 Profile 的 patch，不是改「内核」。

口诀回顾：**改配置找 Patch；干活在 Workspace；记忆落在 Session。**

#### `dsh.profile.bundles` 是什么（通俗）

**= 这张启动卡开机时要依次装上的功能包名单。**

写在该 Profile 的 `package.json` 里（本机桌面：`C:\Users\admin\.dsh\profiles\desktop\package.json`），字段路径是 `dsh.profile.bundles`：

```json
{
  "dsh": {
    "profile": {
      "bundles": [
        "@deepseek-ai/dsh-base",
        "@deepseek-ai/dsh-web-app",
        "dshmarket",
        "dsh-better-sidebar",
        "dsh-context",
        "billion-context",
        "dsh-ops",
        "dsh-cost-meter"
      ]
    }
  }
}
```

| 说法 | 意思 |
|---|---|
| **一个 Bundle** | 一箱已经配好的插件补丁（不是单个小插件，而是一整包） |
| **`dsh.profile.bundles` 列表** | 开机配方：按从上到下顺序往空配置树上贴 |
| **典型顺序** | 先 `dsh-base`（模型/工具/会话等内脏）→ 再 `dsh-web-app`（网页界面）→ 后面才是市场、侧栏等第三方 |
| **顺序为什么重要** | 后面的箱子可以改前面已经贴上的配置 |

和文件里另外两块的关系：

| 字段 / 文件 | 干什么 | 是不是开机贴树 |
|---|---|---|
| `dependencies` | npm 装了哪些包（版本锁在这） | **否**——只表示「磁盘上有这包」 |
| **`dsh.profile.bundles`** | 启动时真正按序贴进配置树的名单 | **是** |
| `cordis.patch.yml` | 你个人贴纸（换模型、开关插件…） | 是，但在 **bundles 全部贴完之后** 再贴 |

所以：皮肤、`dsh-ego-browser` 等可以出现在 `dependencies` 里，却**不一定**出现在 `bundles` 里——没进名单就不作为组合包那一层开机贴树。

类比：手机出厂预装 App 清单。`bundles` 是预装清单；`cordis.patch.yml` 是你事后改的设置。

#### `cordis.patch.yml` 是什么（通俗）

**= 这张启动卡的个人贴纸：bundles 出厂配方贴完之后，再用它按 `id` 整块盖掉对应插件配置。**

本机桌面：`C:\Users\admin\.dsh\profiles\desktop\cordis.patch.yml`。  
改默认模型、主题、权限、关某个插件、注册自定义模型店，都写在这。

整份文件是 **YAML 数组**，每一条 `-` 开头是一张贴纸。常见字段：

| 字段 | 人话 |
|---|---|
| `id` | 要盖住配置树里哪个零件（定位用，必须对上现有条目） |
| `name` | 这个零件对应哪个插件包（有的条可省略） |
| `config` | 盖上去的新设置（**整块替换**，不是和原来一点点合并） |
| `disabled: true` | 这个零件直接关掉 |

记一句：**先找 `id` 知道改的是哪块 → 再看 `config` / `disabled` 改成啥。**  
`llm-pi-ai` 里成百个 `models` 只是模型菜单；真正默认模型看 `agent-default-model`。

##### 摘取注解（对着桌面 patch 读）

下面摘自本机 `profiles\desktop\cordis.patch.yml`（模型菜单已大幅省略），**每行后面的 `#` 是讲解，不是文件原文必有**：

```yaml
- id: agent-default-model                    # 要改的零件名叫这个
  name: "@deepseek-ai/dsh-agent-default-model"  # 对应哪个插件包
  config:                                    # 下面整块盖上去（不是合并）
    provider: freellmapi                     # 默认用哪家模型店
    model: deepseek-v4-flash                 # 默认用哪个模型（开聊就用它）

- id: ui-theme                               # 改主题这块
  name: "@deepseek-ai/dsh-client-ui-theme"
  config:
    preference: dark                         # 界面用深色

- id: llm-pi-ai                              # 改「模型提供方」这块
  name: "@deepseek-ai/dsh-llm-pi-ai"
  config:
    providers:
      freellmapi:                            # 新注册一家店，店名叫 freellmapi
        displayName: FreeLLMAPI              # 界面上显示的名字
        api: openai-completions              # 说话协议：OpenAI 兼容
        baseURL: http://127.0.0.1:31415/v1   # 店的地址：本机代理
        apiKeyEnv: FREELMAPI_API_KEY         # 钥匙名；真钥匙在 .credentials.yaml
        models:                              # 这家店的菜单（能选哪些模型）
          - id: auto                         # 菜单项 id
            name: Auto (router picks)        # 菜单项显示名（自动路由）
          - id: deepseek-v4-flash
            name: DeepSeek V4 Flash
          # ……后面还有一大串模型，略……      # 只是菜单，不是默认全开跑

- id: ui-skin-maid-atelier
  disabled: true                             # 这块直接关掉（皮肤）

- id: permission                             # 改权限预设
  name: "@deepseek-ai/dsh-permission-presets"
  config:
    presets:
      workspace-write:                       # 档位：只能写工作区
        sandbox: workspace-write
        approval: ask                        # 动手前先问你
      danger-full-access:                    # 档位：全开
        sandbox: danger-full-access
        approval: never                      # 不问，直接干
    defaultPreset: danger-full-access        # 默认用最松那档

- id: ego-browser
  disabled: true                             # 这块直接关掉（浏览器插件）
```

你这份桌面 patch 里还有：`ui-settings*`（设置页状态）、`ui-chat`（对话用量显示）、`dafeiyu-life`（桌宠/B 站相关）等，读法相同——看 `id`，再看 `config`。

改完后：Web 常开 HMR 可热重载；桌面若未热更，重启 Profile 生效。核对最终树：`dsh --profile desktop --dump-config`（与 `--dump-default-config` 对比能看出「我改了啥」）。

#### 三条 dump 命令在看什么

下面命令**不启动应用**，只把「web 这套 Profile 叠出来的东西」打到终端后退出：

```powershell
dsh --profile web --dump-config
dsh --profile web --dump-default-config
dsh --profile web --dump-config-schema
```

| 命令 | 输出本质 | 含不含你的个人改动 | 日常何时用 |
|---|---|---|---|
| `--dump-config` | **最终生效**的插件配置树（YAML 条目列表） | 有（bundles → 本 Profile patch → 全局 patch → `--patch`） | 查「现在到底开了啥」、改完 patch 核对、Profile 起不来先 dump |
| `--dump-default-config` | **出厂**配置树（同 Profile，剥掉用户层） | 无（不含 `cordis.patch.yml` / 全局 patch / `--patch`） | 和上一份对比，看「我改了啥」 |
| `--dump-config-schema` | **字段说明书**（JSON Schema）+ 校验诊断 | 无关（是规则不是当前值） | 写 patch / 做插件时查某 `id` 的 `config` 允许哪些键 |

叠层对照：

```
bundles 默认（dsh-base + dsh-web-app + 第三方…）
        │
        ├─ --dump-default-config  ← 停在这里（出厂）
        │
        ▼
cordis.patch.yml / 全局 patch / --patch
        │
        └─ --dump-config          ← 叠完后的生效树

--dump-config-schema              ← 「说明书」+ 体检告警，不是生效值列表
```

#### 本机实测（web，2026-12-01）

| 命令 | 结果 | 说明 |
|---|---|---|
| `--dump-config` | 成功，约 50KB，**236** 条条目 | 开机装载清单 |
| `--dump-default-config` | 成功，与上一份 **字节级相同** | 因为 `profiles\web\cordis.patch.yml` 是空数组 `[]`，且没有全局 `$DSH_HOME\cordis.patch.yml`——没有用户层可剥 |
| `--dump-config-schema` | 退出码 1，约 1MB JSON + 尾部 `dsh: error/warning` | Schema 已打出；对装了大量第三方插件的树体检未完全过关。日常改模型/开关插件用前两条即可 |

你若在 patch 里改了例如 `agent-default-model`，两条 dump 就会分叉：default 仍是出厂值，`--dump-config` 变成你改过的。

#### `--dump-config` 输出怎么读

输出是 YAML「配置条目列表」，不是普通键值文件。

**层注释**（这一段从哪来）：

- `# == @deepseek-ai/dsh-base` → 底座（模型、会话、工具、权限…）
- `# == @deepseek-ai/dsh-base, patched by @deepseek-ai/dsh-web-app` → base 某行被 web-app 改过
- 其后还有 `dsh-web-app`、`dshmarket`、`dsh-better-sidebar`、`dsh-dafeiyu` 等——对应该 Profile `package.json` 里的 bundles 顺序

**每条常见字段**：

| 字段 | 意思 |
|---|---|
| `id` | 唯一名；写 patch 时按它定位并整块替换 |
| `name` | 实际加载的插件包 |
| `config` | 参数（模型、超时、路径…） |
| `disabled` | 关着；可为 `true` 或 `!!js ...` 运行时表达式 |
| `group: true` | 一组子插件的容器 |

本机片段示例：

```yaml
- id: agent-default-model
  name: '@deepseek-ai/dsh-agent-default-model'
  config:
    provider: deepseek-official
    model: deepseek-flash

- id: permission
  name: '@deepseek-ai/dsh-permission-presets'
  config:
    presets:
      workspace-write: { sandbox: workspace-write, approval: ask }
      danger-full-access: { sandbox: danger-full-access, approval: never }

# web-app 会先关掉一批底座工具，再在 Agent 预设里按模式挂回：
- id: tool-fs
  name: '@deepseek-ai/dsh-tool-fs'
  disabled: true
```

末尾常见第三方（侧栏、桌宠等）也会以独立 `# == ...` 段落出现。

#### `--dump-config-schema` 输出怎么读

主体是 JSON Schema（标题形如 `Cordis configuration for profile web`）：

- 根类型 `array`：整份配置是「条目数组」
- `$defs.entry`：每条可有哪些字段
- `$defs.patchList`：写 `cordis.patch.yml` 时的 patch 形状
- 另描述 `!!js` 在 Schema 里如何表示

尾部若出现 `dsh: error: unrecognized Loader tree carrier` 或各类 `warning`，表示 **Schema 生成了，但对当前树的体检有告警**——不等于 Profile 不能启动。查「现在开了啥」仍以 `--dump-config` 为准。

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

**怎么理解：一层底座，多套外壳。**

```
第 2 层（外壳，按 Profile 选一个）
  web 用 dsh-web-app
  headless 用 dsh-headless
  sdk 用 dsh-sdk-app
  acp 用 dsh-acp-app
        ▲
第 1 层（大家共用）
  dsh-base：模型、工具、会话存盘、沙箱/审批、设置、API Key、遥测…
```

`dsh-base` 先装上「Agent 干活必需的内脏」；上面再叠一层「怎么和人交互」。

| 外壳 | 多出来的能力 |
|---|---|
| `dsh-web-app` | 浏览器界面、侧栏、聊天页 |
| `dsh-headless` | 无 UI，跑完一句任务就退 |
| `dsh-sdk-app` | 给程序用的 JSON-RPC 管道 |
| `dsh-acp-app` | 给编辑器/自动化的 ACP 协议 |

所以 `dsh web` 和 `dsh headless` 换模型、写文件、权限那套逻辑是同一套（都来自 base），差在「有没有网页 / 是否答完就退出」。

例外：`sdk-minimal` **故意不叠** `dsh-base`，自己带一棵极简树。

### 3.4 桌面 vs CLI

- 桌面在签名资源里带匹配的 dsh 运行时，使用保留的 `$DSH_HOME/profiles/desktop`。
- 与 npm CLI **共享产品数据**（会话、工作区、凭据），但包、启用选择与锁文件相互独立。
- 桌面内置 CLI / pnpm 管理其已初始化插件；改桌面插件优先走 GUI 或桌面内置命令。

### 3.5 核心包（知道即可）

**核心包是什么：** 不是 Bundle（`dsh-base` 那种组合包），而是底座里真正干活的 **npm 插件包**——会话日志、提示词组装、工具流水线、Agent 循环、LLM 适配。`dsh-base` 启动时会把它们挂进 Cordis 树；表里的 `core/session` 等是**上游源码目录名**，发布到 npm 后叫 `@deepseek-ai/dsh-session` 等。

| 包域（上游目录） | npm 包名 | 职责 | `ctx` 键 |
|---|---|---|---|
| `packages/core/session` | `@deepseek-ai/dsh-session` | 仅追加 SessionEvent 日志 | `ctx.sessions` |
| `packages/core/system-prompt` | `@deepseek-ai/dsh-system-prompt` | 提示词片段与工具 schema 组装 | `ctx.systemPrompt` |
| `packages/core/tools` | `@deepseek-ai/dsh-tools` | 作用域工具注册表 + 把关执行流水线 | `ctx.tools` |
| `packages/core/agent` | `@deepseek-ai/dsh-agent` | Agent 接口、注册表与 `agent/*` 事件 | `ctx.agents` |
| `packages/core/agent-loop` | `@deepseek-ai/dsh-agent-loop` | 默认驱动器（真正跑一轮轮次） | `ctx.agentLoop` |
| `packages/core/scope` | `@deepseek-ai/dsh-scope` | 按 agent 划分作用域的注册原语 | 库，无 ctx 键 |
| `packages/llm/llm` | `@deepseek-ai/dsh-llm` | 消息、流式、适配器 seam | `ctx.llm` |

**完整路径对照（本机 / 本站）：**

| 包域 | 本机已安装（CLI 只读） | 本站文档镜像 | 上游源码（GitHub 仓内） |
|---|---|---|---|
| `core/session` | `G:\nodejs\node_modules\@deepseek-ai\dsh\node_modules\@deepseek-ai\dsh-session\` | `h:\loongzero.com\harness.loongzero.com\docs\subsystems\session.zh.md` | `https://github.com/deepseek-ai/deepseek-harness/tree/master/packages/core/session` |
| `core/system-prompt` | `G:\nodejs\node_modules\@deepseek-ai\dsh\node_modules\@deepseek-ai\dsh-system-prompt\` | `h:\loongzero.com\harness.loongzero.com\docs\subsystems\system-prompt.zh.md` | `https://github.com/deepseek-ai/deepseek-harness/tree/master/packages/core/system-prompt` |
| `core/tools` | `G:\nodejs\node_modules\@deepseek-ai\dsh\node_modules\@deepseek-ai\dsh-tools\` | `h:\loongzero.com\harness.loongzero.com\docs\subsystems\tools.zh.md` | `https://github.com/deepseek-ai/deepseek-harness/tree/master/packages/core/tools` |
| `core/agent` | `G:\nodejs\node_modules\@deepseek-ai\dsh\node_modules\@deepseek-ai\dsh-agent\` | `h:\loongzero.com\harness.loongzero.com\docs\subsystems\core.zh.md` | `https://github.com/deepseek-ai/deepseek-harness/tree/master/packages/core/agent` |
| `core/agent-loop` | `G:\nodejs\node_modules\@deepseek-ai\dsh\node_modules\@deepseek-ai\dsh-agent-loop\` | 同上 `core.zh.md` | `https://github.com/deepseek-ai/deepseek-harness/tree/master/packages/core/agent-loop` |
| `core/scope` | `G:\nodejs\node_modules\@deepseek-ai\dsh\node_modules\@deepseek-ai\dsh-scope\` | `h:\loongzero.com\harness.loongzero.com\docs\subsystems\scope.zh.md` | `https://github.com/deepseek-ai/deepseek-harness/tree/master/packages/core/scope` |
| `llm/llm` | `G:\nodejs\node_modules\@deepseek-ai\dsh\node_modules\@deepseek-ai\dsh-llm\` | `h:\loongzero.com\harness.loongzero.com\docs\subsystems\llm-streaming.zh.md` | `https://github.com/deepseek-ai/deepseek-harness/tree/master/packages/llm/llm` |

中文 README（装在本机包内，可直接打开）：

- `G:\nodejs\node_modules\@deepseek-ai\dsh\node_modules\@deepseek-ai\dsh-session\README.zh.md`
- `G:\nodejs\node_modules\@deepseek-ai\dsh\node_modules\@deepseek-ai\dsh-system-prompt\README.zh.md`
- `G:\nodejs\node_modules\@deepseek-ai\dsh\node_modules\@deepseek-ai\dsh-tools\README.zh.md`
- `G:\nodejs\node_modules\@deepseek-ai\dsh\node_modules\@deepseek-ai\dsh-agent\README.zh.md`
- `G:\nodejs\node_modules\@deepseek-ai\dsh\node_modules\@deepseek-ai\dsh-agent-loop\README.zh.md`
- `G:\nodejs\node_modules\@deepseek-ai\dsh\node_modules\@deepseek-ai\dsh-scope\README.zh.md`
- `G:\nodejs\node_modules\@deepseek-ai\dsh\node_modules\@deepseek-ai\dsh-llm\README.zh.md`

官方总表：`h:\loongzero.com\harness.loongzero.com\docs\architecture.zh.md` §「核心包」。  
上游仓：`https://github.com/deepseek-ai/deepseek-harness`（本站镜像提交见 `docs\SOURCE.md`）。

事件三域：**会话事件**（持久）· **Agent 事件**（进行中）· **能力事件**（`fs/*`、`tools/*` 等策略钩子）。

### 3.6 从启动到关闭的完整流向

> 以 **Web / 桌面** 为主线（`dsh web` 或 `DeepSeek Harness.exe` → profile `web` / `desktop`）。Headless / SDK 同属「组合 → 挂载 → 跑」骨架，只是外壳不同（无浏览器 / 答完就退 / JSON-RPC）。  
> 准绳：`docs\architecture.zh.md`、`docs\agent-lifecycle.zh.md`、本机 `G:\nodejs\node_modules\@deepseek-ai\dsh\node_modules\@deepseek-ai\dsh-app-boot\README.zh.md`。

#### 总览图（一张看完）

```mermaid
flowchart TB
  A[你启动: dsh web / 桌面 exe] --> B[读环境与 DSH_HOME]
  B --> C[选定 Profile 目录]
  C --> D[按序叠加 bundles + patch]
  D --> E[运行时包解析 / 版本门禁]
  E --> F[Cordis Loader 按条目挂载插件]
  F --> G{required 插件都起来?}
  G -->|否| X[释放已挂载 → 启动失败退出]
  G -->|是| H[应用就绪: Web URL / 桌面窗]
  H --> I[选 Workspace + 开/复用 Session]
  I --> J[按 Agent 预设挂载工具箱]
  J --> K[你发一句 → Turn / Step 循环]
  K --> L{还欠工作?}
  L -->|是 工具结果/续跑| K
  L -->|否| M[Turn 结束 · 等下一句]
  M --> K
  H --> N[关窗 / Ctrl+C / 进程退出]
  N --> O[取消进行中工作]
  O --> P[卸载插件树 · 撤销副作用]
  P --> Q[进程结束]
```

#### A. 启动阶段：按顺序加载了什么

| 顺序 | 做什么 | 通俗理解 | 你机器上常见位置 |
|---:|---|---|---|
| 1 | 启动器进进程 | 开「主机电源」 | CLI：`G:\nodejs\dsh.ps1` → `@deepseek-ai\dsh`；桌面：`G:\harness\DeepSeek Harness.exe`（内置 runtime） |
| 2 | 定数据根 `$DSH_HOME` | 所有配置/会话住哪 | 默认 `C:\Users\admin\.dsh` |
| 3 | 读环境层 | 代理、开关等 | 进程环境 + `$DSH_HOME\.env`（调用目录 `.env` 有限制，代理名只认 home） |
| 4 | 选 Profile | 插哪张启动卡 | `C:\Users\admin\.dsh\profiles\web\` 或 `desktop\` |
| 5 | 读 `package.json` → `dsh.profile.bundles` | 预装扩展包名单（有序） | 同目录 `package.json` |
| 6 | 空树开始叠加 | 配方一层层贴上 | ① 各 bundle 的 patch ② `profiles\<名>\cordis.patch.yml` ③ `$DSH_HOME\cordis.patch.yml` ④ CLI `--patch` |
| 7 | 兼容性 / 版本门禁 | 插件声明的 `engines.dsh` 等是否匹配；不通过则拒载或跳过 bundle | 豁免可在 profile `compatibility.json` |
| 8 | 安装 runtime resolution | 告诉 Node 从哪解析这些包 | 启动器内部；桌面用内置 runtime，不依赖你的 nvm |
| 9 | Loader **按条目**导入并激活插件 | 真正「装上零件」；每条有 `id` / `name` / `config` | 合成结果可用 `dsh --profile web --dump-config` 预览（不启动） |
| 10 | 结算 + required 审计 | 可选插件挂了警告可继续；**必需**挂失败 → 整树释放、启动失败 | Web 相关必需含 `agent-loop`、`webserver`、`web-runtime`、`connection` 等（见 app-boot） |
| 11 | 报告就绪 | Web 打印带 token 的 URL；桌面窗加载前端并连上 Host | 浏览器 / Electron 窗 |

**Web 上常见「先底座、后外壳」**（名称随你 bundles 变化）：

```
dsh-base          → 模型 / 会话 / 工具注册表 / 沙箱审批 / 凭据 / 设置 / 遥测 …
     ↓
dsh-web-app       → HTTP + 浏览器 UI + 四个 Agent 预设（标准/PTC/极简/创造）…
     ↓
你装的第三方      → 市场、侧栏、桌宠等（若在 package.json bundles 里）
     ↓
你的 patch         → 换默认模型、插 MCP、自定义 preset…
```

桌面：Electron 壳先起 → 私有 Desktop Host 调同一套 profile runner → 窗里加载打包 Web → 启动注入就绪后激活 Client 插件；**产品数据**（会话/工作区/凭据）与 CLI 共享，**包与锁文件**与 CLI 相互独立。

#### B. 就绪之后：一次「干活」怎么流

```mermaid
sequenceDiagram
  participant 你
  participant UI as Web/桌面 UI
  participant Sess as Session 日志
  participant Loop as AgentLoop
  participant LLM as 模型适配器
  participant Tools as 工具流水线

  你->>UI: 选择/添加 Workspace
  Note over UI: 未选工作区时输入框不可用
  你->>UI: 选 Agent 模式（如标准）
  UI->>Loop: 按 preset 挂载该会话工具箱
  你->>UI: 发送一句话
  UI->>Sess: 入队（持久事实进会话日志）
  UI->>Loop: 唤醒驱动器
  Loop->>Sess: turn/start
  Loop->>Tools: 本步可见工具快照 ToolStep
  Loop->>LLM: 组装系统提示 + 工具 schema → 流式请求
  LLM-->>UI: 助手流式输出
  alt 模型要调工具
    Loop->>Sess: tool/call
    Loop->>Tools: 审批/沙箱 → 执行
    Tools->>Sess: tool/result
    Loop->>LLM: 带工具结果再请求（同 Turn 下一 Step）
  end
  Loop->>Sess: turn/end（不再欠工作）
  Note over Sess: 落盘 sessions\<工作区编码>\session.v*.jsonl.zstd
```

要点（对应 §7）：

1. **Workspace** = Agent 默认干活的项目目录（列表在 `storages\workspace.json`）。
2. **Session** = 仅追加事件日志；模型能看见的内容都必须能从日志重建。
3. **Agent 预设** = 本会话工具箱（标准/PTC/极简/创造）；与 Profile 正交。
4. **Turn（轮次）** = 领到输入后，做到「不再欠工作」。
5. **Step（步骤）** = 一次模型请求 + 其间的工具调用。
6. 工具默认受 **沙箱 + 访问模式（权限预设）** 约束；要审批时 UI 先问你。

#### C. 运行中还可发生的事（不是关进程）

| 现象 | 流向 |
|---|---|
| 改 `cordis.patch.yml` 且 HMR 开启（web 常见） | 监视 → 重新组合 → 卸旧条目 / 起新条目 → `app-boot/config-reload`；**不必**整进程重启 |
| HMR 关或不存在 | 改配置后需重启进程才完整生效 |
| 创造模式装插件 / MCP | 写组合包 → plugin manager 装进 **当前 Profile** → 常经 HMR 或重启进入树；之后标准会话也能用已挂上的 MCP 工具 |
| `/plan`、Goal、子 Agent | 仍在同一 AgentLoop / Session 框架里，只是多策略或多种子树 |

#### D. 关闭阶段：怎么卸干净

```mermaid
flowchart LR
  A[关窗 / Ctrl+C / 杀进程 / required 启动失败] --> B[取消进行中的 Turn/工具]
  B --> C[等待当前工作收尾或超时]
  C --> D[Loader 按依赖卸载插件]
  D --> E[各插件撤销副作用<br/>定时器/端口/监听/子进程…]
  E --> F[Session 已落盘的保留<br/>未提交的流式碎片可能丢失]
  F --> G[进程退出]
```

| 顺序 | 做什么 | 说明 |
|---:|---|---|
| 1 | 收到退出或致命错误 | 桌面关窗、CLI 中断、`installFailLoud` 捕获未处理异常等 |
| 2 | 取消进行中工作 | AgentLoop：取消并等待当前工作，再释放（队列清理失败也不跳过释放） |
| 3 | 卸载插件树 | Cordis：**卸载即撤销**注册与副作用，没有「打了补丁的特权内核」残留逻辑 |
| 4 | 磁盘上留下什么 | 会话日志、凭据、workspace 列表、patch **仍在** `$DSH_HOME`；下次启动再组合挂载 |
| 5 | 进程结束 | 端口释放；桌面壳与 Host 一并退出 |

#### E. 用一条故事串起来

1. 你双击桌面或敲 `dsh web` → 启动器读 `C:\Users\admin\.dsh`，打开 `profiles\desktop` 或 `web`。  
2. 按 bundles（`dsh-base` → `dsh-web-app` → …）+ 你的 patch 拼出插件清单，Loader 逐个挂上。  
3. 界面就绪 → 你选工作区 → 选「标准」→ 发「给登录页加校验」。  
4. 开 Turn：模型读 Session 历史 + 工具表 → 可能 `read`/`edit`/shell → 结果写回 Session → 再问模型 → Turn 结束。  
5. 你关程序 → 取消未完工具 → 插件树拆掉 → 会话文件还在，明天还能打开同一 Session。

官方细图：`h:\loongzero.com\harness.loongzero.com\docs\agent-lifecycle.zh.md`（Turn/Step 时序）、`docs\architecture.zh.md` §轮次流程、`docs\tool-execution-pipeline.zh.md`（工具流水线）。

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

**Agent 模式 = Agent 预设（agent preset）**：同一会话里给 Agent 换一套「人设 + 工具箱 + 技能」，不是换 Profile，也不是换模型。

Profile 决定「开哪台机器」；**Agent 模式决定「这个会话里工人带哪套工具」**。选模式 = 挂载该 preset 的 `plugins` 列表。已开着的会话保留旧组合；**新会话 / 新建 Agent** 才用改过的定义。权限（访问模式）是另一套，不管沙箱松紧。

UI 名称 ↔ 配置：

| UI | `config.id` | 配置行 id | 本机合成来源（web） |
|---|---|---|---|
| 标准 | `standard` | `preset-standard` | `G:\nodejs\node_modules\@deepseek-ai\dsh\node_modules\@deepseek-ai\dsh-web-app\presets\standard.patch.yml` |
| PTC | `ptc` | `preset-ptc` | 同上目录 `ptc.patch.yml` |
| 极简 | `minimal` | `preset-minimal` | 同上目录 `minimal.patch.yml` |
| 创造 | `cordis` | `preset-cordis` | 同上目录 `cordis.patch.yml` |

核对合成结果：`dsh --profile web --dump-config`，搜 `preset-`。

#### 四种内置（举例）

| 模式 | 工具怎么暴露 | 典型用途 | 例子 |
|---|---|---|---|
| **标准** `standard` | 原生直接调 `read` / `edit` / shell / 搜索 / plan / goal / subagent / web… | 日常写代码默认档 | 「给这个仓库加登录页」→ 直接调文件工具改代码 |
| **PTC** `ptc` | 模型主要只看到 `run_code`，在程序里再调文件/命令（`tool-presentation` 的 `mode: ptc`） | 批量 / 程序化操作 | 「批量重命名 20 个文件」→ 写循环一次跑完，而不是连打 20 次 `edit` |
| **极简** `minimal` | 工具很少；几乎关掉读写改文件（可留读图）；人格更短；偏持久 shell | 问答、少动仓库 | 「解释这段报错含义」→ 少乱改文件 |
| **创造** `cordis` | 接近标准，另加 `cordis_inspect`、可启用的 plugin manager，以及创造向 skill（现多归到 `dsh-doc`） | 扩展 Harness、接 MCP | 「给当前 profile 接一个 MCP 并 ping」→ 写组合包 patch → 装插件 → 会话里生效 |

官方实践：`h:\loongzero.com\harness.loongzero.com\docs\user\develop\practice\dynamic-cordis.zh.md`。包说明：`G:\nodejs\node_modules\@deepseek-ai\dsh\node_modules\@deepseek-ai\dsh-agent-preset\README.zh.md`、`...\dsh-agent-preset-registry\README.zh.md`。

#### 标准 vs 创造（最容易混淆）

**创造 ≈ 标准那套改项目能力 + 改 Harness 的检视 / 装插件 / 创造向 skill。**  
在创造里既可以改业务仓库，也可以让 Agent 改 Profile、接 MCP、写组合包。但**不是严格超集**（个别插件开关可能和标准不完全一样）；日常只改项目仍建议用标准——创造上下文更重。

关键分界：**「创造模式能干的事」≠「只有创造模式才能干」。**

| | 标准 | 创造 |
|---|---|---|
| 改你的业务代码 | ✅ 主力 | ✅ 也能 |
| Agent 检视运行时（`cordis_inspect`） | 通常没有 / 不全 | ✅ |
| Agent 写组合包并用 `plugin_manager` 安装 | 预设里常关掉 | ✅ |
| 创造向 skill（如 `dsh-doc`） | 一般不挂 | ✅ |
| 你本人手改 `cordis.patch.yml` / `dsh plugin` | ✅ 不绑模式 | ✅ 不绑模式 |

一句话：**标准 = 改项目；创造 = 改 Harness 自己（让 Agent 当装配工）。人工作业不绑模式；「跟 Agent 说你去装配」才要创造。**

**场景对照：**

| 你想做的事 | 用哪个 | 为什么 |
|---|---|---|
| 写代码时把好流程落成 Skill（`.dsh/skills/.../SKILL.md`） | **标准** | Skill 是项目文件，标准有完整读写改；不必切创造 |
| 日常改业务仓库 | **标准** | 默认档，够用、更轻 |
| **第一次**把微信开发者工具等接到 Harness（装 MCP / 写入 Profile） | **创造**，或手改 patch / `dsh plugin` | 标准里 Agent 往往缺装插件那套工具 |
| MCP / 插件**已经接好**之后，日常测小程序、调已有工具 | **标准** | 通道挂在 Profile 上，标准会话也能用 |
| 对话里让 Agent 写插件包、改组合、检视 Cordis | **创造** | 标准缺检视 / 装插件链路 |

---

#### 自定义模式怎么做、效果是什么

本质：**再插一条** `@deepseek-ai/dsh-agent-preset`，或 **按 id 整块替换** 已有 preset 的 `config`（含整份 `plugins`，**不**和内置列表自动合并）。

**做法 A — 写入当前 Profile 的 `cordis.patch.yml`**（如 `C:\Users\admin\.dsh\profiles\web\cordis.patch.yml` 或 `desktop\cordis.patch.yml`）：

```yaml
- id: preset-my-review
  name: '@deepseek-ai/dsh-agent-preset'
  config:
    id: my-review
    name: 只读评审
    description: 只读代码、不改文件
    order: 10
    plugins:
      - id: persona
        name: '@deepseek-ai/dsh-persona'
        config:
          prefix: You are a code reviewer. Do not modify files.
      - id: tool-fs
        name: '@deepseek-ai/dsh-tool-fs'
        config:
          read: true
          write: false
          edit: false
      - id: tool-fs-search
        name: '@deepseek-ai/dsh-tool-fs-search'
```

**做法 B — 覆盖内置**：对 `preset-standard` 等同 id 做整块替换（要保留你还想要的插件行，漏了就没了）。

**做法 C — 创造模式对话**：让 Agent 写组合包，用 plugin manager 装进 profile（见上文 `dynamic-cordis`）。

**效果：**

1. 输入框 / 模式列表多出一个可选项（或内置项行为被改掉）。
2. 选中后，该会话 Agent 只带你列的工具与提示词。
3. 会话日志记下 preset id；重启按 **当前定义** 恢复，定义没了会拒绝恢复。
4. 改 preset **不影响已在跑的 Agent**；新开会话才用新定义。
5. 默认新会话用哪个：看 `agent-preset-registry` 的 `default` / UI 里保存的默认（常见是 `standard`）。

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

---

## 19. 整机运转总览（环节 · 文件 · 总图）

> 把 §1–§4、§3.6、§7–§8 收成一张心智图。细时序仍看 `docs\agent-lifecycle.zh.md`、`docs\tool-execution-pipeline.zh.md`、本文 §3.6。

### 19.1 一句话

**Harness = 启动器拼插件树 → AgentLoop 跑 Turn/Step → Session 落盘。** 没有特权内核，全是 Cordis 插件。

| 层 | 是什么 | 你怎么碰 |
|---|---|---|
| **外壳** | desktop / web / headless / sdk / acp | 换 Profile |
| **底座** | `dsh-base`：模型、工具、会话、沙箱、凭据 | 几乎不动包，只改 patch |
| **干活** | Workspace + Session + AgentLoop | 选目录、发话、看轨迹 |

口诀：**改配置找 Patch；干活在 Workspace；记忆落在 Session。**

### 19.2 三个「家」+ 关键文件

```
APP   G:\harness\DeepSeek Harness.exe          桌面壳 + 内置 runtime
CLI   G:\nodejs\node_modules\@deepseek-ai\dsh\  dsh 启动器与官方插件
DATA  C:\Users\admin\.dsh\                     ★ 你真正改的地方
DOC   h:\loongzero.com\harness.loongzero.com\docs\  官方镜像
```

| 环节 | 关键文件 |
|---|---|
| 选配方 | `~\.dsh\profiles\<名>\package.json` → `dsh.profile.bundles`（通俗解释见 §3.2） |
| 你的覆盖 | `~\.dsh\profiles\<名>\cordis.patch.yml`（按 `id` 整块替换；通俗讲解见 §3.2） |
| 全局覆盖 | `~\.dsh\cordis.patch.yml`（若有） |
| 工作区列表 | `~\.dsh\storages\workspace.json` |
| 会话日志 | `~\.dsh\sessions\<路径编码>\session.v*.jsonl.zstd` |
| API Key | `~\.dsh\.credentials.yaml` |
| 项目指令 | 工作区 `AGENTS.md` / `.dsh\skills\` |
| 预览生效树 | `dsh --profile web --dump-config`（不启动） |

Profile 叠加顺序：

```
空树 → bundles（有序）→ 本 Profile patch → 全局 patch → --patch
```

### 19.3 运转四段

#### A. 启动（拼树）

1. `dsh` / 桌面 exe 进进程  
2. 定 `$DSH_HOME`（本机 `C:\Users\admin\.dsh`）  
3. 读 `.env` / 代理  
4. 打开 Profile 目录  
5. 叠 bundles + patch  
6. Cordis Loader 按条目挂插件（`id` / `name` / `config`）  
7. required 审计（缺 `agent-loop` / `webserver` 等 → 整树释放、启动失败）  
8. 就绪：Web 打 URL / 桌面开窗  

Web 常见叠层：`dsh-base` → `dsh-web-app` → 第三方 → 你的 patch。

#### B. 就绪（选干活场）

选 **Workspace** → 选 **Agent 预设**（标准/PTC/极简/创造，决定本会话工具箱）→ 开/复用 **Session**。

#### C. 干活（Turn / Step）

| 概念 | 含义 |
|---|---|
| **Turn** | 领到一句输入后，做到「不再欠工作」 |
| **Step** | 一次模型请求 + 其间的工具调用 |

核心包：

| 包 | 职责 |
|---|---|
| `dsh-session` | 仅追加事件日志 |
| `dsh-system-prompt` | 提示词 + 工具 schema |
| `dsh-tools` | 注册表 + 执行流水线（审批/沙箱） |
| `dsh-agent` / `dsh-agent-loop` | Agent 接口 + 默认驱动器 |
| `dsh-llm` | 模型流式适配 |

一轮：入队 Session → `turn/start` → 组装提示 → LLM 流式 → 若调工具：`tool/call` → pre/审批/沙箱/execute/post → `tool/result` → 再 Step → `turn/end`。

**模型可见即已记录**：历史全从 Session 重建。

#### D. 关闭

取消进行中 Turn/工具 → 按依赖卸载插件（副作用撤销）→ 进程退出。  
磁盘留下：会话、凭据、workspace 列表、patch；下次启动再挂树。

### 19.4 一轮里文件怎么动

```
你发话
  → UI
  → Session 追加 user/message          ~/.dsh/sessions/...
  → AgentLoop
  → 读 AGENTS.md / Skill               工作区 / ~/.agents/skills
  → LLM（凭据）                        ~/.dsh/.credentials.yaml
  → 工具改项目文件                     Workspace 目录（沙箱内）
  → Session 追加 tool/* + assistant/*
  → turn/end
```

### 19.5 完整流程图

```mermaid
flowchart TB
  subgraph BOOT["① 启动 · 拼插件树"]
    A1[dsh / DeepSeek Harness.exe] --> A2["$DSH_HOME = ~/.dsh"]
    A2 --> A3[选 Profile: desktop/web/…]
    A3 --> A4["读 package.json bundles"]
    A4 --> A5["叠: bundles → cordis.patch.yml → 全局 → --patch"]
    A5 --> A6[版本门禁 + 包解析]
    A6 --> A7[Cordis Loader 挂载条目]
    A7 --> A8{required 全起?}
    A8 -->|否| AX[释放树 · 启动失败]
    A8 -->|是| A9[就绪: Web URL / 桌面窗]
  end

  subgraph READY["② 就绪 · 选场"]
    A9 --> B1[选 Workspace<br/>storages/workspace.json]
    B1 --> B2[选 Agent 预设 · 挂工具箱]
    B2 --> B3[开/复用 Session<br/>sessions/编码/]
  end

  subgraph WORK["③ 干活 · Turn/Step"]
    B3 --> C1[你发一句]
    C1 --> C2[Session 入队持久事实]
    C2 --> C3[AgentLoop turn/start]
    C3 --> C4[system-prompt + ToolStep]
    C4 --> C5[LLM 流式]
    C5 --> C6{要调工具?}
    C6 -->|是| C7["tools: pre → 审批/沙箱 → execute → post"]
    C7 --> C8[Session tool/result]
    C8 --> C5
    C6 -->|否| C9{还欠工作?}
    C9 -->|是| C4
    C9 -->|否| C10[turn/end]
    C10 --> C11[等下一句]
    C11 --> C1
  end

  subgraph SIDE["旁路 · 不停进程"]
    S1[改 patch + HMR] --> S2[重组合 · 热替换条目]
    S3["/plan · Goal · 子Agent · MCP"] --> C3
    S4[项目 AGENTS.md / skills] --> C4
  end

  subgraph SHUT["④ 关闭"]
    A9 --> D1[关窗 / Ctrl+C]
    C3 -.-> D1
    D1 --> D2[取消 Turn/工具]
    D2 --> D3[卸载插件 · 撤销副作用]
    D3 --> D4[进程退出]
    D4 --> D5["磁盘保留: sessions / credentials / patch / workspace"]
  end

  subgraph FILES["关键文件落点"]
    F1["profiles/*/package.json + cordis.patch.yml"]
    F2[".credentials.yaml"]
    F3["storages/workspace.json"]
    F4["sessions/*/session.v*.jsonl.zstd"]
    F5["工作区 AGENTS.md · .dsh/skills"]
  end

  A4 -.-> F1
  C5 -.-> F2
  B1 -.-> F3
  C2 -.-> F4
  C4 -.-> F5
```
