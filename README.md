# 暴风雨夜的海上灯塔

一个基于 Three.js 的实时 3D 海上场景演示：暴风雨夜、翻涌的海面、旋转扫射的灯塔光柱、远处航行的货船、盘旋的海鸥，配合程序化降雨、随机闪电与空间音效。

## 快速开始

由于项目使用 ES Module 与 importmap，并通过 `fetch` 加载 HDRI / GLB / 音频，**不能直接双击 index.html 打开**，需要用一个本地 HTTP 服务：

```bash
# 方式一：Python（项目根目录执行）
python -m http.server 8000
# 浏览器访问 http://localhost:8000

# 方式二：Node.js
npx serve .

# 方式三：VS Code + Live Server 插件，直接右键 index.html 选择 Open with Live Server
```

运行环境要求：现代浏览器（Chrome / Edge / Firefox），支持 WebGL2，且**需要联网**（three.js 从 unpkg CDN 加载）。

## 操作说明

| 操作 | 功能 |
| --- | --- |
| 点击画面 | 进入场景并锁定鼠标（首次点击同时启动音效） |
| 鼠标移动 | 转动视角 |
| W / A / S / D | 前后左右飞行（沿真实视线方向，可上下倾斜） |
| Shift | 加速（×2.5） |
| Space / Ctrl | 垂直上升 / 下降 |
| ESC | 释放鼠标 |
| G | 切换显示所有模型的包围盒（绿色线框，调试用） |

相机被限制在 `y ≥ 1`，不会飞到水面以下。

## 目录结构

```
haishang/
├── index.html              入口页：启动遮罩、加载提示、importmap（three 0.160.0）
├── src/
│   ├── main.js             主流程编排与渲染主循环
│   ├── scene/
│   │   ├── setup.js        场景、雾、相机、渲染器、基础灯光
│   │   ├── skybox.js       HDRI 天空盒与环境贴图
│   │   ├── water.js        海面（Water 反射水面）
│   │   ├── terrain.js      礁石地形
│   │   ├── lighthouse.js   灯塔模型 + 旋转光束
│   │   ├── ship.js         货船模型 + 摇晃/航行
│   │   └── models.js       海鸥群（骨骼动画 + 盘旋飞行）
│   ├── effects/
│   │   ├── rain.js         程序化降雨（LineSegments）
│   │   └── lightning.js    随机闪电 + 闪光 + 触发雷声
│   ├── audio/
│   │   └── sounds.js       海浪/雨/风/雾笛/雷声的空间音效
│   └── controls/
│       └── firstPerson.js  指针锁定 + 自由飞行控制
└── assets/
    ├── hdri/storm_sky.hdr          暴风雨 HDRI（16 MB）
    ├── models/                     灯塔、货船、礁石、油桶、海鸥等 GLB（共约 93 MB）
    ├── textures/waternormals.jpg   水面法线贴图
    └── audio/                      海浪、雨、风、雾笛、雷声 MP3（共约 13 MB）
```

## 实现要点

**场景氛围**

- 使用 `FogExp2(0x0a1525, 0.008)` 制造远处朦胧的夜雾。
- 渲染器开启 ACES Filmic 色调映射并把 `toneMappingExposure` 压到 `0.1`，把偏亮的白天 HDRI 压成夜晚效果，省去重做夜景 HDRI。
- 灯光只有很暗的环境光（`0x404858`, 0.3）与冷色方向光（`0x8090a8`, 0.4）充当月光，并开启 PCF 软阴影。

**水面**

- 平面 `20000 × 20000`，`Water` 使用 `assets/textures/waternormals.jpg` 做波纹，`distortionScale = 4.0`，太阳方向固定为 `(0.3, 0.5, 0.2)` 并配深蓝色水面色 `0x0a1828`。
- 每帧累加 `water.material.uniforms.time` 推进波浪。

**灯塔光束**

