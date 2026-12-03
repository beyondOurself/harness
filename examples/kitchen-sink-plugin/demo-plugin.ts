/**
 * Harness 厨房水槽 Demo 插件（教学用 · 行级白话注释）
 *
 * 干什么：演示「插件能做的常见事」——读配置、挂服务、注册工具、听事件、安检、子插件、卸载清理。
 * 怎么跑：改 load.patch.yml 里的绝对路径 → dsh web --patch ... → 终端过滤 [demo-kitchen]
 * 怎么测：对 Agent 说 Use demo_greet to greet Ada；名字带 forbid 会被拦住。
 *
 * 完整 LLM 适配器 / jobs / 设置卡 / 三包 seam 不在本文件，见 docs/user/develop/ 与 cookbook。
 */

// 从 Cordis 拿「上下文」类型：apply 里的 ctx 就是这块插座板
import type { Context } from '@deepseek-ai/cordis'
// Service：把自己挂成「别人能 inject 用的服务」的基类
import { Service } from '@deepseek-ai/cordis'
// Schema：描述配置长什么样、默认值是啥；加载时自动校验
import Schema from '@deepseek-ai/schemastery'
// defineTool：声明一个模型可调的工具；PreToolDecision：安检钩子要返回的允许/拒绝结果类型
import { defineTool, type PreToolDecision } from '@deepseek-ai/dsh-tools'
// 副作用导入：把 tools 相关事件类型挂进 Cordis（听 tools/result 等才有类型）
import '@deepseek-ai/dsh-tools'

// 所有调试日志统一前缀，方便终端过滤
const TAG = '[demo-kitchen]'

// 小工具：打印一步在干嘛；有第二参数就一起打出来
function log(step: string, detail?: unknown) {
  if (detail === undefined) {
    // 只打一句话
    console.log(`${TAG} ${step}`)
    return
  }
  // 一句话 + 详情对象
  console.log(`${TAG} ${step}`, detail)
}

// ---------- 告诉 TypeScript：我们往 Cordis 上加了哪些名字 ----------
// declare module = 「给官方包打补丁式类型」，不是运行时代码
declare module '@deepseek-ai/cordis' {
  // 扩展 Context：别人写 ctx.demoKitchen 时编辑器知道有这个服务
  interface Context {
    // 本插件对外提供的服务实例类型
    demoKitchen: DemoKitchenService
  }

  // 扩展 Events：自定义事件名 + 参数类型，emit/on 才不会瞎写
  interface Events {
    // 广播「我准备好了」，带上问候语
    'demo-kitchen/ready': (payload: { greeting: string }) => void
    // bail 表决事件：可返回字符串表示「我截胡了」，或 undefined 表示「我不管」
    'demo-kitchen/check': (input: string) => string | undefined
    // waterfall 流水线：必须调 next()，可改下游结果
    'demo-kitchen/transform': (
      input: string, // 流水线入口数据
      next: () => Promise<string>, // 交给下一段处理
    ) => Promise<string> // 最终吐出的字符串
  }
}

// ---------- 配置形状：用户在 patch 的 config 里填这些 ----------
// 给 TypeScript 用的接口（编译期）
export interface Config {
  greeting: string // 打招呼前缀，比如「你好」
  enableTool: boolean // 要不要注册 demo_greet 工具
  tickMs: number // 定时器间隔毫秒；0 表示不开定时器
}

// 给运行时用的 schema：缺字段补默认值，类型不对就加载失败
export const Config: Schema<Config> = Schema.object({
  greeting: Schema.string().default('Hello from kitchen-sink'), // 默认英文问候
  enableTool: Schema.boolean().default(true), // 默认打开工具
  tickMs: Schema.number().default(0), // 默认不 tick，避免刷屏
})

// 插件显示名（日志/调试里能看到）
export const name = 'demo-kitchen-sink'
// 必需依赖：必须先有「工具柜」服务，没有就一直等，不会瞎跑 apply
export const inject = ['tools']

