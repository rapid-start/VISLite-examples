# VISLite 系列用例 · 图表市场

> 汇总 VISLite 及相关产品的快速上手示例：每个用例均可下载 ZIP 本地独立运行，附带 SCSS 源码与接入说明，框架无关，可直接接入 Zipaper / Vue / React / 普通 HTML 任意项目。

<p align="left">
    <a href="https://github.com/rapid-start/VISLite-examples" target="_blank">
        <img alt="GitHub stars" src="https://img.shields.io/github/stars/rapid-start/VISLite-examples?style=social">
    </a>
    <img alt="license" src="https://img.shields.io/badge/license-MIT-blue.svg">
    <img alt="examples" src="https://img.shields.io/badge/examples-81-orange.svg">
    <img alt="webpack" src="https://img.shields.io/badge/webpack-5-1e88e5.svg">
</p>

![VISLite 图表市场列表页](./images/market-grid.png)

## ✨ 特性

- **清单驱动**：用例集中登记在 `src/market/manifest.js`，列表、搜索、筛选、下载打包全部由清单驱动，新增用例只需追加一条记录。
- **下载即独立工程**：每个下载包都是最小可运行的 webpack 工程，`npm install` 后 `npm run dev` 本地起服务、`npm run build` 出产物，不依赖站点外壳。
- **框架无关**：示例以原生 HTML / CSS / JS + Canvas 2D / WebGL 实现，剥离框架模板后可直接复制到任意技术栈。
- **覆盖全家族**：从主库画笔、模板画布、高层图表，到 3D 场景、地图可视化与几何命中检测，按库分组便于按需取用。

## 📊 示例概览

共 **80** 个用例，全部附带下载 ZIP；其中 **57** 个提供站内在线预览，**23** 个为纯下载示例。

| 依赖库 | 覆盖内容 |
| --- | --- |
| `vislite` | SVG 画笔、布局、饼图样条曲线、标尺刻度、补间动画、地图坐标、2D 变换等主库能力 |
| `@vislite/canvas` | 模板化画布引擎：`for` 展开、`if` 条件渲染、元素事件、自定义复合元素、散点阵列 |
| `@vislite/chart` | 直方图、折线（直线 / 平滑）、饼图、环形图等高层图表组件 |
| `@vislite/renderer3d` | 3D 柱阵、参数曲面、空间散点与轨迹、网格线框、箱体堆叠、正交视角、OBJ 模型加载 |
| `h5charts` | 2D 图表、地图散点 / 航线 / 省域、3D 柱 / 散点 / 曲面 / 漏斗 / 向量体素等 |
| `pointin` | 圆 / 矩形 / 多边形 / 扇形环几何命中检测，hover 高亮与点击选中 |

图表类型涵盖柱状、折线、饼 / 环、雷达、漏斗、仪表、K 线、条形、桑基、散点、地图、树图、3D 场景与命中检测等。

## 🚀 快速开始

环境要求 Node.js 18+。

```bash
# 安装依赖（postinstall 自动拷贝运行库并初始化站点）
npm install

# 启动开发服务器，默认 http://127.0.0.1:20000/
npm run dev
```

### 构建与打包

```bash
# 生产构建：编译站点 + 重新派生下载 ZIP 与 market.json，产物输出到 docs/
npm run build

# 仅重新派生下载 ZIP 与清单数据（不编译站点）
npm run pack
```

### 运行下载示例包

进入任意下载包目录后：

```bash
npm install      # 安装构建工具与运行库
npm run dev      # 本地开发调试（默认 http://localhost:8080）
npm run build    # 生产构建，产物输出到 dist/bundle.js
```

## 🗂 目录结构

```
├── src/                # 站点源码
│   ├── market/         # 用例清单 manifest、库注册表
│   ├── pages/          # 站内在线运行示例页面
│   └── tools/          # 公共工具（几何等）
├── docs/               # 静态站点产物
│   ├── downloads/      # 各用例独立 ZIP 工程
│   ├── covers/         # 用例封面（16:9 WebP）
│   └── examples/       # 下载例源码三件套（html / js / scss）
├── build/              # webpack 配置与示例打包脚本
├── plugins/            # webpack loader 插件
└── plan/               # 分批落地摸底明细与覆盖矩阵
```

## 🧰 技术栈

Zipaper · Webpack 5 · Babel · Sass · 原生 Canvas 2D / WebGL

## 📄 版权

MIT License

Copyright (c) [zxl20070701](https://zxl20070701.github.io/notebook/home.html) 走一步，再走一步
