/**
 * 用例市场清单（单一数据源）
 *
 * 页面渲染、搜索筛选、下载打包全部读取本文件；新增用例只需：
 *   1. 在 docs/examples/<id>/ 放源码与 assets
 *   2. 在本数组追加一条记录
 * 无需改动列表页 / 详情页代码。
 *
 * 字段说明：
 *  id          唯一标识，路由与下载包名使用
 *  title       展示标题
 *  desc        一句话描述
 *  cover       封面图（相对 docs/，统一 16:9；二期迁移为 covers/<id>.webp）
 *  category    分类（与筛选 / 面包屑对应）
 *  libs        运行依赖库，取值见 market/libs.js
 *  tags        检索标签
 *  runRoute    站内在线运行路由；无可直接运行页面为 null
 *  sourceDir   下载源目录（相对 docs/）；未补平拷贝的用例为 null
 *  files       随包源码文件
 *  assets      随包附属资源（数据 / 着色器 / 贴图，相对 sourceDir）
 *  version     用例版本
 *  updatedAt   更新日期 YYYY-MM-DD
 *  downloads   下载次数（静态种子值，静态站点不做真实计数）
 *  featured    精选角标
 *  packaged    是否已纳入构建期预打包 ZIP
 *  layout      在线预览形态：缺省为弹框（详情页内嵌预览）；"screen" 为全屏大屏（新页签打开）
 *  changelog   更新记录：{ version, date, notes: [] }
 */
