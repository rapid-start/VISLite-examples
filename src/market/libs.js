/**
 * 技术库注册表
 * 集中维护市场内出现的运行库：展示名、版本字段、引入形态与全局名。
 * 新增技术库时只在此登记一行，列表徽章 / 下载包改写规则 / 版本注入自动跟随。
 *
 * kind 取值：
 *  esm-named   具名 ESM，按导出项拆成独立 ESM 路径（与在线编辑器改写规则一致）
 *  umd-default UMD 默认导出：import X from "<lib>" → var X = window.<global>
 *  umd-global  UMD 全局对象具名导出：import { A } from "<lib>" → var { A } = window.<global>
 * globalDefault: UMD 挂在 window.<global>.default 上时置 true（renderer3d）
 */
module.exports = {
    LIBS: {
        "vislite": {
            label: "vislite",
            versionKey: "vislite",
            kind: "esm-named"
        },
        "@vislite/canvas": {
            label: "@vislite/canvas",
            versionKey: "canvas",
            kind: "umd-default",
            global: "Canvas"
        },
        "@vislite/chart": {
            label: "@vislite/chart",
            versionKey: "chart",
            kind: "umd-global",
            global: "Chart"
        },
        "@vislite/renderer3d": {
            label: "@vislite/renderer3d",
            versionKey: "renderer3d",
            kind: "umd-default",
            global: "VISLiteRenderer3D",
            globalDefault: true
        },
        "@vislite/renderer3d/obj": {
            label: "renderer3d/obj",
            versionKey: "renderer3d",
            kind: "umd-global",
            global: "VISLiteRenderer3DObj"
        },
        "h5charts": {
            label: "h5charts",
            versionKey: "h5charts",
            kind: "umd-default",
            global: "H5Charts"
        },
        "pointin": {
            label: "pointin",
            versionKey: "pointin",
            kind: "umd-default",
            global: "PointIn"
        }
    }
};
