# MythicMobs 技能

## 从怪物触发模型动作

使用 MythicMobs 4.11.0 和[安装包](index.md)内的示例。服务端控制施法时机、伤害与冷却，客户端播放动作和视觉效果。

### 让怪物施放一次攻击

[CloverRay.yml](../examples/server/plugins/MythicMobs/Mobs/CloverRay.yml) 用 `~onSpawn` 触发 [CloverRipple.yml](../examples/server/plugins/MythicMobs/Skills/CloverRipple.yml)。[Mob.yml](../examples/server/plugins/CloverEngine/Mob.yml) 负责将 `CloverRay` 绑定到 `星潮鳐`。

技能先等待 50 tick 让绑定和资源加载完成，再切换 `fly` 和 `attack`。下面是一段只播放一次攻击的简化写法，保存到 MythicMobs 的 `Skills/`。在怪物的 `Skills` 下加入 `- skill{s=TideStrike} @self ~onSpawn` 即可调用。若使用示例怪，请替换原先的触发项以免叠加。

```yaml
TideStrike:
  Skills:
  - delay 50
  - ceanimation{action=attack;speed=1} @self
  - delay 12
  - sound{s=entity.player.attack.sweep;v=2;p=1.5} @self
```

### 从动作找到吐息

[model.json](../examples/client/CloverEngine/models/星潮鳐/model.json) 的 `states.attack` 对应 `animation.ray.attack`。`animations` 指向[关键帧文件](../examples/client/CloverEngine/models/星潮鳐/animations/003.animation.json)，`events` 在动作第 0 tick 启动[组合特效](../examples/client/CloverEngine/effects/星潮鳐_combo_3.json)。

组合在 T3、T8、T9、T10 启动光晕、双翼拖尾、粒子和吐息。只想改变吐息开始时间，可以改组合中 `星潮鳐_fx_4` 的 `start`，使它与子项时长相加不超过组合周期。游戏里用 `/ce reload effect 星潮鳐_combo_3` 后重新播放攻击。改好的文件需要随客户端资源一起更新。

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

## 在测试服检查时序

把模板放入对应子目录，重启测试服，执行 `/mm mobs spawn CloverRay 1`。原版示例的两次攻击各有一次挥击声。改成上面的 `TideStrike` 后，只应看到一次攻击，动作开始约 10 tick 后喷出冰霜，约 12 tick 后听到声音。

示例没有伤害。设计实战技能时，在服务端另行设置命中范围、目标与伤害。客户端的 `length` 只控制视觉长度，网络延迟和服务器 tick 速率也可能影响对齐。参阅[动态网格吐息教程](surfaces.md)修改画面。
