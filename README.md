# @transo/transo-lab-materials

[English](README_en.md)

面向 Transo Reasona 的本地实验室物料管理 Cordis 组合包插件，包含：

- **样品管理**：多类型与自定义字段（内置血清、血浆、组织、细胞、DNA、RNA、蛋白等常用类型与字段，可一键补全，每类带图标）；条码登记与快速检索；完整生命周期（入库存放、分发、转移、归还、衍生、废弃）；四级存储树（冰箱 → 柜 → 层架 → 位置）；批量操作与筛选视图；自动生成的流转记录。
- **物料管理**：主数据、多批次、多单位；入库、领用、退库、盘点、报废；扫码出入库；效期与低库存预警；关键物料审批。主数据、批次、单据、设备均支持自定义字段。
- **设备管理**：登记 → 维护 → 停用；使用记录关联人员与项目；统一台账与实时状态；预约冲突检测。

全部本地运行，无远程服务；数据是你指定目录下的 JSON 文件。

## 架构

```text
 右侧栏面板（React）                 Agent（skills + shell）
        │  fetch + SSE                    │  node lib/cli.js
        ▼                                 ▼
   Transo Reasona host 路由 ──────┐   CLI（同一份代码，不经 HTTP）
                                  ▼
                   core 库（纯 TypeScript）
                                  ▼
                        数据目录（JSON）
```

界面与 CLI 共用同一个命令注册表（`实体.动作`，如 `samples.create`）。host 通过 `POST /api/transo-lab-materials/cmd` 暴露它，CLI 在进程内直接调用。两者都直接读写数据目录并持有目录锁，因此可以同时运行。

### 数据目录

解析顺序：`--data-dir` → 环境变量 `LAB_MATERIALS_DATA_DIR` → 插件配置 `dataDir` → `~/.transo/lab-materials`。

```text
meta.json                 结构版本与计数器
config/*.json             自定义字段、人员、项目、预警、存储树
samples/ materials/ batches/ stock-tx/ approvals/
equipment/ maintenance/ usage/ reservations/   每条记录一个 JSON 文件
events/<yyyy-mm>.jsonl    只追加的审计日志（时间、人员、位置、状态）
```

写入是原子的（临时文件 + rename）并由目录锁串行化。库存结余由出入库流水推导；`doctor` 会校验结余，并可修复能够推导的问题。

**操作人**仅作为审计标签，不做权限控制；审批只是带操作人姓名的状态流转。

## 使用

### 侧边栏面板

有两个入口打开同一个面板：右侧栏的 **实验室** 标签，以及左侧栏面板列表里「插件」下方的 **实验室** 入口（以整页显示）。包含样品、物料、设备、设置四个视图。界面只用 `@deepseek-ai/dsh-client-ui-primitives` 的组件和 `--dsw-*` 设计 token，插件自带 CSS 仅负责布局；布局随面板宽度用容器查询自适应。标签（二维码 + Code 128）通过隐藏的 iframe 打印。

### 供 Agent 与脚本使用的 CLI

```sh
node lib/cli.js samples create --name "血清A" --type general --operator alice --data-dir /path/to/data
node lib/cli.js stock issue --material MAT-0001 --qty 10 --operator alice
node lib/cli.js schema          # 全部命令、枚举、自定义字段定义
node lib/cli.js doctor --fix
```

每次调用输出一行 JSON：`{"ok":true,"data":…}` 或 `{"ok":false,"error":{"code","message"}}`，出错时退出码非 0。错误码：`invalid`、`not_found`、`conflict`、`state`、`locked`、`io`、`internal`。结构化参数用 `--json '{…}'`、`--json @文件` 或 `--json -`（标准输入）。

### Skills

向 Transo Reasona skill 注册表注册四个 skill（`lab-materials`、`lab-samples`、`lab-stock`、`lab-equipment`）。每个 skill 下发时都附带运行时信息块：Node 与 CLI 的绝对路径和当前数据目录，Agent 无需猜测路径。

## 配置

`cordis.patch.yml` 以如下选项插入插件：

| 选项 | 含义 |
| --- | --- |
| `dataDir` | 数据目录；留空按上述顺序解析。 |
| `operator` | 调用未指定操作人时使用的默认审计标签。 |
| `node` | skill 运行时信息块中的 Node 可执行文件（默认当前进程）。 |

自定义字段、人员、项目与效期预警在 **设置** 视图中编辑（也可用 `config get/set`）。**设置 → 自定义字段** 中的「补全预设字段」（命令行 `fields apply-presets`）只补充缺失的样品类型和字段，不覆盖已有内容。

## 安装到 Transo Reasona

```sh
pnpm install && pnpm run build
pnpm dsh plugin --profile web add /path/to/Transo-dsh-lab-materials
```

## 开发

```sh
pnpm install
pnpm run typecheck
pnpm run test      # 单元、CLI、host、并发测试，以及界面样式门禁
pnpm run build     # lib/index.js（host）、lib/cli.js、lib/client.js
```

测试包含界面样式门禁：插件 CSS 不得出现字面颜色、阴影、字体族与 `!important`；只能读取 Transo Reasona 主题中真实存在的 `--dsw-*` token；浏览器产物不得引入 Node 模块。

## 限制

- 每个数据目录同一时刻一个写锁；请放在本地磁盘，不要放在网络共享上。
- 自定义字段按字段逐个编辑；删除字段或更改类型时不会迁移已有数据。
