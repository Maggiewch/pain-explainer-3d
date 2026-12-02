# 疼痛讲解板

给推拿师、康复师用的 3D 人体讲解工具：把“哪里痛、为什么痛、怎么修”讲给患者听。
信息尽量少而准，每一步只讲一件事。

**在线打开：<https://maggiewch.github.io/pain-explainer-3d/>**（首次加载会下载 3D 模型，先出现骨骼，再陆续加入肌肉和细节）

## 功能

- **典型病症讲解（12 个）**：颈、肩、肘、腕、腰、臀、膝、踝、足的常见问题。每个病症分七步：痛在哪 → 哪出问题 → 为什么痛 → 修复思路 → 怎么治 → 你要做的 → 何时复诊。病变结构、发光的肌肉、神经和放射痛的方向都在 3D 模型上标出，左侧病例自动镜像。
- **认识你的身体**：全身科普导览，共 11 步，依次是骨骼、关节、肌肉、肌群、核心、肌腱筋膜、触诊、动作链、神经、疼痛。
  - **肌群**：15 组肌肉可以点开单独看。
  - **触诊**：22 处肌肉和肌腱按“容易摸到 / 需要技巧 / 摸不到单块”分成三色，每处写了骨性标志、让它鼓起来的动作、手感和安全提示。
- **分析新的症状**：描述症状后，AI 先筛查危险信号，再列出可能的病因，最后生成同样格式的七步讲解。生成时只能使用图谱里有的结构和穴位库里的穴位。
- **平面图 + 专业讲解**：在“痛在哪 / 哪出问题 / 为什么痛”三步里，配有平面示意图和分条的专业讲解。示意图包括横断面、侧面观和神经分布图，可以放大；“为什么痛”那一步的图会跟着“正常 / 现在”切换。12 个典型病症都有，AI 生成的病症暂时没有。
- **治疗师备注**：每条都标有证据等级（明确 / 常见 / 有争议 / 经验 / 传统医学）。
- **分批加载**：先显示骨骼，再陆续加入肌肉和其他细节。

> 仅用于辅助讲解，不能替代面诊和诊断。

## 本地运行

页面需要通过 HTTP 访问（直接双击打开读不到模型文件）：

```bash
python3 -m http.server 8765
```

然后在浏览器打开 <http://localhost:8765/wrist-explainer.html>。

各页面入口：

| 地址 | 页面 |
|---|---|
| `#` | 病症目录 |
| `#body` | 认识你的身体 |
| `#new` | 分析新的症状 |
| `#<病症 id>` | 某个病症的讲解，例如 `#carpal_tunnel` |

“分析新的症状”的 AI 功能和“我的病例库”依赖 claude.ai Artifact 运行环境（`window.claude`），本地打开时只能浏览，不能生成。3D 讲解和科普导览在本地完整可用。

## 目录

```
wrist-explainer.html   整个应用（单文件：样式、讲解引擎、病症数据、AI 流程）
cases/                 10 个参考病例（JSON），由 tools/cases-*.mjs 生成
atlas/index.json       结构目录：每个结构的 id、中文名、分组、所在部位
atlas/<部位>.<a|b|c>.json  3D 模型（glb → gzip → base64），按部位、按批次拆分
                       a = 骨骼和皮肤，b = 肌肉、肌腱、神经，c = 韧带、关节囊、滑囊、软骨等
ai-test-cases.md       12 个 AI 拆解测试病例和预期结果
tools/                 构建图谱和病例数据的脚本
```

Three.js 0.160 从 jsDelivr CDN 加载。

## 重新构建数据

病例数据：

```bash
cd tools && npm install
node emit-cases.mjs ../cases
```

3D 图谱（需要 Blender，以及 Z-Anatomy 的 `.blend` 文件和 BodyParts3D 的 OBJ 文件）：

1. `blender -b --disable-autoexec Startup.blend --python za_export_atlas.py -- <raw 目录>`：每个部位导出一个 glb，只含右侧和中线结构。
2. `node build-atlas.mjs <工作目录> <输出目录>`：对齐 BodyParts3D 皮肤，简化高面数网格，量化。
3. `node split-atlas.mjs <输出目录>`：按 a / b / c 三批拆分。
4. `python3 pack-atlas.py <输出目录>`：压缩成 JSON，并打印 `PART_BYTES`，粘贴进 `wrist-explainer.html`。

## 数据来源与许可

- 3D 解剖模型：[Z-Anatomy](https://www.z-anatomy.com/)，CC BY-SA 4.0。`atlas/` 下的模型文件是它的衍生作品，按 **CC BY-SA 4.0** 发布。
- 皮肤模型：[BodyParts3D](https://lifesciencedb.jp/bp3d/) © The Database Center for Life Science（DBCLS），CC BY 4.0。
- 周围神经走行为示意，不是解剖扫描数据。
