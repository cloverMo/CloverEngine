# 安装与示例验证

适用于 CloverEngine 1.0、Minecraft Java 版 1.12.2、Java 8。先在测试实例安装。已有配置和资源请先备份，按需合并示例。

## 放置文件

| 内容 | 解压后的来源 | 复制到 |
| --- | --- | --- |
| 客户端 Mod | 安装包 `client/mods/CloverEngine-Forge-1.12.2.jar` | 每位玩家的 Forge 实例 `mods/` |
| 服务端插件 | 安装包 `server/plugins/CloverEngine-Paper-1.12.2.jar` | Paper 服务器 `plugins/` |
| 示例资源 | [client/CloverEngine/](client/CloverEngine/) | 游戏实例的 `CloverEngine/`，与 `mods/` 同级 |
| 示例映射 | [server/plugins/CloverEngine/](server/plugins/CloverEngine/) | 服务端 `plugins/CloverEngine/` |
| 可选怪物与物品模板 | [server/plugins/MythicMobs/](server/plugins/MythicMobs/) | 已安装 MythicMobs 的服务端 `plugins/MythicMobs/` |
| 可选画质设置 | [client/config/cloverengine.properties](client/config/cloverengine.properties) | 游戏实例 `config/cloverengine.properties` |

上表的示例路径相对于此文件所在的 `examples/`。直接下载 JAR 时，前两项只需按文件名分别放置。新旧 JAR 每端只保留一份。安装包不含游戏本体、Forge、Paper、MythicMobs 或 OptiFine。建模工具供资源作者单独使用。

## 第一次进服

1. 先启动服务端，再用装好 Mod 的客户端进入。测试版本为 Forge 14.23.5.2864、Paper 1620、MythicMobs 4.11.0。OptiFine HD U G5 可选。
2. 用 OP 账号执行 `/ce server stats`。使用完整示例时应看到 `Mob=1 Item=1 ItemIcon=2`。未安装 MythicMobs 时会提示独立物品模式。
3. 输入 `/ce spawn 星潮鳐`，等模型就绪再输入 `/ce animation attack`。能看到翼膜弯曲、拖尾与吐息。用 `/ce clear` 清理本地预览。
4. 主手拿一件普通物品，逐条尝试下面的指令。绑定作用于主手整叠，建议用单件测试。前一条外观会被后一条替换。

```text
/ce server binditem TideCrystal
/ce server binditem TideGem
/ce server binditem TideSword
```

预期依次为三维方晶、灵石图标、带手持姿态的雷剑。首次使用会异步加载，短暂显示原物品属于正常现象。手动绑定无需 MythicMobs。

**查看真实怪物**　安装了 MythicMobs 4.11.0 的服主可以在空旷处执行 `/mm mobs spawn CloverRay 1`。示例使用静止尸壳作为载体，出生约 2.5 秒后开始动作，自动播放两段特效，无伤害逻辑。模型较大，退后十几格更容易看清。

## 更新与排错

- `/ce` 与 `/cloverengine` 等效。服务端操作需要 `clover.admin`，默认 OP 有权使用。
- 修改映射后用 `/ce server reload`，再用 `/ce server stats` 查看数量。修改本地资源后用 `/ce reload`，只改物品用 `/ce reload items`。新增 MythicMobs 技能建议在启动前放好并重启测试服。
- 看不到星潮鳐时，确认 `CloverEngine/models/星潮鳐/model.json` 能直接找到。导出工具生成的 `CloverModel/` 只取里面的资源目录。本版只从客户端本地加载资源，请给每位玩家安装同一份文件。
- 物品仍是原外观时，检查客户端日志的「收到物品映射」和「物品已就绪」，确认内部名大小写、资源路径和专属 NBT。旧物品需要手动补绑。
- 从旧版升级时，新目录名为 `CloverEngine`。将原 `config.yml` 中 `bindings` 和 `item-bindings` 下面的条目分别移到 `Mob.yml` 与 `Item.yml` 顶层，移除原父键，再重启双端。
