# 开发接入 · MythicMobs 与 Paper

[回到首页](../README.md) · [完整配置手册](configuration.md) · [示例目录](../examples/) · [制作工具](../studio/README.md)

## 从怪物触发模型动作

下面这条链路可以在示例包里逐层修改。服务端控制施法时机、伤害与冷却，客户端播放动作和视觉效果。

1. [CloverRay.yml](../examples/server/plugins/MythicMobs/Mobs/CloverRay.yml) 用 `~onSpawn` 触发 [CloverRipple.yml](../examples/server/plugins/MythicMobs/Skills/CloverRipple.yml)。[Mob.yml](../examples/server/plugins/CloverEngine/Mob.yml) 负责将 `CloverRay` 绑定到 `星潮鳐`。
2. 技能先等待 50 tick 让绑定和资源加载完成，再切换 `fly` 和 `attack`。下面是一段只播放一次攻击的简化写法，保存到 MythicMobs 的 `Skills/`。在怪物的 `Skills` 下加入 `- skill{s=TideStrike} @self ~onSpawn` 即可调用。若使用示例怪，请替换原先的触发项以免叠加。

```yaml
TideStrike:
  Skills:
  - delay 50
  - ceanimation{action=attack;speed=1} @self
  - delay 12
  - sound{s=entity.player.attack.sweep;v=2;p=1.5} @self
```

3. [model.json](../examples/client/CloverEngine/models/星潮鳐/model.json) 的 `states.attack` 对应 `animation.ray.attack`。`animations` 指向[关键帧文件](../examples/client/CloverEngine/models/星潮鳐/animations/003.animation.json)，`events` 在动作第 0 tick 启动[组合特效](../examples/client/CloverEngine/effects/星潮鳐_combo_3.json)。
4. 组合在 T3、T8、T9、T10 启动光晕、双翼拖尾、粒子和吐息。只想改变吐息开始时间，可以改组合中 `星潮鳐_fx_4` 的 `start`，使它与子项时长相加不超过组合周期。游戏里用 `/ce reload effect 星潮鳐_combo_3` 后重新播放攻击。改好的文件需要随客户端资源一起更新。

## 技能速查

| 调用 | 用途 |
| --- | --- |
| `ceanimation{action=attack;speed=1} @self` | 按动作别名或完整 ID 播放。速度大于 0 且不超过 16 |
| `cestopanimation @self` | 结束手动动作并返回自动状态 |
| `ceeffect{effect=星潮鳐_combo_3} @self` | 单独触发特效。动作已触发相同效果时避免重复调用 |
| `cestopeffect{effect=星潮鳐_combo_3} @self` | 停止指定根特效，省略名称可停止全部在播实例 |
| `cescale{scale=0.8} @self` | 设置本次实体的模型倍率 |
| `cemodel{model=星潮鳐} @self` | 切换模型目录 |
| `cehide{part=crest} @self`、`ceshow{part=crest} @self` | 隐藏或恢复刚性骨骼，最多同时隐藏 8 个 |

技能名前缀可用 `ce`、`cloverengine`，兼容旧的 `cm`、`clovermodel`。聊天命令使用 `/ce` 或 `/cloverengine`。用 `/ce spawn 星潮鳐` 生成的本地预览只在自己客户端可见。要验证服务端技能，需生成实际绑定的 MythicMobs 怪物。

## 让插件生成带外观的物品

Java 8 项目将 Paper 1.12.2 和本仓库的 [Paper 插件 JAR](../downloads/1.0/CloverEngine-Paper-1.12.2.jar) 作为编译依赖（Maven 的 `provided` 或 Gradle 的 `compileOnly`）。在调用方插件的 `plugin.yml` 声明依赖，运行时由服务端加载 CloverEngine。

```yaml
depend: [CloverEngine]
```

以下方法在 Bukkit 主线程调用。先部署示例的 `Item.yml` 和对应资源。手持任意非空物品后调用 `TideItems.applyCrystal(player)`，原有物品类型和其他 NBT 会保留。

```java
import dev.clover.server.CloverEngineAPI;
import org.bukkit.Material;
import org.bukkit.entity.Player;
import org.bukkit.inventory.ItemStack;

public final class TideItems {
    public static void applyCrystal(Player player) {
        ItemStack original = player.getInventory().getItemInMainHand();
        if (original == null || original.getType() == Material.AIR || original.getAmount() < 1) {
            return;
        }
        ItemStack tagged = CloverEngineAPI.bindItem(original, "TideCrystal");
        player.getInventory().setItemInMainHand(tagged);
    }
}
```

- **使用返回的副本。** `bindItem` 写入复合标签 `CloverEngine` 内的字符串 `ItemId`。它不会检查该 ID 是否已在服务端映射中注册。没有对应映射时客户端显示原外观。
- 内部名最长 120 个字符，避免空白、首尾空格和控制字符。无效物品、无效 ID 或原有 `CloverEngine` 标签类型冲突会抛出 `IllegalArgumentException`。不要将外观 ID 用作权限、属性或防伪凭据。
- 使用 MythicMobs 4.11.0 时，可直接让 [物品模板](../examples/server/plugins/MythicMobs/Items/CloverItems.yml) 的内部名与映射一致。模板若已占用 `CloverEngine` 标签，会跳过自动写入。旧物品可用 `/ce server binditem TideCrystal` 补绑。
- 客户端也会回读旧的 `CloverModel.ItemId`，不会用物品名称或 Lore 匹配。若其他插件重建物品时丢弃 NBT，需再次调用接口。此接口无需 MythicMobs。

## 从旧项目迁移

保留能编辑的工程与完整贴图。生物用 [Blockbench 插件](../studio/README.md) 导出，三维物品使用独立 Java 模型 JSON，图标直接使用 PNG。先为单个内部名验证缩放、动作、贴图、挂点与手持视角，再逐步迁移。龙核专属脚本、粒子与技能配置需要单独转换，同一对象应只交给一个渲染器接管。
