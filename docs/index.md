# 快速开始与下载安装

**CloverEngine 1.0** 为 Minecraft Java 版 1.12.2 提供生物骨骼动画、曲面蒙皮、技能特效和物品外观。第一次搭服，下载双端包就能在游戏里看到星潮鳐展翼和吐息。

> **注意事项**　四叶草引擎目前仅由作者本人测试，尚未投入大规模使用。**测试前请先备份原项目**，包括世界存档、插件配置和客户端资源。

[**下载双端与示例**](../downloads/1.0/CloverEngine-1.0-MC1.12.2.zip?raw=true) [**下载建模插件**](../downloads/1.0/CloverModel-Studio-0.7.0.zip?raw=true)

**使用许可**　免费下载和使用，允许用于个人服务器和商业服务器。未经授权，禁止二次分发、转售或修改后发布。[查看完整许可](../LICENSE.md)

![星潮鳐展翼、蓄力和释放冰霜吐息的游戏画面](../media/star-ray.png)

## 选择下载内容

| 文件 | 适合谁 | 使用方法 |
| --- | --- | --- |
| [双端安装包与示例 · ZIP](../downloads/1.0/CloverEngine-1.0-MC1.12.2.zip?raw=true) | 第一次搭服 | 包含以下两个 JAR、星潮鳐、三维方晶、两张物品图标和配套配置 |
| [Forge 客户端 Mod · JAR](../downloads/1.0/CloverEngine-Forge-1.12.2.jar?raw=true) | 玩家、整合包作者 | 放到游戏实例的 `mods/` |
| [Paper 服务端插件 · JAR](../downloads/1.0/CloverEngine-Paper-1.12.2.jar?raw=true) | 服主、插件开发者 | 放到服务器的 `plugins/` |
| [CloverModel Studio 0.7.0 · ZIP](../downloads/1.0/CloverModel-Studio-0.7.0.zip?raw=true) | 模型和特效作者 | 解压后加载 `clovermodel.js`，附 Java 校验工具和可编辑的星潮鳐工程 |

[检查文件的 SHA-256](../downloads/1.0/SHA256SUMS.txt) · [测试与兼容版本](compatibility.md) · [曲面和动态网格教程](surfaces.md)

## 安装双端包

准备 Java 8、Forge 1.12.2 和 Paper 1.12.2。先备份已有配置，按需合并文件。每端只保留一份对应的 JAR。**1.0 只读取客户端本地资源，每一位玩家都需要安装示例资源或服主提供的资源。**

| 双端 ZIP 内的路径 | 放到哪里 |
| --- | --- |
| `client/mods/` 下的 JAR | 玩家游戏实例的 `mods/` |
| `examples/client/CloverEngine/` | 玩家游戏实例根目录，与 `mods/` 同级 |
| `server/plugins/` 下的 JAR | Paper 服务端的 `plugins/` |
| `examples/server/plugins/CloverEngine/` | 服务端的 `plugins/CloverEngine/` |
| `examples/server/plugins/MythicMobs/` | 如需自动绑定或技能，安装 MythicMobs 后合并到 `plugins/MythicMobs/` |
| `examples/client/config/cloverengine.properties` | 可选，复制到游戏实例的 `config/` |

安装包未附游戏本体、Forge、Paper、MythicMobs 或 OptiFine。仅使用手动物品绑定或 [Java 物品 API](integration.md) 可省去 MythicMobs。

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

升级旧项目请先阅读[迁移步骤](compatibility.md)。要添加自己的内容，继续看[服务端配置](configuration.md)、[生物与物品映射](models.md)和 [MythicMobs 技能](mythicmobs.md)。

## 赞助 / Sponsor

<a href="https://www.apophiscode.com"><img src="https://www.apophiscode.com/brand/apophiscode-logo.png" alt="ApophisCode" height="48"></a>

本项目的 AI 能力由 [ApophisCode](https://www.apophiscode.com) 种子计划赞助。ApophisCode 提供稳定的主流大模型 API 接入。

This project is sponsored by the [ApophisCode](https://www.apophiscode.com) Seed Program.

## 反馈与合作

如果你有改进建议、发现了 Bug，或希望一起开发四叶草引擎，欢迎发邮件至 [lpc2990828162@163.com](mailto:lpc2990828162@163.com)。

反馈 Bug 时，请尽量附上游戏、Mod 和插件版本、复现步骤，以及相关截图或日志片段。