module.exports = [
    {
        id: "pie-simple",
        title: "简单饼图",
        desc: "基础占比结构，支持配色循环",
        cover: "./covers/pie-simple.webp",
        category: "饼图",
        libs: ["@vislite/chart"],
        tags: ["占比", "配色循环"],
        runRoute: null,
        sourceDir: "examples/pie-simple",
        files: ["index.html", "index.js", "index.scss"],
        assets: [],
        version: "1.0.0",
        updatedAt: "2026-11-29",
        downloads: 1280,
        featured: true,
        packaged: true,
        changelog: [
            { version: "1.0.0", date: "2026-11-29", notes: ["首个市场版本，构建期预打包 ZIP"] }
        ]
    },
    {
        id: "tree-radial",
        title: "径向树状图",
        desc: "层级关系环形布局",
        cover: "./covers/tree-radial.webp",
        category: "树图",
        libs: ["vislite"],
        tags: ["层级", "放射"],
        runRoute: null,
        sourceDir: "examples/tree-radial",
        files: ["index.html", "index.js", "index.scss"],
        assets: ["data/flare.json"],
        version: "1.0.0",
        updatedAt: "2026-11-27",
        downloads: 862,
        featured: false,
        packaged: true,
        changelog: [
            { version: "1.0.0", date: "2026-11-27", notes: ["首个市场版本"] }
        ]
    },
    {
        id: "ring-process",
        title: "环进度",
        desc: "进度环 / 完成率指标",
        cover: "./covers/ring-process.webp",
        category: "环图",
        libs: ["@vislite/canvas"],
        tags: ["进度", "仪表"],
        runRoute: null,
        sourceDir: "examples/ring-process",
        files: ["index.html", "index.js", "index.scss"],
        assets: [],
        version: "1.0.0",
        updatedAt: "2026-11-26",
        downloads: 1045,
        featured: true,
        packaged: true,
        changelog: [
            { version: "1.0.0", date: "2026-11-26", notes: ["首个市场版本"] }
        ]
    },
    {
        id: "tree-orient-top-bottom",
        title: "从上到下树状图",
        desc: "组织架构 / 分类层级",
        cover: "./covers/tree-orient-top-bottom.webp",
        category: "树图",
        libs: ["vislite"],
        tags: ["层级", "自上而下"],
        runRoute: null,
        sourceDir: "examples/tree-orient-top-bottom",
        files: ["index.html", "index.js", "index.scss"],
        assets: ["data/flare.json"],
        version: "1.0.0",
        updatedAt: "2026-11-25",
        downloads: 512,
        featured: false,
        packaged: true,
        changelog: [
            { version: "1.0.0", date: "2026-11-25", notes: ["首个市场版本"] }
        ]
    },
    {
        id: "bar-simple",
        title: "简单直方图",
        desc: "分类数值对比",
        cover: "./covers/bar-simple.webp",
        category: "柱状",
        libs: ["@vislite/chart"],
        tags: ["对比", "类目"],
        runRoute: null,
        sourceDir: "examples/bar-simple",
        files: ["index.html", "index.js", "index.scss"],
        assets: [],
        version: "1.0.0",
        updatedAt: "2026-11-24",
        downloads: 1376,
        featured: false,
        packaged: true,
        changelog: [
            { version: "1.0.0", date: "2026-11-24", notes: ["首个市场版本"] }
        ]
    },
    {
        id: "ring-simple",
        title: "简单环图",
        desc: "中空占比，中心可放指标",
        cover: "./covers/ring-simple.webp",
        category: "环图",
        libs: ["vislite"],
        tags: ["占比", "环形"],
        runRoute: null,
        sourceDir: "examples/ring-simple",
        files: ["index.html", "index.js", "index.scss"],
        assets: [],
        version: "1.0.0",
        updatedAt: "2026-11-23",
        downloads: 987,
        featured: false,
        packaged: true,
        changelog: [
            { version: "1.0.0", date: "2026-11-23", notes: ["首个市场版本"] }
        ]
    },
    {
        id: "line-simple",
        title: "简单折线图",
        desc: "趋势走向，支持平滑曲线",
        cover: "./covers/line-simple.webp",
        category: "折线",
        libs: ["@vislite/chart"],
        tags: ["趋势", "时序"],
        runRoute: null,
        sourceDir: "examples/line-simple",
        files: ["index.html", "index.js", "index.scss"],
        assets: [],
        version: "1.0.0",
        updatedAt: "2026-11-22",
        downloads: 1120,
        featured: false,
        packaged: true,
        changelog: [
            { version: "1.0.0", date: "2026-11-22", notes: ["首个市场版本"] }
        ]
    },
    {
        id: "ring-0dot75",
        title: "四份之三环图",
        desc: "局部圆弧占比表达",
        cover: "./covers/ring-0dot75.webp",
        category: "环图",
        libs: ["@vislite/chart"],
        tags: ["缺口", "仪表"],
        runRoute: null,
        sourceDir: "examples/ring-0dot75",
        files: ["index.html", "index.js", "index.scss"],
        assets: [],
        version: "1.0.0",
        updatedAt: "2026-11-21",
        downloads: 644,
        featured: false,
        packaged: true,
        changelog: [
            { version: "1.0.0", date: "2026-11-21", notes: ["首个市场版本"] }
        ]
    },
    {
        id: "h2o",
        title: "水分子式 H2O",
        desc: "原生 WebGL 着色器分子模型",
        cover: "./covers/h2o.webp",
        category: "3D 场景",
        libs: ["vislite"],
        tags: ["WebGL", "流体"],
        runRoute: "/h2o",
        sourceDir: null,
        files: ["index.html", "index.js", "index.scss", "vshader.c", "fshader.c"],
        assets: [],
        version: "1.0.0",
        updatedAt: "2026-11-29",
        downloads: 1520,
        featured: true,
        packaged: true,
        changelog: [
            { version: "1.0.0", date: "2026-11-29", notes: ["纳入市场预打包，附带几何工具链与着色器源码"] }
        ]
    },
    {
        id: "sankey",
        title: "桑基图",
        desc: "流量流向与层级分布",
        cover: "./covers/sankey.webp",
        category: "桑基",
        libs: ["vislite"],
        tags: ["流量", "流向"],
        runRoute: "/sankey",
        sourceDir: null,
        files: ["index.html", "index.js", "index.scss", "toSankeyImageData.js"],
        assets: ["data/sankey.json"],
        version: "1.0.0",
        updatedAt: "2026-11-29",
        downloads: 733,
        featured: false,
        packaged: true,
        changelog: [
            { version: "1.0.0", date: "2026-11-29", notes: ["纳入市场预打包，附带布局计算模块与示例数据"] }
        ]
    },
    {
        id: "drawer",
        title: "手绘涂鸦",
        desc: "自由笔触绘制交互",
        cover: "./covers/drawer.webp",
        category: "交互",
        libs: ["vislite"],
        tags: ["拖拽", "面板"],
        runRoute: "/drawer",
        sourceDir: null,
        files: ["index.html", "index.js", "index.scss"],
        assets: [],
        version: "1.0.0",
        updatedAt: "2026-11-29",
        downloads: 421,
        featured: false,
        packaged: true,
        changelog: [
            { version: "1.0.0", date: "2026-11-29", notes: ["纳入市场预打包"] }
        ]
    },
    {
        id: "ring3d",
        title: "3D环图",
        desc: "带厚度的立体环形占比",
        cover: "./covers/ring3d.webp",
        category: "3D 场景",
        libs: ["vislite"],
        tags: ["WebGL", "3D 几何"],
        runRoute: "/ring3d",
        sourceDir: null,
        files: ["index.html", "index.js", "index.scss", "vshader.c", "fshader.c", "data.json"],
        assets: [],
        version: "1.0.0",
        updatedAt: "2026-11-29",
        downloads: 902,
        featured: false,
        packaged: true,
        changelog: [
            { version: "1.0.0", date: "2026-11-29", notes: ["纳入市场预打包，附带颜色转换工具与着色器源码"] }
        ]
    },
    {
        id: "bigview",
        title: "可视化大屏模板",
        desc: "可二次开发的大屏骨架，原生 JS 可接入 Zipaper / Vue / React / 任意 HTML 项目",
        cover: "./covers/bigview.webp",
        category: "大屏",
        libs: [],
        tags: ["可视化", "看板", "模板", "跨框架"],
        runRoute: "/bigview",
        layout: "screen",
        sourceDir: null,
        files: ["index.html", "index.js", "index.scss", "core.js", "config.js"],
        assets: ["images/head_bg.png"],
        version: "1.0.0",
        updatedAt: "2026-11-29",
        downloads: 1680,
        featured: true,
        packaged: true,
        changelog: [
            { version: "1.0.0", date: "2026-11-29", notes: ["框架无关大屏模板，提供指标卡/条形/环形示意与空插槽，附 Vue3 / React / 原生 HTML 接入说明"] }
        ],
        readmeExtra: [
            "## 接入任意项目",
            "",
            "本模板核心为框架无关的原生 ES Module（index.js），只操作 DOM，可接入 Vue3 / React / 原生 HTML。",
            "",
            "### 原生 HTML / 静态页面",
            "",
            "```html",
            '<div id="bigview-root"></div>',
            '<script type="module">',
            "  import config from \"./config.js\";",
            "  import { mountBigView } from \"./index.js\";",
            "  mountBigView(document.getElementById(\"bigview-root\"), config);",
            "</script>",
            "```",
            "",
            "### Vue3（`<script setup>`）",
            "",
            "```vue",
            "<template><div ref=\"rootEl\" class=\"bv-root\"></div></template>",
            "<script setup>",
            "import { ref, onMounted, onBeforeUnmount } from \"vue\";",
            "import config from \"./config.js\";",
            "import { mountBigView } from \"./index.js\";",
            "const rootEl = ref(null);",
            "let view;",
            "onMounted(() => { view = mountBigView(rootEl.value, config); });",
            "onBeforeUnmount(() => { view && view.destroy(); });",
            "</script>",
            "```",
            "",
            "### React（函数组件）",
            "",
            "```jsx",
            "import { useEffect, useRef } from \"react\";",
            "import config from \"./config.js\";",
            "import { mountBigView } from \"./index.js\";",
            "",
            "export default function BigView() {",
            "  const rootRef = useRef(null);",
            "  useEffect(() => {",
            "    const view = mountBigView(rootRef.current, config);",
            "    return () => view.destroy();",
            "  }, []);",
            "  return <div ref={rootRef} className=\"bv-root\" />;",
            "}",
            "```",
            "",
            "### 二次开发要点",
            "",
            "- 改标题、面板位置、示意数据：编辑 `config.js`。",
            "- 面板插槽：`mountBigView(el, { slots: { 面板id: HTMLElement | \"HTML字符串\" } })` 用自定义内容覆写任意面板。",
            "- 动态更新：`view.update({ title: \"新标题\" })`；卸载：`view.destroy()`。",
            "- 图表库任选：模板本体不绑定图表库，面板内可按需接入 VISLite / ECharts 等。"
        ].join("\n")
    },
    {
        id: "zoom-line",
        title: "可缩放折线图",
        desc: "框选区域缩放查看明细",
        cover: "./covers/zoom-line.webp",
        category: "折线",
        libs: ["vislite", "pointin"],
        tags: ["缩放", "拾取"],
        runRoute: "/zoom-line",
        sourceDir: null,
        files: ["index.html", "index.js", "index.scss", "data.js"],
        assets: [],
        version: "1.0.0",
        updatedAt: "2026-11-29",
        downloads: 588,
        featured: false,
        packaged: true,
        changelog: [
            { version: "1.0.0", date: "2026-11-29", notes: ["纳入市场预打包，附带示例数据生成模块"] }
        ]
    },
    {
        id: "manual-unlocking",
        title: "手式解锁",
        desc: "九宫格轨迹识别交互",
        cover: "./covers/manual-unlocking.webp",
        category: "交互",
        libs: ["vislite"],
        tags: ["手势", "路径"],
        runRoute: "/manual-unlocking",
        sourceDir: null,
        files: ["index.html", "index.js", "index.scss"],
        assets: [],
        version: "1.0.0",
        updatedAt: "2026-11-29",
        downloads: 390,
        featured: false,
        packaged: true,
        changelog: [
            { version: "1.0.0", date: "2026-11-29", notes: ["纳入市场预打包，附带坐标换算工具"] }
        ]
    },
    {
        id: "r3d-bars",
        title: "3D 柱阵",
        desc: "4×4 高度映射柱体，拖拽旋转并拾取高亮数值",
        cover: "./covers/r3d-bars.webp",
        category: "3D 场景",
        libs: ["@vislite/renderer3d"],
        tags: ["WebGL", "柱体", "拾取"],
        runRoute: "/r3d-bars",
        sourceDir: null,
        files: ["index.html", "index.js", "index.scss"],
        assets: [],
        version: "1.0.0",
        updatedAt: "2026-11-29",
        downloads: 610,
        featured: true,
        packaged: true,
        changelog: [
            { version: "1.0.0", date: "2026-11-29", notes: ["renderer3d 命令式柱阵，含坐标轴、光照与悬停拾取"] }
        ]
    },
    {
        id: "r3d-surface",
        title: "参数曲面",
        desc: "双峰峰谷地形曲面，分段着色并切换正交 / 透视投影",
        cover: "./covers/r3d-surface.webp",
        category: "3D 场景",
        libs: ["@vislite/renderer3d"],
        tags: ["WebGL", "曲面", "投影"],
        runRoute: null,
        sourceDir: "examples/r3d-surface",
        files: ["index.html", "index.js", "index.scss"],
        assets: [],
        version: "1.0.0",
        updatedAt: "2026-11-29",
        downloads: 356,
        featured: false,
        packaged: true,
        changelog: [
            { version: "1.0.0", date: "2026-11-29", notes: ["addSurface 参数曲面，支持透视 / 正交对照"] }
        ]
    },
    {
        id: "r3d-points",
        title: "空间散点与轨迹",
        desc: "螺旋散点云叠加轨迹线，悬停显示三维坐标",
        cover: "./covers/r3d-points.webp",
        category: "3D 场景",
        libs: ["@vislite/renderer3d"],
        tags: ["WebGL", "散点", "轨迹线"],
        runRoute: "/r3d-points",
        sourceDir: null,
        files: ["index.html", "index.js", "index.scss"],
        assets: [],
        version: "1.0.0",
        updatedAt: "2026-11-29",
        downloads: 472,
        featured: false,
        packaged: true,
        changelog: [
            { version: "1.0.0", date: "2026-11-29", notes: ["addPoint 散点云 + addLine 轨迹，拾取显示坐标"] }
        ]
    },
    {
        id: "r3d-model",
        title: "OBJ 模型加载展示",
        desc: "随包程序化 OBJ + MTL 网格，环绕查看模型与材质",
        cover: "./covers/r3d-model.webp",
        category: "3D 场景",
        libs: ["@vislite/renderer3d", "@vislite/renderer3d/obj"],
        tags: ["WebGL", "OBJ", "模型"],
        runRoute: null,
        sourceDir: "examples/r3d-model",
        files: ["index.html", "index.js", "index.scss"],
        assets: ["examples/r3d-model/assets/box.obj", "examples/r3d-model/assets/box.mtl"],
        version: "1.0.0",
        updatedAt: "2026-11-29",
        downloads: 528,
        featured: false,
        packaged: true,
        changelog: [
            { version: "1.0.0", date: "2026-11-29", notes: ["obj.load 加载随包 OBJ 网格与 MTL 材质"] }
        ]
    },
    {
        id: "hc-radar",
        title: "多维雷达图",
        desc: "五维指标双系列叠加对比",
        cover: "./covers/hc-radar.webp",
        category: "雷达",
        libs: ["h5charts"],
        tags: ["多维", "对比"],
        runRoute: null,
        sourceDir: "examples/hc-radar",
        files: ["index.html", "index.js", "index.scss"],
        assets: [],
        version: "1.0.0",
        updatedAt: "2026-11-29",
        downloads: 431,
        featured: false,
        packaged: true,
        changelog: [
            { version: "1.0.0", date: "2026-11-29", notes: ["h5charts radar 五维双系列"] }
        ]
    },
    {
        id: "hc-gauge",
        title: "指针仪表盘",
        desc: "半圆仪表指针，绿黄红三段区间配色",
        cover: "./covers/hc-gauge.webp",
        category: "仪表",
        libs: ["h5charts"],
        tags: ["仪表", "指针"],
        runRoute: null,
        sourceDir: "examples/hc-gauge",
        files: ["index.html", "index.js", "index.scss"],
        assets: [],
        version: "1.0.0",
        updatedAt: "2026-11-29",
        downloads: 398,
        featured: false,
        packaged: true,
        changelog: [
            { version: "1.0.0", date: "2026-11-29", notes: ["h5charts gauge 三段色仪表盘"] }
        ]
    },
    {
        id: "hc-funnel",
        title: "转化漏斗",
        desc: "访客到复购四层递减转化漏斗",
        cover: "./covers/hc-funnel.webp",
        category: "漏斗",
        libs: ["h5charts"],
        tags: ["转化", "层级"],
        runRoute: null,
        sourceDir: "examples/hc-funnel",
        files: ["index.html", "index.js", "index.scss"],
        assets: [],
        version: "1.0.0",
        updatedAt: "2026-11-29",
        downloads: 364,
        featured: false,
        packaged: true,
        changelog: [
            { version: "1.0.0", date: "2026-11-29", notes: ["h5charts funnel 四层转化漏斗"] }
        ]
    },
    {
        id: "hc-candlestick",
        title: "K 线图",
        desc: "红绿蜡烛叠加均线，dataZoom 滑块浏览区间",
        cover: "./covers/hc-candlestick.webp",
        category: "K 线",
        libs: ["h5charts"],
        tags: ["行情", "均线", "缩放"],
        runRoute: "/hc-candlestick",
        sourceDir: null,
        files: ["index.html", "index.js", "index.scss"],
        assets: [],
        version: "1.0.0",
        updatedAt: "2026-11-29",
        downloads: 559,
        featured: true,
        packaged: true,
        changelog: [
            { version: "1.0.0", date: "2026-11-29", notes: ["h5charts candlestick 蜡烛 + MA5 均线 + dataZoom"] }
        ]
    }
];
