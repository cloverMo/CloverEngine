# 服务端配置

解压[双端安装包](index.md)，把 `examples/server/plugins/CloverEngine/` 下的文件合并到服务器 `plugins/CloverEngine/`。下表列出了对应的客户端资源。具体字段与完整 YAML 见[生物模型与物品模型](models.md)。

## 文件放在哪里

| 想改什么 | 服务端 `plugins/CloverEngine/` 下的文件 | 客户端 `CloverEngine/` 下的资源 |
| --- | --- | --- |
| 全局调试 | [config.yml](../examples/server/plugins/CloverEngine/config.yml) | 画质设置单独放到游戏实例 `config/` |
| MythicMobs 生物 | [Mob.yml](../examples/server/plugins/CloverEngine/Mob.yml) 或 `Mob/` | [模型定义](../examples/client/CloverEngine/models/星潮鳐/model.json) 与 [特效组合](../examples/client/CloverEngine/effects/星潮鳐_combo_3.json) |
| 三维物品 | [Item.yml](../examples/server/plugins/CloverEngine/Item.yml) 或 `Item/` | [方晶 JSON](../examples/client/CloverEngine/items/tide_crystal/model.json) |
| PNG 物品 | [ItemIcon.yml](../examples/server/plugins/CloverEngine/ItemIcon.yml) 或 `ItemIcon/` | [灵石](../examples/client/CloverEngine/icon/材料/灵石.png) 与 [雷剑](../examples/client/CloverEngine/icon/武器/雷剑.png) |

首次启动时插件生成带注释的空映射，以及同名目录。可以同时使用顶层文件和任意层级的子目录，例如 `Item/武器/近战.yaml`。使用 UTF-8 编码、空格缩进，每个文件不超过 4 MiB。三类配置支持 `.yml` 和 `.yaml`。

**内部名写在顶层，区分大小写。** 同类重复、同一文件重复，以及三维物品与 PNG 物品重名都会报错。生物单独计名。不同内部名可以共用同一资源。冲突时查看日志里的两处文件与行号。启动时配置无效会停用插件，在线重载解析失败会保留上一份有效映射。

## 调试与重载

服务端的全局 [config.yml](../examples/server/plugins/CloverEngine/config.yml) 只需要这一项。

```yaml
debug: false
```

排查生物绑定时临时改为 `true`，执行 `/ce server reload` 后查看服务端日志。诊断完再关闭。服务端管理命令需要 `clover.admin`，默认 OP 有此权限。

## 更新服务器映射与本地资源

1. 每位玩家安装相同版本的客户端资源。可以随整合包提供自己创作且有权分发的资源。请让玩家从[下载页](index.md)获取 Mod 和示例包。将项目文件放入整合包分发前，须按[使用许可](../LICENSE.md)取得授权。游戏目录下应直接出现 `CloverEngine/models/`、`CloverEngine/effects/`、`CloverEngine/items/`、`CloverEngine/icon/`。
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
