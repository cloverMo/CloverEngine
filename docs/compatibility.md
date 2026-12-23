# 兼容版本与更新日志

> **注意事项**　四叶草引擎目前仅由作者本人测试，尚未投入大规模使用。**测试前请先备份原项目**，包括世界存档、插件配置和客户端资源。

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

旧版 Paper 上的 MythicMobs 可能报告 `EntityTransformEvent` 监听器及 `KingsCrown` 示例材质警告。上述环境中已验证安装包中的示例绑定、物品外观和动作，其他功能请先在测试服确认。

## 更新日志

### CloverEngine 1.0 · 2026 年 12 月 23 日

- 提供 Forge 客户端、Paper 服务端、星潮鳐与三种物品外观示例。[下载与安装](index.md)
- 使用 `CloverEngine/` 存放本地资源。**本版已移除资源同步**，发布新模型和特效时需同时更新玩家端文件。
- 生物、三维物品和 PNG 图标分别使用 `Mob.yml`、`Item.yml`、`ItemIcon.yml`，支持按目录拆分。[查看配置](configuration.md)
- 提供 [MythicMobs 技能](mythicmobs.md)和 [Paper 物品 API](integration.md)。配套建模工具为 [CloverModel Studio 0.7.0](surfaces.md)，版本号独立。
- [性能测试与基准对比](comparison.md)采用 1.0 狼场实测和最近一次 1.0 物品测试。旧版 0.8.0 的狼场录像仅作历史参考。

## 从旧项目迁移

1. 备份现有工程、模型、配置与世界。停服更换插件，玩家端也移除旧版 Mod。各端只保留一份 JAR。
2. 新目录名为 `CloverEngine`。将旧 `config.yml` 中 `bindings` 和 `item-bindings` 下的条目分别移到 `Mob.yml` 和 `Item.yml` 顶层，移除原父键。
3. 将本地资源目录复制到玩家实例的 `CloverEngine/` 下。Studio 导出时仍使用 `CloverModel/`，只复制内部的资源目录。游戏命令用 `/ce` 或 `/cloverengine`。
4. 重启双端，用 [安装自检](index.md) 核对映射、动作和手持视角。客户端仍可读取 `CloverModel.ItemId`，缺失标签的旧物品可用 `/ce server binditem TideCrystal` 等命令补绑。

### 从龙核迁移

保留能编辑的工程与完整贴图。生物用 [Blockbench 插件](surfaces.md) 导出，三维物品使用独立 Java 模型 JSON，图标直接使用 PNG。先为单个内部名验证缩放、动作、贴图、挂点与手持视角，再逐步迁移。龙核专属脚本、粒子与技能配置需要单独转换，同一对象应只交给一个渲染器接管。
