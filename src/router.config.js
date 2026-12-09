import { defineRouter } from "zipaper"

export default defineRouter({
    routers: [
{
        path: "/",
        redirect: "/market"
    },
{
        path: "/market",
        component: () => import("./pages/market/index.js"),
    },
{
        path: "/market-detail",
        component: () => import("./pages/market-detail/index.js"),
    },
{
        path: "/bigview",
        component: () => import("./pages/bigview/index.js"),
    },
{
        path: "/zoom-line",
        component: () => import("./pages/zoom-line/index.js"),
    },
{
        path: "/r3d-bars",
        component: () => import("./pages/r3d-bars/index.js"),
    },
{
        path: "/r3d-points",
        component: () => import("./pages/r3d-points/index.js"),
    },
{
        path: "/r3d-box-grid",
        component: () => import("./pages/r3d-box-grid/index.js"),
    },
{
        path: "/r3d-box-stack",
        component: () => import("./pages/r3d-box-stack/index.js"),
    },
{
        path: "/r3d-point-cloud",
        component: () => import("./pages/r3d-point-cloud/index.js"),
    },
{
        path: "/r3d-point-sphere",
        component: () => import("./pages/r3d-point-sphere/index.js"),
    },
{
        path: "/r3d-line-wireframe",
        component: () => import("./pages/r3d-line-wireframe/index.js"),
    },
{
        path: "/r3d-line-orbit",
        component: () => import("./pages/r3d-line-orbit/index.js"),
    },
{
        path: "/r3d-mesh-wireframe",
        component: () => import("./pages/r3d-mesh-wireframe/index.js"),
    },
{
        path: "/r3d-mesh-pyramid",
        component: () => import("./pages/r3d-mesh-pyramid/index.js"),
    },
{
        path: "/r3d-surface-waves",
        component: () => import("./pages/r3d-surface-waves/index.js"),
    },
{
        path: "/r3d-surface-bowl",
        component: () => import("./pages/r3d-surface-bowl/index.js"),
    },
{
        path: "/r3d-axes",
        component: () => import("./pages/r3d-axes/index.js"),
    },
{
        path: "/r3d-ortho",
        component: () => import("./pages/r3d-ortho/index.js"),
    },
{
        path: "/vl-svg-painter",
        component: () => import("./pages/vl-svg-painter/index.js"),
    },
{
        path: "/vl-bar-layout",
        component: () => import("./pages/vl-bar-layout/index.js"),
    },
{
        path: "/vl-pie-solid",
        component: () => import("./pages/vl-pie-solid/index.js"),
    },
{
        path: "/vl-cardinal-spline",
        component: () => import("./pages/vl-cardinal-spline/index.js"),
    },
{
        path: "/vl-ruler-scale",
        component: () => import("./pages/vl-ruler-scale/index.js"),
    },
{
        path: "/vl-animation-tween",
        component: () => import("./pages/vl-animation-tween/index.js"),
    },
{
        path: "/vl-map-coordinate",
        component: () => import("./pages/vl-map-coordinate/index.js"),
    },
{
        path: "/vl-transform-2d",
        component: () => import("./pages/vl-transform-2d/index.js"),
    },
{
        path: "/hc-candlestick",
        component: () => import("./pages/hc-candlestick/index.js"),    },
{
        path: "/hc-bar-basic",
        component: () => import("./pages/hc-bar-basic/index.js"),    },
{
        path: "/hc-bar-stack",
        component: () => import("./pages/hc-bar-stack/index.js"),    },
{
        path: "/hc-bar-horizontal",
        component: () => import("./pages/hc-bar-horizontal/index.js"),    },
{
        path: "/hc-bar-negative",
        component: () => import("./pages/hc-bar-negative/index.js"),    },
{
        path: "/hc-line-basic",
        component: () => import("./pages/hc-line-basic/index.js"),    },
{
        path: "/hc-line-area",
        component: () => import("./pages/hc-line-area/index.js"),    },
{
        path: "/hc-line-dual-axis",
        component: () => import("./pages/hc-line-dual-axis/index.js"),    },
{
        path: "/hc-scatter-basic",
        component: () => import("./pages/hc-scatter-basic/index.js"),    },
{
        path: "/hc-scatter-bubble",
        component: () => import("./pages/hc-scatter-bubble/index.js"),    },
{
        path: "/hc-pie-basic",
        component: () => import("./pages/hc-pie-basic/index.js"),    },
{
        path: "/hc-pie-donut",
        component: () => import("./pages/hc-pie-donut/index.js"),    },
{
        path: "/hc-pie-rose",
        component: () => import("./pages/hc-pie-rose/index.js"),    },
{
        path: "/hc-map-china",
        component: () => import("./pages/hc-map-china/index.js"),    },
{
        path: "/hc-map-scatter",
        component: () => import("./pages/hc-map-scatter/index.js"),    },
{
        path: "/hc-map-lines",
        component: () => import("./pages/hc-map-lines/index.js"),    },
{
        path: "/hc-map-jiangsu",
        component: () => import("./pages/hc-map-jiangsu/index.js"),    },
{
        path: "/hc-map-hk",
        component: () => import("./pages/hc-map-hk/index.js"),    },
{
        path: "/hc-3d-bar",
        component: () => import("./pages/hc-3d-bar/index.js"),    },
{
        path: "/hc-3d-scatter",
        component: () => import("./pages/hc-3d-scatter/index.js"),    },
{
        path: "/hc-3d-surface",
        component: () => import("./pages/hc-3d-surface/index.js"),    },
{
        path: "/hc-3d-line",
        component: () => import("./pages/hc-3d-line/index.js"),    },
{
        path: "/hc-3d-voxel",
        component: () => import("./pages/hc-3d-voxel/index.js"),    },
{
        path: "/hc-3d-mesh",
        component: () => import("./pages/hc-3d-mesh/index.js"),    },
{
        path: "/hc-3d-vector",
        component: () => import("./pages/hc-3d-vector/index.js"),    },
{
        path: "/hc-3d-torus",
        component: () => import("./pages/hc-3d-torus/index.js"),    },
{
        path: "/hc-3d-funnel",
        component: () => import("./pages/hc-3d-funnel/index.js"),    },
{
        path: "/hc-custom-series",
        component: () => import("./pages/hc-custom-series/index.js"),
    },
{
        path: "/h2o",
        component: () => import("./pages/h2o/index.js"),
    },
{
        path: "/manual-unlocking",
        component: () => import("./pages/manual-unlocking/index.js"),
    },
{
        path: "/ring3d",
        component: () => import("./pages/ring3d/index.js"),
    },
{
        path: "/sankey",
        component: () => import("./pages/sankey/index.js"),
    },
{
        path: "/drawer",
        component: () => import("./pages/drawer/index.js"),
    },
{
        path: "/editor",
        component: () => import("./pages/editor/index.js")
    }
    ]
})
