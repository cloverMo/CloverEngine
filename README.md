# 四叶草引擎 · CloverEngine 1.0

让 Minecraft Java 版 1.12.2 的怪物拥有骨骼动画、曲面翼膜和技能特效，也能给物品绑定三维模型或 PNG 图标。服主用 YAML 配置，模型作者可以直接在 Blockbench 里调整权重和特效时间轴。

[**下载双端与示例**](downloads/1.0/CloverEngine-1.0-MC1.12.2.zip?raw=true)　·　[**下载 Blockbench 插件**](downloads/1.0/CloverModel-Studio-0.7.0.zip?raw=true)　·　[安装说明](examples/README.md)　·　[配置手册](docs/configuration.md)　·　[技能与 API](docs/integration.md)　·　[龙核对照录像](docs/comparison.md)

![星潮鳐在游戏中展翼、蓄力和吐息的三个阶段](media/star-ray.png)

## 选择下载内容

| 文件 | 适合谁 | 使用方法 |
| --- | --- | --- |
| [双端安装包与示例 · ZIP](downloads/1.0/CloverEngine-1.0-MC1.12.2.zip?raw=true) | 第一次搭服 | 包含以下两个 JAR、星潮鳐、三维方晶、两张物品图标和配套配置 |
| [Forge 客户端 Mod · JAR](downloads/1.0/CloverEngine-Forge-1.12.2.jar?raw=true) | 玩家、整合包作者 | 放到游戏实例的 `mods/` |
| [Paper 服务端插件 · JAR](downloads/1.0/CloverEngine-Paper-1.12.2.jar?raw=true) | 服主、插件开发者 | 放到服务器的 `plugins/` |
| [CloverModel Studio 0.7.0 · ZIP](downloads/1.0/CloverModel-Studio-0.7.0.zip?raw=true) | 模型和特效作者 | 解压后加载 `clovermodel.js`，附 Java 校验工具和可编辑的星潮鳐工程 |

[查看所有文件](downloads/1.0/) · [SHA-256 校验值](downloads/1.0/SHA256SUMS.txt)　若 GitHub 打开文件页，请点 **Download raw file** 保存。

## 第一次使用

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

### 为什么在密集场景里更快

- **怪物**　跳过镜头外的模型。同款远景怪物可以复用循环动作姿态，在条件一致时合并绘制，减少重复计算和向显卡提交的次数。
- **物品**　首次使用时把模型或 PNG 轮廓处理成可重复绘制的几何数据。背包、手持和展示框再次用到同一资源时可以直接复用。单件简单图标的收益有限。

### 曲面适合做什么

看上图星潮鳐蓄力时的翼尖。翼根贴着身体，翼尖往上卷，中间的纹理沿弧线连续弯曲。相比用多块硬板拼接，这种做法更容易减轻折角和接缝，也适合披风、尾鳍和薄翼。作者可以调节控制点与细分密度，在轮廓平滑度和顶点开销之间取舍。狼场测的是刚性骨骼模型，曲面的优势主要体现在造型与变形效果上。

[查看制作教程](studio/README.md) · [下载可编辑工程](studio/星潮鳐.bbmodel?raw=true) · [查看翼膜网格](examples/client/CloverEngine/models/星潮鳐/meshes/skin.mesh.json)

![Blockbench 里的星潮鳐与五轨特效时间轴](media/studio.png)

## 测试版本与兼容范围

| 组件 | 已验证版本 | 适用范围 |
| --- | --- | --- |
| 运行环境 | Windows、Java 8u201 | 双端以 Java 8 构建 |
| 客户端 | Minecraft Java 1.12.2、Forge 14.23.5.2864 | Mod 声明只接受 1.12.2。其他 Forge 构建未逐一验证 |
| 服务端 | Paper 1.12.2 build 1620 | 使用 `v1_12_R1` 接口。其他服务端核心和游戏版本未验证 |
| MythicMobs | 4.11.0 | 生物绑定、技能和自动物品绑定需要它。手动补绑及 Java 物品 API 可独立使用 |
| OptiFine | 1.12.2 HD U G5 | 可选，验证时未开光影包。狼场未安装，物品场已安装 |
| Blockbench | 桌面版 5.2.4 | 制作插件声明最低 5.2.0，导出 v1 资源。网页版未适配 |
| DragonCore | 2.6.2.9 | 仅作为对照。四叶草独立运行，未验证两者同时接管同一物品或实体 |

旧版 Paper 上的 MythicMobs 可能报告 `EntityTransformEvent` 监听器及 `KingsCrown` 示例材质警告。上述环境中已验证本页示例绑定、物品外观和动作，其他功能请先在测试服确认。

## 开发与配置

- [安装、升级和排错](examples/README.md)　核对目录、权限、命令和示例结果。
- [配置手册](docs/configuration.md)　维护 `Mob.yml`、`Item.yml`、`ItemIcon.yml`，调整客户端画质。
- [技能与 Java API](docs/integration.md)　从 MythicMobs 触发攻击和组合特效，在插件中调用 `CloverEngineAPI.bindItem`。
- [Blockbench 制作教程](studio/README.md)　制作骨骼、曲面、蒙皮、挂点和特效轨道。

本仓库提供运行包、制作工具和接入示例。青冥妖狼与对照中的武器仅用于展示，安装包不含这些测试素材或第三方游戏插件。
