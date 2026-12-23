# 开发者 API

CloverEngine 1.0 为 Paper 1.12.2 插件提供物品外观绑定接口。若要让怪物施法或切换模型，请使用 [MythicMobs 技能](mythicmobs.md)。

## 让插件生成带外观的物品

Java 8 项目将 Paper 1.12.2 和本仓库的 [Paper 插件 JAR](../downloads/1.0/CloverEngine-Paper-1.12.2.jar?raw=true) 作为编译依赖（Maven 的 `provided` 或 Gradle 的 `compileOnly`）。在调用方插件的 `plugin.yml` 声明依赖，运行时由服务端加载 CloverEngine。

```yaml
depend: [CloverEngine]
```

以下方法在 Bukkit 主线程调用。先部署[三维物品示例](models.md)的 `Item.yml` 和对应资源。手持任意非空物品后调用 `TideItems.applyCrystal(player)`，原有物品类型和其他 NBT 会保留。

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

## 返回值和异常

- **使用返回的副本。** `bindItem` 写入复合标签 `CloverEngine` 内的字符串 `ItemId`。它不会检查该 ID 是否已在服务端映射中注册。没有对应映射时客户端显示原外观。
- 内部名最长 120 个字符，避免空白、首尾空格和控制字符。无效物品、无效 ID 或原有 `CloverEngine` 标签类型冲突会抛出 `IllegalArgumentException`。不要将外观 ID 用作权限、属性或防伪凭据。
- 使用 MythicMobs 4.11.0 时，可直接让 [物品模板](../examples/server/plugins/MythicMobs/Items/CloverItems.yml) 的内部名与映射一致。模板若已占用 `CloverEngine` 标签，会跳过自动写入。旧物品可用 `/ce server binditem TideCrystal` 补绑。
- 客户端也会回读旧的 `CloverModel.ItemId`，不会用物品名称或 Lore 匹配。若其他插件重建物品时丢弃 NBT，需再次调用接口。此接口无需 MythicMobs。

## 接入自检

先用 `/ce server binditem TideCrystal` 确认手动绑定能显示方晶，再换一件无标签的物品执行上述方法。切换物品栏并重新进服，确认外观仍在、物品类型和原有属性保留。若命令生效但调用后没有变化，检查是否将返回值写回了物品栏。
