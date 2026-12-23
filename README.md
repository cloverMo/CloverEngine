# <img src="docs/assets/clover.svg" alt="" width="42" height="42"> 四叶草引擎 · CloverEngine 1.0

为 Minecraft Java 版 1.12.2 制作带骨骼动画的生物、动态网格技能特效和自定义物品。服主用 YAML 绑定外观，模型作者可以在 Blockbench 编辑曲面权重和特效时间轴。

> **注意事项**　四叶草引擎目前仅由作者本人测试，尚未投入大规模使用。**测试前请先备份原项目**，包括世界存档、插件配置和客户端资源。

[**下载双端与示例**](downloads/1.0/CloverEngine-1.0-MC1.12.2.zip?raw=true) · [Forge Mod](downloads/1.0/CloverEngine-Forge-1.12.2.jar?raw=true) · [Paper 插件](downloads/1.0/CloverEngine-Paper-1.12.2.jar?raw=true) · [**下载建模插件与工程**](downloads/1.0/CloverModel-Studio-0.7.0.zip?raw=true) · [SHA-256](downloads/1.0/SHA256SUMS.txt)

**使用许可**　免费下载和使用，允许用于个人服务器和商业服务器。未经授权，禁止二次分发、转售或修改后发布。[查看完整许可](LICENSE.md)

![星潮鳐在游戏中展翼、蓄力和吐息的三个阶段](media/star-ray.png)

看星潮鳐蓄力时的翼尖。翼根贴着身体，翼尖向上卷，整片翼膜沿弧线弯曲，减少硬板拼接的折角。释放时，动态网格从额前挂点生成有粗细变化的冰霜吐息，粒子负责飞散的碎冰。即使关闭粒子，仍能看清吐息的主体。

[查看曲面和特效教程](docs/surfaces.md) · [两次施法的实机演示（Studio 0.7.0，旧版运行环境）](media/star-ray-studio-0.7.0.mp4?raw=true) · [星潮鳐工程](studio/星潮鳐.bbmodel?raw=true)

## 使用手册

| 栏目 | 内容 |
| --- | --- |
| [快速开始与下载安装](docs/index.md) | 安装双端与示例，在游戏中预览星潮鳐和三种物品 |
| [服务端配置](docs/configuration.md) | 配置文件、权限、重载与客户端画质 |
| [生物模型与物品模型](docs/models.md) | `Mob.yml`、`Item.yml`、`ItemIcon.yml` 的字段与示例 |
| [曲面建模教程](docs/surfaces.md) | 曲面翼膜、动态网格吐息、双挂点拖尾和特效时间轴 |
| [MythicMobs 技能](docs/mythicmobs.md) | 通过怪物技能触发动作和特效 |
| [开发者 API](docs/integration.md) | 在 Paper 插件中调用 `CloverEngineAPI.bindItem` |
| [龙核性能对比](docs/comparison.md) | 玩家周围 200 格狼场、最新物品测试、逐轮数据和对照录像 |
| [兼容版本与更新日志](docs/compatibility.md) | 测试环境、版本限制与升级步骤 |

## 第一次使用

验证环境为 Windows、Java 8u201、Forge 14.23.5.2864、Paper 1.12.2 build 1620 和 MythicMobs 4.11.0。建模插件 CloverModel Studio 0.7.0 使用桌面版 Blockbench 5.2.4 验证。

1. 分别安装 Forge Mod 与 Paper 插件。**本版只从客户端本地读取模型、贴图和特效。** 将 [examples/client/CloverEngine/](examples/client/CloverEngine/) 放进每位玩家的游戏实例，与 `mods/` 同级。
2. 服务端合并 [CloverEngine 配置](examples/server/plugins/CloverEngine/)。需要怪物和物品自动绑定时，再安装 MythicMobs 并合并[示例模板](examples/server/plugins/MythicMobs/)。已有服务器请先备份。
3. 进服输入 `/ce spawn 星潮鳐`，等模型就绪后输入 `/ce animation attack`。观察翼膜、拖尾和冰霜吐息，用 `/ce clear` 结束预览。
4. 管理员手持一件物品输入 `/ce server binditem TideCrystal` 即可试用三维外观。换成 `TideGem` 或 `TideSword` 可以查看两种 PNG 手持效果。

## 和龙核相比，帧率提高了多少

下表为同机测试的 **F3 平均 FPS**。每行只比较相同场景。青冥妖狼使用本页下载的 1.0，物品沿用最近一次 1.0 本地资源测试，测试构建与本页 JAR 有差异，详见[逐轮数据与测试条件](docs/comparison.md)。

| 测试场景 | 龙核 2.6.2.9 | 四叶草 1.0 | 四叶草 / 龙核 | 对照视频 |
| --- | ---: | ---: | ---: | --- |
| 玩家周围 200 格，200 只青冥妖狼自由活动 | 37.20 | 370.81 | **9.97 倍** | [地面实战](media/wolf-200m-1.0.mp4?raw=true) |
| 14 件三维武器，14 个展示框 + 9 格快捷栏 | 97.3 | 334.1 | **3.43 倍** | [三维武器](media/items-3d.mp4?raw=true) |
| 11 件三维武器 + 3 件 PNG，展示框和快捷栏同上 | 151.4 | 311.3 | **2.06 倍** | [混合物品](media/items-mixed.mp4?raw=true) |
| 单独手持一件三维武器 | 639.8 | 1219.2 | 1.91 倍 | [手持片段](media/items-3d.mp4?raw=true) |
| 单独手持一件 PNG 灵石 | 1167.1 | 1137.4 | 低 2.5% | [手持片段](media/items-mixed.mp4?raw=true) |

狼场的 200 只是初始半径内的数量。四叶草在计时窗口内绑定了全部 200 只，每帧实际绘制 68–71 只，每轮有 3 只追击玩家。物品场双方都装了 OptiFine G5。硬件为 i5-12400、UHD 730，分辨率 1280×720。计时与录像分场，结果只代表这些客户端负载，无法推算服务器 TPS 或其他设备的帧率。

密集场景下，四叶草跳过镜头外的模型，复用远景循环姿态并在条件允许时合并绘制。物品几何数据可以在背包、手持和展示框之间复用。狼场使用刚性骨骼模型，结果不代表曲面和动态网格的性能。

本仓库提供运行包、制作工具和接入示例。青冥妖狼与对照中的武器仅用于展示，安装包不含这些测试素材或第三方游戏插件。维护者可参考 [MkDocs 本地预览与 Pages 发布说明](CONTRIBUTING.md)。

## 赞助 / Sponsor

<a href="https://www.apophiscode.com"><img src="https://www.apophiscode.com/brand/apophiscode-logo.png" alt="ApophisCode" height="48"></a>

本项目的 AI 能力由 [ApophisCode](https://www.apophiscode.com) 种子计划赞助。ApophisCode 提供稳定的主流大模型 API 接入。

This project is sponsored by the [ApophisCode](https://www.apophiscode.com) Seed Program.

## 反馈与合作

如果你有改进建议、发现了 Bug，或希望一起开发四叶草引擎，欢迎发邮件至 [lpc2990828162@163.com](mailto:lpc2990828162@163.com)。

反馈 Bug 时，请尽量附上游戏、Mod 和插件版本、复现步骤，以及相关截图或日志片段。
