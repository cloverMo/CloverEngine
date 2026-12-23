# 曲面建模教程

从星潮鳐的一次攻击开始。蓄力时，翼根留在身体两侧，翼尖向上卷。释放时，翼尖扫出两条光带，额前向外喷出一束逐渐变宽的冰霜。做出这三种变化，分别要用**曲面蒙皮、双挂点拖尾和动态网格**。

[**下载建模插件与工程**](../downloads/1.0/CloverModel-Studio-0.7.0.zip?raw=true) [**下载星潮鳐工程**](../studio/星潮鳐.bbmodel?raw=true)

建模插件可免费使用。分发、转售或修改后发布需先取得授权，详见[四叶草引擎使用许可](../LICENSE.md)。

[![星潮鳐在游戏里展开翼膜并施放冰霜吐息](../media/star-ray-breath.png)](../media/star-ray-studio-0.7.0.mp4?raw=true)

[观看两次完整施法 · 8.65 秒](../media/star-ray-studio-0.7.0.mp4?raw=true)　录像来自 Studio 0.7.0 配套的 CloverModel 0.5.0 实机演示。相同格式的示例已在 CloverEngine 1.0 验证，下面使用 1.0 指令。

## 曲面和动态网格各有什么优势

| 想做的画面 | 常用做法与局限 | 星潮鳐的做法 | 取舍 |
| --- | --- | --- | --- |
| 翼尖卷起，翼根贴身 | 多块刚性薄板容易在关节处露缝，旋转角度大时轮廓有折角 | 让一整片曲面的不同顶点按权重跟随骨骼，花纹沿着弧线弯曲 | 细分越多，变形开销越高。盔甲和硬壳保留刚性方块更合适 |
| 从侧面绕到正面都能看清喷射方向 | 单张平面从侧面看会变薄，朝向镜头的光晕难以表现沿施法方向延伸的体积 | `dynamic_mesh` 从挂点沿给定方向生成有截面的吐息，分别调整长度、起点和末端粗细 | 需要绘制网格和透明材质。短促闪光用一张光晕贴图即可 |
| 冰霜有连续主体，也有飞散的碎冰 | 仅靠粒子堆出轮廓时，粒子预算降低容易露出空隙 | 用网格保持主体，粒子只画冰屑。关闭粒子仍能看清吐息 | 需要分别调网格和粒子预算。烟尘、火星仍适合粒子 |
| 翼尖挥过后留下一段弧光 | 固定形状的特效难以贴合变化的挥动轨迹 | 独立的 `trail` 持续记录两个挂点的位置，沿历史轨迹连成带状 | 需要连续播放才能积累轨迹，单帧预览看不全 |

曲面负责模型本身的形变，动态网格在施法时生成，二者可以单独使用。这里比较的是造型、可控性和不同视角下的表现。[性能测试与基准对比](comparison.md)中的青冥妖狼使用刚性骨骼，狼场数据无法反映技能特效的开销。

## 打开星潮鳐

使用桌面版 Blockbench，最低 5.2.0，实测 5.2.4。建议先另存一份工程副本。

1. 解压整个工具包。让 `clovermodel.js`、`checker.jar` 和 `gson.jar` 保持同级。在终端执行 `java -version`，确认可以启动 Java 8。两个 JAR 仅供导出检查使用。
2. 在 Blockbench 插件管理器选择「从文件加载插件」，选中 `clovermodel.js`。旧版插件请先停用。
3. **先加载插件，再打开 [星潮鳐.bbmodel](../studio/星潮鳐.bbmodel?raw=true)**。顺序颠倒时请关闭工程且不要保存，加载插件后重开，以免丢失权重与轨道。
4. 在动画模式选 `animation.ray.attack`。从「工具 → Clover · 可视化特效 · 吐息、粒子与组合」打开面板，拖到 T17，观察两侧翼膜、拖尾与冰霜吐息。想尝试修改时，选中吐息轨道，略微改变仰角，再点「应用到工程」并另存。
5. 用「Clover · 开始 / 关闭蒙皮与特效预览」检查动作。继续编辑顶点前先关闭预览。

