# 四叶草引擎 · CloverEngine 1.0

四叶草引擎是为 **Minecraft Java 版 1.12.2** 开发的模型与特效引擎。用 Blockbench 制作带骨骼动画的怪物，用 MythicMobs 触发技能，再用 YAML 给副本掉落的武器和材料绑定专属外观。

[**快速下载**](#选择下载内容) [**功能一览**](#支持的功能) [**龙核性能对比**](comparison.md)

## 使用场景

<div class="ce-scenes" markdown="1">

- [![青冥妖狼在草地上追击玩家](../media/scene-wolves.jpg)](comparison.md#青冥妖狼-玩家周围-200-格) **野外刷怪与副本怪群**

    远处的同款怪物可以共用循环动作姿态，减少重复计算。近处的狼仍可各自追击和扑击。

    [看 200 格狼场实测 →](comparison.md#青冥妖狼-玩家周围-200-格)

- [![星潮鳐展开曲面翼膜并喷出冰霜](../media/scene-ray.jpg)](surfaces.md) **Boss 战与技能预警**

    让翼膜随蓄力弯曲，翼尖挥出拖尾，再从额前喷出冰霜。玩家可以从起手动作辨认施法时机。

    [看星潮鳐施法 →](surfaces.md)

- [![三维武器在展示墙和玩家主手中的外观](../media/scene-weapons.jpg)](models.md#绑定三维物品) **装备掉落与武器展示**

    稀有武器用三维模型，宝石和材料用 PNG。背包、手持、掉落和展示框都能显示对应外观。

    [配置物品外观 →](models.md#绑定三维物品)

</div>

## 四叶草的优势

- **怪物成群时减少重复绘制。** 客户端跳过镜头外的模型，把符合条件的同款远景怪物合在一起绘制。相同物品在手持、背包和展示框中可以复用几何数据。
- **翼膜连续弯曲，吐息有立体轮廓。** 曲面蒙皮让翼根贴身、翼尖上卷，减少硬板拼接处的折角。动态网格生成有粗细变化的吐息，关闭粒子后仍能看见主体。
- **一次攻击就能触发多段特效。** 在 Blockbench 调好挂点和特效时间轴，MythicMobs 只需触发一次攻击动作。想让吐息晚一点出现，拖动对应轨道并重新导出即可。命中和伤害由服务端判定。

### 和龙核相比，帧率差多少

作者在同一台电脑上对比了龙核 2.6.2.9 和四叶草 1.0 的客户端平均 FPS，使用 i5-12400、UHD 730 和 1280×720 分辨率。

- [玩家周围 200 格内生成 200 只青冥妖狼](comparison.md#青冥妖狼-玩家周围-200-格)　37.20 → 370.81 FPS，**9.97 倍**。四叶草每帧实际绘制 68–71 只，每轮有 3 只追击玩家。
- [14 件三维武器展示墙与满快捷栏](comparison.md#物品-14-件三维武器)　97.3 → 334.1 FPS，**3.43 倍**。其中 3 件换成 PNG 后为 [2.06 倍](comparison.md#物品-11-件三维武器与-3-件-png)。单独手持一件 PNG 灵石时，四叶草低 2.5%。

狼场用发布版测试刚性骨骼模型。物品沿用最近一次 1.0 测试的数据，当时的构建尚未移除资源同步。以上结果不能用来推算曲面、动态网格的帧率或服务器 TPS。[查看逐轮数据与实机录像](comparison.md)

**性能数据仅来自作者本人测试。** 若复测结果与本文数据严重不符，请[联系作者](mailto:lpc2990828162@163.com?subject=CloverEngine%20FPS)。

## 支持的功能

| 功能 | 可以做什么 |
| --- | --- |
| [生物模型与动画](models.md#绑定生物) | 按 MythicMobs 内部名绑定模型。可配置待机、行走、奔跑、飞行、攻击、受伤和死亡动作，也可按条件切换动作、单独驱动局部骨骼。 |
| [曲面建模](surfaces.md#让翼膜连续弯曲) | 在 Blockbench 创建曲面，调整细分、UV 和骨骼权重。通过权重热图和动作预览检查翼膜、尾鳍或披风的变形。 |
| [技能特效](surfaces.md#用动态网格制作冰霜吐息) | 支持冰霜与火焰吐息、光束、雷电、剑气、爪击、旋风、冲击波、水流和护盾。可用时间轴组合地面贴图、光晕、序列帧、拖尾与粒子。 |
| [MythicMobs 联动](mythicmobs.md) | 播放或停止动作和特效，调整动作速度，切换或缩放模型，隐藏或恢复指定部件。 |
| [三维物品与 PNG](models.md#绑定三维物品) | 使用 Minecraft Java 版静态物品模型，或从透明 PNG 轮廓生成侧面。可为武器调整手持姿态、缩放与偏移。 |
| [Paper 插件 API](integration.md) | 用 `CloverEngineAPI.bindItem` 给已有物品绑定外观，保留物品类型与其他 NBT。也可用管理员命令手动补绑。 |
| [配置与调试](configuration.md) | 用 YAML 拆分映射，在游戏里预览模型、重载单个动作或特效，调整网格画质、粒子上限和目标帧率。 |

**接入条件**　服务端安装 Paper 插件，玩家安装 Forge Mod 和本地资源。1.0 不会自动下发资源。生物绑定、技能和自动物品绑定需要 MythicMobs，手动物品绑定和 Java 物品 API 可独立使用。

**支持范围**　当前支持生物骨骼动画和静态物品外观，暂不支持替换玩家模型或给物品添加骨骼动画。[查看测试与兼容版本](compatibility.md)

## 选择下载内容

> **注意事项**　四叶草引擎目前仅由作者本人测试，尚未投入大规模使用。**测试前请先备份原项目**，包括世界存档、插件配置和客户端资源。

[**下载双端与示例**](../downloads/1.0/CloverEngine-1.0-MC1.12.2.zip?raw=true) [**下载建模插件**](../downloads/1.0/CloverModel-Studio-0.7.0.zip?raw=true)

双端包附带星潮鳐、三维方晶、灵石和雷剑示例。青冥妖狼与展示墙中的武器仅用于实测，未随包提供。

**使用许可**　免费下载和使用，允许用于个人服务器和商业服务器。未经授权，禁止二次分发、转售或修改后发布。[查看完整许可](../LICENSE.md)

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

![星潮鳐依次展翼、蓄力和释放冰霜吐息](../media/star-ray.png)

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

## 侵权反馈

如您认为本项目中的任何内容侵犯了您的合法权益，请发邮件至 [lpc2990828162@163.com](mailto:lpc2990828162@163.com?subject=%E5%9B%9B%E5%8F%B6%E8%8D%89%E5%BC%95%E6%93%8E%E4%BE%B5%E6%9D%83%E5%8F%8D%E9%A6%88) 联系作者申请删除。请注明相关页面链接或文件名，并简要说明情况。如经核实确有侵权，作者将尽快删除相关内容。
