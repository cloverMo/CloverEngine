# <img src="docs/assets/clover.svg" alt="" width="42" height="42"> 四叶草引擎 · CloverEngine 1.0

四叶草引擎是为 **Minecraft Java 版 1.12.2** 开发的模型与特效引擎。用 Blockbench 制作带骨骼动画的怪物，用 MythicMobs 触发技能，再用 YAML 给副本掉落的武器和材料绑定专属外观。

[快速下载](#下载安装) · [安装教程](docs/index.md) · [功能一览](#支持的功能) · [龙核性能对比与录像](#龙核性能对比)

## 使用场景

| 野外刷怪与副本怪群 | Boss 战与技能预警 | 装备掉落与武器展示 |
| --- | --- | --- |
| [![青冥妖狼在草地上追击玩家](media/scene-wolves.jpg)](docs/comparison.md) | [![星潮鳐展开曲面翼膜并喷出冰霜](media/scene-ray.jpg)](docs/surfaces.md) | [![三维武器在展示墙和玩家主手中的外观](media/scene-weapons.jpg)](docs/models.md) |
| 远处的同款怪物可以共用循环动作姿态，减少重复计算。近处的狼仍可各自追击和扑击。 | 让翼膜随蓄力弯曲，翼尖挥出拖尾，再从额前喷出冰霜。玩家可以从起手动作辨认施法时机。 | 稀有武器用三维模型，宝石和材料用 PNG。背包、手持、掉落和展示框都能显示对应外观。 |
| [看 200 格狼场实测](docs/comparison.md) | [看星潮鳐施法](docs/surfaces.md) | [配置物品外观](docs/models.md) |

## 四叶草的优势

- **怪物成群时减少重复绘制。** 客户端跳过镜头外的模型，把符合条件的同款远景怪物合在一起绘制。相同物品在手持、背包和展示框中可以复用几何数据。
- **翼膜连续弯曲，吐息有立体轮廓。** 曲面蒙皮让翼根贴身、翼尖上卷，减少硬板拼接处的折角。动态网格生成有粗细变化的吐息，关闭粒子后仍能看见主体。
- **一次攻击就能触发多段特效。** 在 Blockbench 调好挂点和特效时间轴，MythicMobs 只需触发一次攻击动作。想让吐息晚一点出现，拖动对应轨道并重新导出即可。命中和伤害由服务端判定。

## 龙核性能对比

**性能数据仅来自作者本人测试。** 若复测结果与本文数据严重不符，请[联系作者](mailto:lpc2990828162@163.com?subject=CloverEngine%20FPS)。

下表为同机测试的 **F3 平均 FPS**。每行只比较相同场景。青冥妖狼使用本页下载的 1.0，物品沿用最近一次 1.0 本地资源测试，测试构建与本页 JAR 有差异，详见[逐轮数据与测试条件](docs/comparison.md)。

| 测试场景 | 龙核 2.6.2.9 | 四叶草 1.0 | 四叶草 / 龙核 | 对照视频 |
| --- | ---: | ---: | ---: | --- |
| 玩家周围 200 格，200 只青冥妖狼自由活动 | 37.20 | 370.81 | **9.97 倍** | [地面实战](media/wolf-200m-1.0.mp4?raw=true) |
| 14 件三维武器，14 个展示框 + 9 格快捷栏 | 97.3 | 334.1 | **3.43 倍** | [三维武器](media/items-3d.mp4?raw=true) |
| 11 件三维武器 + 3 件 PNG，展示框和快捷栏同上 | 151.4 | 311.3 | **2.06 倍** | [混合物品](media/items-mixed.mp4?raw=true) |
| 单独手持一件三维武器 | 639.8 | 1219.2 | 1.91 倍 | [手持片段](media/items-3d.mp4?raw=true) |
| 单独手持一件 PNG 灵石 | 1167.1 | 1137.4 | 低 2.5% | [手持片段](media/items-mixed.mp4?raw=true) |

狼场的 200 只是初始半径内的数量。四叶草在计时窗口内绑定了全部 200 只，每帧实际绘制 68–71 只，每轮有 3 只追击玩家。物品场双方都装了 OptiFine G5。硬件为 i5-12400、UHD 730，分辨率 1280×720。计时与录像分场，结果只代表这些客户端负载，无法推算服务器 TPS 或其他设备的帧率。

狼场使用刚性骨骼模型，结果不代表曲面和动态网格的性能。

## 支持的功能

| 功能 | 可以做什么 |
| --- | --- |
| [生物模型与动画](docs/models.md#绑定生物) | 按 MythicMobs 内部名绑定模型。可配置待机、行走、奔跑、飞行、攻击、受伤和死亡动作，也可按条件切换动作、单独驱动局部骨骼。 |
| [曲面建模](docs/surfaces.md#让翼膜连续弯曲) | 在 Blockbench 创建曲面，调整细分、UV 和骨骼权重。通过权重热图和动作预览检查翼膜、尾鳍或披风的变形。 |
| [技能特效](docs/surfaces.md#用动态网格制作冰霜吐息) | 支持冰霜与火焰吐息、光束、雷电、剑气、爪击、旋风、冲击波、水流和护盾。可用时间轴组合地面贴图、光晕、序列帧、拖尾与粒子。 |
| [MythicMobs 联动](docs/mythicmobs.md) | 播放或停止动作和特效，调整动作速度，切换或缩放模型，隐藏或恢复指定部件。 |
| [三维物品与 PNG](docs/models.md#绑定三维物品) | 使用 Minecraft Java 版静态物品模型，或从透明 PNG 轮廓生成侧面。可为武器调整手持姿态、缩放与偏移。 |
| [Paper 插件 API](docs/integration.md) | 用 `CloverEngineAPI.bindItem` 给已有物品绑定外观，保留物品类型与其他 NBT。也可用管理员命令手动补绑。 |
| [配置与调试](docs/configuration.md) | 用 YAML 拆分映射，在游戏里预览模型、重载单个动作或特效，调整网格画质、粒子上限和目标帧率。 |

**接入条件**　服务端安装 Paper 插件，玩家安装 Forge Mod 和本地资源。1.0 不会自动下发资源。生物绑定、技能和自动物品绑定需要 MythicMobs，手动物品绑定和 Java 物品 API 可独立使用。

**支持范围**　当前支持生物骨骼动画和静态物品外观，暂不支持替换玩家模型或给物品添加骨骼动画。[查看测试与兼容版本](docs/compatibility.md)

## 下载安装

> **注意事项**　四叶草引擎目前仅由作者本人测试，尚未投入大规模使用。**测试前请先备份原项目**，包括世界存档、插件配置和客户端资源。

[**下载双端与示例**](downloads/1.0/CloverEngine-1.0-MC1.12.2.zip?raw=true) · [Forge Mod](downloads/1.0/CloverEngine-Forge-1.12.2.jar?raw=true) · [Paper 插件](downloads/1.0/CloverEngine-Paper-1.12.2.jar?raw=true) · [**下载建模插件与工程**](downloads/1.0/CloverModel-Studio-0.7.0.zip?raw=true) · [SHA-256](downloads/1.0/SHA256SUMS.txt)

双端包附带星潮鳐、三维方晶、灵石和雷剑示例。青冥妖狼与展示墙中的武器仅用于实测，未随包提供。

**使用许可**　免费下载和使用，允许用于个人服务器和商业服务器。未经授权，禁止二次分发、转售或修改后发布。[查看完整许可](LICENSE.md)

![星潮鳐在游戏中展翼、蓄力和吐息的三个阶段](media/star-ray.png)

[查看曲面和特效教程](docs/surfaces.md) · [两次施法的实机演示（Studio 0.7.0，旧版运行环境）](media/star-ray-studio-0.7.0.mp4?raw=true) · [星潮鳐工程](studio/星潮鳐.bbmodel?raw=true)

## 第一次使用

验证环境为 Windows、Java 8u201、Forge 14.23.5.2864、Paper 1.12.2 build 1620 和 MythicMobs 4.11.0。建模插件 CloverModel Studio 0.7.0 使用桌面版 Blockbench 5.2.4 验证。

1. 分别安装 Forge Mod 与 Paper 插件。**本版只从客户端本地读取模型、贴图和特效。** 将 [examples/client/CloverEngine/](examples/client/CloverEngine/) 放进每位玩家的游戏实例，与 `mods/` 同级。
2. 服务端合并 [CloverEngine 配置](examples/server/plugins/CloverEngine/)。需要怪物和物品自动绑定时，再安装 MythicMobs 并合并[示例模板](examples/server/plugins/MythicMobs/)。已有服务器请先备份。
3. 进服输入 `/ce spawn 星潮鳐`，等模型就绪后输入 `/ce animation attack`。观察翼膜、拖尾和冰霜吐息，用 `/ce clear` 结束预览。
4. 管理员手持一件物品输入 `/ce server binditem TideCrystal` 即可试用三维外观。换成 `TideGem` 或 `TideSword` 可以查看两种 PNG 手持效果。

本仓库提供运行包、制作工具和接入示例。安装包不含第三方游戏插件。维护者可参考 [MkDocs 本地预览与 Pages 发布说明](CONTRIBUTING.md)。

## 赞助 / Sponsor

<a href="https://www.apophiscode.com"><img src="https://www.apophiscode.com/brand/apophiscode-logo.png" alt="ApophisCode" height="48"></a>

本项目的 AI 能力由 [ApophisCode](https://www.apophiscode.com) 种子计划赞助。ApophisCode 提供稳定的主流大模型 API 接入。

This project is sponsored by the [ApophisCode](https://www.apophiscode.com) Seed Program.

## 反馈与合作

如果你有改进建议、发现了 Bug，或希望一起开发四叶草引擎，欢迎发邮件至 [lpc2990828162@163.com](mailto:lpc2990828162@163.com)。

反馈 Bug 时，请尽量附上游戏、Mod 和插件版本、复现步骤，以及相关截图或日志片段。

## 侵权反馈

如您认为本项目中的任何内容侵犯了您的合法权益，请发邮件至 [lpc2990828162@163.com](mailto:lpc2990828162@163.com?subject=%E5%9B%9B%E5%8F%B6%E8%8D%89%E5%BC%95%E6%93%8E%E4%BE%B5%E6%9D%83%E5%8F%8D%E9%A6%88) 联系作者申请删除。请注明相关页面链接或文件名，并简要说明情况。如经核实确有侵权，作者将尽快删除相关内容。