![Blockbench 中的星潮鳐和五条特效轨道](../media/studio.png)

## 让翼膜连续弯曲

星潮鳐的每侧翼膜用一片 4×4 控制点的贝塞尔曲面，细分为 22×14 格。翼根跟随 `mantle`，两侧翼尖分别跟随 `port` 和 `starboard`。试着改变翼尖骨骼的旋转，再看中段的弧线。

| 操作 | 建议 |
| --- | --- |
| 新建骨架 | 选择通用模型格式，给骨骼设置唯一名称。已有基岩版工程先另存副本，制作柔性网格时转为通用格式。 |
| 创建曲面 | 选好父骨骼、蒙皮贴图，使用「Clover · 创建曲面」。双线性用 2×2 控制点，贝塞尔和样条用 4×4。 |
| 调整轮廓 | 先移动控制点，再用「修改曲面细分与 UV」调平滑度与贴图范围。细分越密，参与变形的顶点越多。先保留可编辑曲面副本，再按需转网格。 |
| 绘制权重 | 顶点模式使用「绘制顶点权重」和「权重热图」。普通顶点最多 4 根影响骨骼。曲面绘制四角，四角合计最多 4 根骨骼。固定边的两端可给同一骨骼权重 1。 |
| 制作动作 | 保留 `idle`，另做 `fly` 和 `attack`。完整动作名的末段会作为别名，应避免重名。 |
| 添加挂点 | 选骨骼后用「新增骨骼挂点」。示例的 `crest.prism` 表示 `crest` 骨骼下的 `prism`。 |

**检查弧线**　固定翼根两个角到 `mantle`，同侧翼尖两个角交给 `port` 或 `starboard`。在 `attack` 里抬高一侧翼尖，先看翼根有没有脱离，再检查翼中段纹理。如果翼根也在移动，先查四角权重。只有轮廓还呈折线时，才逐步提高细分。导出结果可对照[翼膜网格](../examples/client/CloverEngine/models/星潮鳐/meshes/skin.mesh.json)。

## 用动态网格制作冰霜吐息

1. 选中 `crest` 骨骼，确认 `prism` 挂点在额前。编辑自己的模型时，可在对应的头部骨骼上新建挂点，再修改下面的 `locator`。
2. 在可视化面板选「冰霜吐息」。让它从 T10 开始，持续 18 tick。播放头停在 T17，从正面和侧面分别检查起点与方向。
3. 先保持半径不变，把长度从 8 格缩到 5 格。再将末端半径从 1.45 格收至 0.8 格，观察喷口是否仍贴在额前。点击「应用到工程」再保存。也可以直接修改导出的 [星潮鳐_fx_4.json](../examples/client/CloverEngine/effects/星潮鳐_fx_4.json)。

### 吐息参数

下面是原始示例。长度与半径单位均为格，`direction` 是随实体朝向旋转的非零方向向量。三种颜色依次控制核心、中层和外层。

<div id="breath-demo"></div>

```json
{
  "version": 1,
  "locator": "crest.prism",
  "duration": 18,
  "fadeIn": 0,
  "fadeOut": 3,
  "opacity": 1,
  "type": "dynamic_mesh",
  "generator": "ice_breath",
  "direction": [0.4045084971874736, -0.10452846326765346, -0.908540960039796],
  "length": 8,
  "startRadius": 0.22,
  "endRadius": 1.45,
  "colors": ["#f3fffc", "#35f9e8", "#3162ee"]
}
```

- `length` 可设 0.25–128 格。两端半径须满足 `0 < startRadius ≤ endRadius ≤ 32`。火焰吐息使用 `flame_breath`，也需要方向、两端半径和三种颜色。
- 其他动态网格包括光束 `beam`、雷电 `lightning`、剑气 `slash`、爪击 `claw`、旋风 `vortex`、冲击波 `wave`、水流 `water` 和护盾 `shield`。Studio 0.7.0 可视化面板可以编辑吐息与粒子，其余生成器在资源 JSON 中配置。不同生成器的参数含义会变化，例如护盾的 `length` 表示半径。