// ---------- 对外服务：别的插件 inject: ['demoKitchen'] 后就能调 ping() ----------
// 注意：dsh 用 Node「只剥类型」加载 .ts，不能写 constructor(private x) 这种参数属性
export class DemoKitchenService extends Service {
  // 问候语单独存字段（不要写在构造参数里）
  greeting: string

  // 构造时传入共享 ctx + 问候语
  constructor(ctx: Context, greeting: string) {
    // 第二个参数 'demoKitchen' = 挂到 ctx 上的键名 → ctx.demoKitchen
    super(ctx, 'demoKitchen')
    // 记住配置里的问候语
    this.greeting = greeting
    // 证明服务已经挂上
    log('service: DemoKitchenService 已挂到 ctx.demoKitchen', { greeting })
  }

  // 给别人调用的小方法：证明服务活着
  ping(): string {
    // 拼一句 pong
    const out = `pong · ${this.greeting}`
    // 打日志方便调试
    log('service.ping()', out)
    // 把结果返回给调用方
    return out
  }
}

// ---------- 子插件：独立生命周期；父插件卸掉时它也会卸 ----------
function childLogger(ctx: Context) {
  // 子插件自己的 apply 开始
  log('child: childLogger apply 开始')
  // 听父插件发出的 ready；解构出 greeting
  ctx.on('demo-kitchen/ready', ({ greeting }) => {
    // 子插件收到广播
    log('child: 收到 demo-kitchen/ready', { greeting })
  })
  // 登记一个 effect：卸载时自动跑返回的清理函数
  ctx.effect(() => {
    // 注册瞬间打一行，证明 effect 挂上了
    log('child: effect 注册（卸载时会打清理日志）')
    // 返回清理函数 = 子插件卸载时执行
    return () => log('child: effect 清理 · 子插件卸载')
  })
  // 子插件 apply 收尾
  log('child: childLogger apply 结束')
}

