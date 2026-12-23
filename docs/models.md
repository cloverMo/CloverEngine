# 生物模型与物品模型

以一个完整示例说明对应关系。服务端用内部名 `CloverRay` 选中怪物，`Mob.yml` 把它映射为 `星潮鳐`，客户端再打开 `models/星潮鳐/model.json`。同样的映射也可以把物品 `TideCrystal` 指向三维模型，把 `TideGem` 指向 PNG。

[服务端配置](configuration.md)介绍了目录和重名检查。以下三个配置分别保存到服务端 `plugins/CloverEngine/` 下。各项资源路径相对于玩家游戏实例的 `CloverEngine/`。

## 绑定生物

将以下内容放入 `Mob.yml`。匹配的是 [MythicMobs 怪物内部名](../examples/server/plugins/MythicMobs/Mobs/CloverRay.yml)，显示名可以另取。

```yaml
CloverRay:
  model: 星潮鳐
  scale: 1.0
```

- `model` 为模型目录名，长度 1–96 个字符，可用汉字、字母、数字、下划线和连字符。
- `scale` 与模型资源里的倍率相乘。这里及物品映射中的 `scale` 默认 1，须大于 0 且不超过 64。
- 自动绑定需要 MythicMobs。服务器按实际追踪关系发送实体状态，玩家不会被替换。改大客户端特效距离也无法显示服务器未追踪的怪物。

## 绑定三维物品

将以下内容放入 `Item.yml`。`model` 对应 `items/` 下的单层目录。

```yaml
TideCrystal:
  model: tide_crystal
  scale: 1.0
```

- 打开[方晶模型](../examples/client/CloverEngine/items/tide_crystal/model.json)，可以看到 `elements` 定义各部分，`textures.atlas` 引用同目录的 `crystal.png`，各面用 `#atlas` 选择贴图。`display` 分别控制 GUI、手持、掉落和展示框等视角。
- 采用自带 `elements` 的独立 Minecraft Java 版静态物品模型。贴图引用 `core:1` 对应模型目录下的 `1.png`。不支持父模型链、OBJ 和物品骨骼动画。单个模型最多 64 张贴图、150000 个面，还要符合客户端缓存预算。
- 修改本地资源后执行 `/ce reload items`。它重载已请求过的物品，首次使用的资源会按需加载。

## 绑定 PNG 物品

将以下内容放入 `ItemIcon.yml`。适合宝石、材料和像素武器。静态透明 PNG 会按轮廓生成侧面，宽和高分别不超过 1024 像素。

```yaml
TideGem:
  texture: 材料/灵石.png
TideSword:
  texture: 武器/雷剑.png
  held: true
  scale: 1.25
  center: false
  offset: [0, 0, 0]
```

| 字段 | 默认值 | 作用 |
| --- | --- | --- |
| `texture` | 必填 | 相对 `icon/` 的 PNG 路径，子目录用 `/` 分隔 |
| `held` | `false` | 启用武器手持姿态 |
| `center` | `false` | 第一人称将图标移向中央并正面显示 |
| `scale` | `1` | 手持缩放 |
| `offset` | `[0, 0, 0]` | 手持平移，每单位为 1/16 格，各轴范围 −64 至 64 |

手持调整不影响背包、快捷栏或展示框。`Item` 与 `ItemIcon` 合计最多 1024 条，编码后不超过 30000 字节。想把方晶改成图标时，先从 `Item` 删除 `TideCrystal`，再在 `ItemIcon` 中用同一内部名填写 `texture`，最后执行一次 `/ce server reload`。保留了专属 NBT 的旧物品无需重发。

## 验证映射

1. 管理员执行 `/ce server reload` 和 `/ce server stats`。只有这组示例时应看到 `Mob=1 Item=1 ItemIcon=2`。
2. 在安装了示例模板和 MythicMobs 的服务端执行 `/mm mobs spawn CloverRay 1`。看到展翼和吐息后，可继续[修改怪物技能](mythicmobs.md)。
3. 拿一件测试物品执行 `/ce server binditem TideCrystal`。分别检查背包、主手和展示框，再尝试 `TideGem` 和 `TideSword`。命令影响主手整叠物品。