## 把五条轨道合成一次攻击

[模型定义](../examples/client/CloverEngine/models/星潮鳐/model.json)在 `attack` 的 T0 触发[组合时间轴](../examples/client/CloverEngine/effects/星潮鳐_combo_3.json)。它运行一轮，共 30 tick，正常速度下约 1.5 秒。

| 开始 | 轨道 | 画面和关键参数 |
| --- | --- | --- |
| T3 | [蓄力光晕](../examples/client/CloverEngine/effects/星潮鳐_fx_1.json) | `billboard` 绕 `crest.prism` 亮起，持续 16 tick |
| T8 | [左翼](../examples/client/CloverEngine/effects/星潮鳐_fx_2.json) 与 [右翼](../examples/client/CloverEngine/effects/星潮鳐_fx_3.json) | 两条 `trail` 分别采样同一侧的 `leader` 和 `wake`，持续 17 tick，历史保留 7 tick |
| T9 | [冰晶粒子](../examples/client/CloverEngine/effects/星潮鳐_fx_5.json) | `particles` 配置 88 个粒子，给吐息边缘加上碎冰 |
| T10 | [冰霜吐息](../examples/client/CloverEngine/effects/星潮鳐_fx_4.json) | `ice_breath` 在最后 3 tick 淡出，T28 结束，留出 2 tick 收招 |

双挂点拖尾的 `width: 0.85` 表示用两点间距的 85% 作为带宽。试着把 `lifetime` 从 7 缩到 4，连续播放，观察翼尖后方的光带变短。调整轨道顺序后检查「组合导出」的编号及引用。建议让 [MythicMobs](mythicmobs.md) 只触发 `attack`，避免再播放一份组合。伤害、命中范围和冷却由服务端决定。

## 导出到 CloverEngine 1.0

1. 运行「Clover · 检查工程与导出设置」，确认资源 ID、待机动作、倍率与裁剪半径。裁剪范围要覆盖动作最远处。
2. 用「Clover · 导出 CloverModel 资源包」选择「新建独立包」，指定一个空的父目录。首次导出会请求写入目录和启动本机 Java 的权限。看到 Java 回读成功后再部署。
3. 工具仍使用旧目录名 `CloverModel/`。只复制其内部的 `models/`、`effects/` 等资源目录到游戏实例的 `CloverEngine/`。勿连同外层目录、工程或 `.clover-author.json` 一起复制。
4. 工具的成功提示仍显示旧指令 `/cm`。游戏 1.0 请用 `/ce reload`，再执行 `/ce spawn 星潮鳐`。等待模型就绪后输入 `/ce animation attack`。
5. 只改一段动作可用 `/ce reload animation 星潮鳐 attack`。修改网格或贴图可用 `/ce reload model 星潮鳐`。执行 `/ce weights on` 或 `/ce wire on` 查看权重或线框，用 `off` 关闭。

### 在游戏里分辨网格与粒子

生成本地预览并等模型就绪，先执行 `/ce animation attack`。待动作结束，再逐条操作。

```text
/ce particles off
/ce animation attack
```

这次应当仍有连续的冰霜主体，周围的碎冰减少。看完后用 `/ce particles on` 恢复。只改了吐息文件时，在预览模型旁执行以下两条命令，单独检查挂点、长短和粗细。

```text
/ce reload effect 星潮鳐_fx_4
/ce effect 星潮鳐_fx_4
```

若同时改了组合和多个子文件，执行 `/ce reload` 后重新预览。用 `/ce clear` 收尾。多人使用时，每位玩家都要安装修改后的本地文件。

**关于更新**　「追加新模型」拒绝覆盖已有资源。「备份并更新」面向本工具生成且未手工修改的独立包。定制过的资源请先导出到新目录，核对差异后合并。

**配套依赖**　工具附带 Google Gson 2.8.0，许可见 [Apache License 2.0](../studio/Apache-2.0.txt)。该许可适用于 Gson。