// ---------- 主插件入口：框架加载本插件时调用；config 已通过 Schema 校验 ----------
export function apply(ctx: Context, config: Config) {
  // 打印完整配置，确认 patch 是否生效
  log('========== apply 开始 ==========', {
    greeting: config.greeting, // 问候语
    enableTool: config.enableTool, // 是否注册工具
    tickMs: config.tickMs, // 定时器间隔
  })

  // ===== 1) 提供服务 =====
  log('步骤1: new DemoKitchenService')
  // new 一下就会在 super() 里挂到 ctx.demoKitchen
  const kitchen = new DemoKitchenService(ctx, config.greeting)
  // 马上自测 ping，确认服务可用
  log('步骤1: ping 自检 →', kitchen.ping())

  // ===== 2) 可选服务：没有也不报错（别写进 inject）=====
  // get：有就返回，没有 undefined
  const metrics = ctx.get('metrics')
  // 多数环境没有 metrics，打印「不存在」是正常的
  log('步骤2: ctx.get(metrics)', metrics ? '存在' : '不存在（正常）')

  // ===== 3) 自定义资源（定时器等）——卸载必须清干净 =====
  if (config.tickMs > 0) {
    // 用户开了定时器
    log('步骤3: 注册 tick effect', { tickMs: config.tickMs })
    // effect：里面创建资源，返回「怎么拆」
    ctx.effect(() => {
      // 每隔 tickMs 毫秒打一行
      const timer = setInterval(() => {
        log('effect: tick')
      }, config.tickMs)
      // 定时器已启动
      log('步骤3: setInterval 已启动')
      // 卸载时清定时器，避免泄漏
      return () => {
        clearInterval(timer) // 停表
        log('effect: 清理 · clearInterval（主插件卸载）')
      }
    })
  } else {
    // tickMs=0：不开真定时器，仍挂空 effect，方便你看「卸载清理」日志
    log('步骤3: tickMs=0，跳过定时器；仍注册空 effect 方便看卸载')
    ctx.effect(() => {
      log('步骤3: 空 effect 已注册')
      // 卸载时只打日志
      return () => log('effect: 清理 · 空 effect（主插件卸载）')
    })
  }

  // ===== 4) 挂子插件 =====
  log('步骤4: ctx.plugin(childLogger)')
  // plugin：再开一个小 Fiber；父挂了，子才活；父卸，子跟着卸
  ctx.plugin(childLogger)

  // ===== 5) 广播 ready =====
  log('步骤5: ctx.emit(demo-kitchen/ready)', { greeting: config.greeting })
  // emit：所有监听者都能收到（含子插件里的监听）
  ctx.emit('demo-kitchen/ready', { greeting: config.greeting })

  // ===== 6) bail 表决：谁先返回有效值谁赢 =====
  log('步骤6: 注册 demo-kitchen/check 监听')
  // on：挂监听；卸载时框架自动摘掉，不用手写 off
  ctx.on('demo-kitchen/check', (input) => {
    // 看看有人拿什么字符串来表决
    log('event: demo-kitchen/check 入参', input)
    // 输入里带 block → 我们截胡
    if (input.includes('block')) {
      log('event: demo-kitchen/check → 短路返回 blocked-by-demo')
      return 'blocked-by-demo' // 非空返回值 = bail 结束，后面监听器不跑了
    }
    // 返回 undefined = 表示「我弃权，让后面的人继续」
    log('event: demo-kitchen/check → 继续（undefined）')
    return undefined
  })

  // ===== 7) waterfall：流水线，必须 next() =====
  log('步骤7: 注册 demo-kitchen/transform 监听')
  ctx.on('demo-kitchen/transform', async (input, next) => {
    // 看入口数据
    log('event: demo-kitchen/transform 入参', input)
    // 一定要调 next()，否则整条流水线断掉（这是故意设计，可用来拦截）
    const down = await next()
    // 在下游结果前面盖个 [demo] 前缀
    const out = `[demo] ${down}`
    log('event: demo-kitchen/transform 出参', out)
    // 把加工后的结果交回去
    return out
  })

  // ===== 8) 旁观工具结果：只看不改 =====
  log('步骤8: 注册 tools/result 旁观')
  // tools/result：工具跑完后的通知；这里不要改 result
  ctx.on('tools/result', (exec, result) => {
    // 先打出是哪个工具、参数、是否错误
    log('hook: tools/result', {
      name: exec.name, // 工具名
      args: exec.arguments, // 调用参数
      isError: result.isError, // 是否失败
    })
    // 不是我们的 demo_greet 就不管
    if (exec.name !== 'demo_greet') return
    // 把结果内容块拼成纯文本（只取 text 类型）
    const text = result.content
      .map((b) => (b.type === 'text' ? b.text : '')) // 非 text 块当成空串
      .join('') // 拼成一整句
    // 只打前 200 字，避免刷屏
    log('hook: tools/result · demo_greet 文本', text.slice(0, 200))
  })

  // ===== 9) 执行前安检：可允许 / 拒绝 =====
  log('步骤9: 注册 tools/pre-execute')
  // tools/pre-execute 是 waterfall：返回决策或 next() 交给下游
  ctx.on('tools/pre-execute', async (exec, next): Promise<PreToolDecision> => {
    // 每次有工具要跑都会进这里
    log('hook: tools/pre-execute', {
      name: exec.name, // 哪个工具
      args: exec.arguments, // 参数快照
    })
    // 只管我们自己的工具
    if (exec.name === 'demo_greet') {
      // 取出 name 参数；没有就当空串
      const who = String((exec.arguments as { name?: string })?.name ?? '')
      // 名字里带 forbid → 拒绝执行
      if (who.toLowerCase().includes('forbid')) {
        log('hook: tools/pre-execute → DENY', { who })
        // kind:'deny' = 官方约定的拒绝形状
        return { kind: 'deny', reason: 'demo kitchen blocked this name' }
      }
      // 放行，继续往下走流水线
      log('hook: tools/pre-execute → allow · next()', { who })
    }
    // 其它工具 / 已允许：把控制权交给下一个钩子
    return next()
  })

  // ===== 10) 注册模型可调工具 demo_greet =====
  if (config.enableTool) {
    log('步骤10: ctx.tools.register(demo_greet)')
    // register：放进工具柜；插件卸载时会自动拿走
    ctx.tools.register(
      // defineTool：按统一 DSL 描述工具（参数校验、输出、执行）
      defineTool({
        name: 'demo_greet', // 模型看到的工具名（调用时用这个）
        description: 'Kitchen-sink demo: greet someone by name.', // 给模型看的说明书
        parameters: {
          // 参数表：模型必须填 name
          name: {
            type: 'string', // 字符串
            required: true, // 必填
            description: 'Who to greet', // 参数说明
          },
        },
        output: {
          schema: { type: 'string' }, // 规范返回值是字符串
          // render：把规范值变成模型可见的内容块
          render: (_args, value) => {
            log('tool: demo_greet.render', value)
            // 一个 text 块交给模型读
            return [{ type: 'text', text: value }]
          },
        },
        // execute：真正干活；args 已经按 schema 校验过
        async execute(args) {
          log('tool: demo_greet.execute 开始', args)
          // 用配置里的问候语 + 对方名字
          const out = `${config.greeting}, ${args.name}!`
          log('tool: demo_greet.execute 结束', out)
          // 只返回规范字符串；不要在这里拼 UI
          return out
        },
      }),
    )
    log('步骤10: demo_greet 已注册')
  } else {
    // patch 里关掉了工具
    log('步骤10: enableTool=false，跳过注册 demo_greet')
  }

  // ===== 开机自测：自己触发事件，确认监听挂上了 =====
  log('自测: ctx.bail(demo-kitchen/check, all-good)')
  // 不含 block → 监听器弃权 → 结果多半是 undefined
  const checkOk = ctx.bail('demo-kitchen/check', 'all-good')
  log('自测: bail 结果(all-good)', checkOk ?? '(undefined，无人拦截)')

  log('自测: ctx.bail(demo-kitchen/check, please-block-me)')
  // 含 block → 应返回 blocked-by-demo
  const checkBlock = ctx.bail('demo-kitchen/check', 'please-block-me')
  log('自测: bail 结果(block)', checkBlock ?? '(undefined)')

  log('自测: ctx.waterfall(demo-kitchen/transform)')
  // 第三个参数是流水线最底层「默认实现」：这里原样返回 'raw'
  void ctx.waterfall('demo-kitchen/transform', 'raw', async () => 'raw').then((out) => {
    // 期望类似：[demo] raw
    log('自测: waterfall 结果', out)
  })

  // apply 收尾提示
  log('========== apply 结束 · 等待 Agent 调用 demo_greet ==========')
  log('提示: 对 Agent 说 Use demo_greet to greet Ada')
  log('提示: 名字含 forbid 会被 pre-execute 拒绝，例如 forbid-bot')
}

/**
 * 加载示例（绝对路径改成你机器上的本文件）：
 *
 * ```yaml
 * - insert:
 *     - id: demo-kitchen
 *       name: 'H:/loongzero.com/harness.loongzero.com/examples/kitchen-sink-plugin/demo-plugin.ts'
 *       config:
 *         greeting: '你好'
 *         enableTool: true
 *         tickMs: 0
 * ```
 *
 * `dsh web --patch ./examples/kitchen-sink-plugin/load.patch.yml`
 *
 * 终端过滤：`[demo-kitchen]`
 * 然后对 Agent 说：Use demo_greet to greet Ada.
 */
