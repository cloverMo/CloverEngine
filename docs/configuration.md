# 配置手册 · CloverEngine 1.0

[回到首页](../README.md) · [安装与示例验证](../examples/README.md) · [动作、技能与 Java API](integration.md) · [Blockbench 制作](../studio/README.md)

以一个完整示例说明对应关系。服务端用内部名 `CloverRay` 选中怪物，`Mob.yml` 把它映射为 `星潮鳐`，客户端再打开 `models/星潮鳐/model.json`。同样的映射也可以把物品 `TideCrystal` 指向三维模型，把 `TideGem` 指向 PNG。

## 文件放在哪里

| 想改什么 | 服务端 `plugins/CloverEngine/` 下的文件 | 客户端 `CloverEngine/` 下的资源 |
| --- | --- | --- |
| 全局调试 | [config.yml](../examples/server/plugins/CloverEngine/config.yml) | 画质设置单独放到游戏实例 `config/` |
| MythicMobs 生物 | [Mob.yml](../examples/server/plugins/CloverEngine/Mob.yml) 或 `Mob/` | [models/星潮鳐/](../examples/client/CloverEngine/models/星潮鳐/) 与 [effects/](../examples/client/CloverEngine/effects/) |
| 三维物品 | [Item.yml](../examples/server/plugins/CloverEngine/Item.yml) 或 `Item/` | [items/tide_crystal/](../examples/client/CloverEngine/items/tide_crystal/) |
| PNG 物品 | [ItemIcon.yml](../examples/server/plugins/CloverEngine/ItemIcon.yml) 或 `ItemIcon/` | [icon/](../examples/client/CloverEngine/icon/) |

首次启动时插件生成带注释的空映射，以及同名目录。可以同时使用顶层文件和任意层级的子目录，例如 `Item/武器/近战.yaml`。使用 UTF-8 编码、空格缩进，每个文件不超过 4 MiB。三类配置支持 `.yml` 和 `.yaml`。

**内部名写在顶层，区分大小写。** 同类重复、同一文件重复，以及三维物品与 PNG 物品重名都会报错。生物单独计名。不同内部名可以共用同一资源。冲突时查看日志里的两处文件与行号。启动时配置无效会停用插件，在线重载解析失败会保留上一份有效映射。

## 绑定生物

将以下内容放入 `Mob.yml`。匹配的是 [MythicMobs 怪物内部名](../examples/server/plugins/MythicMobs/Mobs/CloverRay.yml)，显示名可以另取。

```yaml
CloverRay:
  model: 星潮鳐
  scale: 1.0
```

- `model` 为模型目录名，长度 1–96 个字符，可用汉字、字母、数字、下划线和连字符。
- `scale` 与模型资源里的倍率相乘。这里及物品映射中的 `scale` 默认 1，须大于 0 且不超过 64。
- 自动绑定需要 MythicMobs。服务器按实际追踪关系发送实体状态，玩家不会被替换。改大客户端特效距离也无法显示服务器未追踪的怪物。

## 绑定三维物品

将以下内容放入 `Item.yml`。`model` 对应 `items/` 下的单层目录。

```yaml
TideCrystal:
  model: tide_crystal
  scale: 1.0
```

- 打开[方晶模型](../examples/client/CloverEngine/items/tide_crystal/model.json)，可以看到 `elements` 定义各部分，`textures.atlas` 引用同目录的 `crystal.png`，各面用 `#atlas` 选择贴图。`display` 分别控制 GUI、手持、掉落和展示框等视角。
- 采用自带 `elements` 的独立 Minecraft Java 版静态物品模型。贴图引用 `core:1` 对应模型目录下的 `1.png`。不支持父模型链、OBJ 和物品骨骼动画。单个模型最多 64 张贴图、150000 个面，还要符合客户端缓存预算。
- 修改本地资源后执行 `/ce reload items`。它重载已请求过的物品，首次使用的资源会按需加载。

## 绑定 PNG 物品

将以下内容放入 `ItemIcon.yml`。适合宝石、材料和像素武器。静态透明 PNG 会按轮廓生成侧面，宽和高分别不超过 1024 像素。

```yaml
TideGem:
  texture: 材料/灵石.png
TideSword:
  texture: 武器/雷剑.png
  held: true
  scale: 1.25
  center: false
  offset: [0, 0, 0]
```

| 字段 | 默认值 | 作用 |
| --- | --- | --- |
| `texture` | 必填 | 相对 `icon/` 的 PNG 路径，子目录用 `/` 分隔 |
| `held` | `false` | 启用武器手持姿态 |
| `center` | `false` | 第一人称将图标移向中央并正面显示 |
| `scale` | `1` | 手持缩放 |
| `offset` | `[0, 0, 0]` | 手持平移，每单位为 1/16 格，各轴范围 −64 至 64 |

手持调整不影响背包、快捷栏或展示框。`Item` 与 `ItemIcon` 合计最多 1024 条，编码后不超过 30000 字节。想把方晶改成图标时，先从 `Item` 删除 `TideCrystal`，再在 `ItemIcon` 中用同一内部名填写 `texture`，最后执行一次 `/ce server reload`。保留了专属 NBT 的旧物品无需重发。

## 安装与更新本地资源

[config.yml](../examples/server/plugins/CloverEngine/config.yml) 只需要 `debug: false`。需要排查生物绑定时临时改为 `true`，使用 `/ce server reload` 后查看服务端日志。诊断完再关闭。

1. 每位玩家安装相同版本的[客户端资源](../examples/client/CloverEngine/)。可以随自己的客户端整合包提供，游戏目录下应直接出现 `CloverEngine/models/`、`CloverEngine/effects/`、`CloverEngine/items/`、`CloverEngine/icon/`。
2. 服务端只发送外观映射、动作和特效状态。资源文件由客户端本地读取。发布新资源时先更新玩家端文件，再更新服务端映射。
3. 管理员用 `/ce server reload` 重载映射，用 `/ce server stats` 检查数量。重载会重建生物绑定，建议避开战斗。玩家用 `/ce reload` 重读本机文件。

## 客户端画质

复制 [cloverengine.properties](../examples/client/config/cloverengine.properties) 到游戏实例的 `config/`，修改后重启客户端。没有此文件时使用默认值，旧版配置存在时会回读 `config/clovermodel.properties`。布尔值请小写。

| 选项 | 默认值 | 调整建议 |
| --- | --- | --- |
| `model`、`mesh` | `HIGH` | 模型和动态网格分别可选 `LOW`、`MEDIUM`、`HIGH` |
| `particles` | `1024` | 每帧粒子上限 0–4096，设 0 关闭粒子 |
| `range` | `256` | 特效距离 1–256 格 |
| `animationHz` | `0` | 自动采样，或设为 1–240 次/秒 |
| `cacheMiB` | `256` | 资源缓存预算 32–1024 MiB |
| `maxBindings` | `512` | 同时绑定 16–4096 个模型 |
| `targetFps` | `0` | 默认按固定设置运行，设为 20–240 启用自适应目标，实际帧率受硬件与场景影响 |
| `batch`、`rigidLod`、`sharePoses` | `true` | 合并绘制、远景刚性模型分级、复用远景循环姿态 |
| `privateVao`、`anchorPoses`、`poseCulling` | `true` | 专用顶点数组、静止远景姿态缓存、姿态视锥检查。出现驱动或边缘显示异常时逐项排查 |

用 `/ce stats on` 看实时状态，`/ce quality medium` 临时调整画质，`/ce batch off` 暂停合批，`/ce batch on` 恢复。仅查看画面建议先保持默认值。