- 加载 `lighthouse.glb` 后按名字 `Lantern` 找到灯罩，用 `Box3` 算出其世界中心作为光束旋转轴心，即使模型 Origin 偏移也不会错位。
- 光束由两部分叠加：一个 `SpotLight`（强度 150 / 距离 400 / 张角 π/10 / penumbra 0.4）负责真实照明，一个顶点色渐变的圆锥 Mesh（长 80、半径 20、AdditiveBlending、双面）负责可见光柱。
- 光柱与灯罩以 `0.5 rad/s` 同步绕 Y 轴旋转。

**货船**

- 位置 `(300, 0, 300)`、缩放 1.5，用三组正弦分别驱动升沉（±0.4）、横摇（±0.05 rad）、纵摇（±0.03 rad），并以 0.05 的频率在 Z 轴上缓慢往复 80 单位，看起来像在航行。

**降雨**

- 12000 根雨丝，每根为一条向上的短线段（`LineSegments` + 半透明 `LineBasicMaterial`），覆盖 600×600 区域、高 150。
- 每帧按各自速度（40–70 单位/秒）下落，落到水面以下即回收到顶部随机位置重生。

**闪电**

- 闪电在相机前方 ±54° 扇形、250–400 距离外生成，主干 12 段 + 2~4 条分支，用 `Line2`（`LineMaterial`）绘制锯齿折线，保证线宽不受平台限制。
- 每次闪光持续 0.25–0.45 秒，用分段强度曲线模拟「亮—暗—再亮—衰减」的闪烁；闪光 0.4 秒后触发一次雷声，形成声画延迟。
- 首次在 3–8 秒后触发，之后间隔 5–13 秒随机；闪电几何体逐帧降低透明度，并在生命周期结束后 dispose。

**声音**

- `THREE.AudioListener` 挂在相机上，实现随视角变化的空间感。
- 海浪、雨、风、雾笛为循环底噪（音量 0.6 / 0.5 / 0.3 / 0.2），雷声为一次性音效（0.9）。
- 受浏览器自动播放策略限制，所有音频在用户首次点击启动页后才开始播放。

**健壮性**

- 每个模型加载都包了 `try/catch`：灯塔失败退化为圆柱体、礁石退化为圆盘、货船退化为长方体、HDRI 失败退化为深蓝纯色背景，均不会阻塞主流程。

## 可调参数速查

| 想改什么 | 位置 |
| --- | --- |
| 飞行速度（默认 20） | `src/controls/firstPerson.js` 的 `MOVE_SPEED` |
| 雨量、雨区范围、下落速度 | `src/effects/rain.js` 的 `RAIN_COUNT` / `AREA_SIZE` / `RAIN_HEIGHT` |
| 闪电频率与亮度 | `src/effects/lightning.js` 的 `nextFlashTime`、`flashLight` 强度曲线 |
| 整体夜色深浅 | `src/scene/setup.js` 的 `toneMappingExposure`、雾色与雾密度 |
| 光束强度/长度/张角 | `src/scene/lighthouse.js` 的 `beamLight` 参数与 `beamLength` / `beamRadius` |
| 音量 | `src/audio/sounds.js` 的 `SOUNDS` 表 |

## 注意事项

- `assets/models` 约 93 MB（货船 40 MB、礁石 46 MB），首次加载在网络慢时会明显等待，右下角「加载中…」会提示当前加载阶段。如需发布到线上，建议先做 GLB 压缩（gltf-transform / Draco）与 HDRI 降分辨率。
- 三个 GLB 使用相对路径加载，务必从项目根目录启动服务，否则会出现 404 并退化为占位几何体。
- 若要替换模型，注意 `lighthouse.glb` 内必须有名为 `Lantern` 的网格节点，否则光束会退回默认高度 `y = 28`。
- `.gitattributes` 仅设置了 `* text=auto`，未配置 Git LFS；体积较大的二进制资源提交前建议改用 LFS。
