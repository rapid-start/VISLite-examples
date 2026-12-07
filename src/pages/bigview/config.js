/**
 * 大屏模板配置
 * 二次开发时优先改本文件：标题、面板位置、示意数据；
 * 面板 body 也可在接入框架后通过自定义节点覆写（见 README）。
 *
 * panel.position 支持 left / right / top / bottom / width / height（百分比字符串）。
 * panel.type 内置示意：
 *   kpi         指标卡（大数字 + 迷你趋势线）
 *   bar         横向条形
 *   ring        环形占比
 *   placeholder 空插槽（在此接入你自己的图表）
 */
export default {
    // 设计稿基准尺寸（等比缩放以此为准）
    designWidth: 1920,
    designHeight: 1080,

    title: "可视化大屏模板",
    subtitle: "可二次开发的大屏骨架 · 接入 Zipaper / Vue / React / 原生 HTML",

    panels: [
        {
            id: "kpi-main",
            title: "核心指标",
            type: "kpi",
            position: { left: "1%", top: "6%", width: "22%", height: "30%" },
            data: { label: "今日访问量", value: "128,430", trend: [12, 18, 15, 22, 19, 28, 26, 34] }
        },
        {
            id: "bar-left",
            title: "业务分布",
            type: "bar",
            position: { left: "1%", top: "37.5%", width: "22%", height: "30%" },
            data: [
                { label: "零售", value: 86 },
                { label: "金融", value: 64 },
                { label: "制造", value: 48 },
                { label: "物流", value: 35 }
            ]
        },
        {
            id: "line-left",
            title: "趋势变化",
            type: "placeholder",
            position: { left: "1%", top: "69%", width: "22%", height: "30%" }
        },
        {
            id: "ring-right",
            title: "产业占比",
            type: "ring",
            position: { right: "1%", top: "6%", width: "22%", height: "30%" },
            data: [
                { label: "第一产业", value: 22, color: "#3b82f6" },
                { label: "第二产业", value: 48, color: "#06b6d4" },
                { label: "第三产业", value: 30, color: "#8b5cf6" }
            ]
        },
        {
            id: "bar-right",
            title: "效率指标",
            type: "bar",
            position: { right: "1%", top: "37.5%", width: "22%", height: "30%" },
            data: [
                { label: "达成率", value: 78 },
                { label: "周转", value: 55 },
                { label: "复购", value: 42 }
            ]
        },
        {
            id: "list-right",
            title: "明细列表",
            type: "placeholder",
            position: { right: "1%", top: "69%", width: "22%", height: "30%" }
        },
        {
            id: "center-main",
            title: "核心主视图",
            type: "placeholder",
            position: { left: "24%", top: "6%", width: "52%", height: "61.5%" }
        },
        {
            id: "bottom-left",
            title: "一周数据变化",
            type: "bar",
            position: { left: "24%", top: "69%", width: "25.5%", height: "30%" },
            data: [
                { label: "周一", value: 40 },
                { label: "周二", value: 62 },
                { label: "周三", value: 55 },
                { label: "周四", value: 73 },
                { label: "周五", value: 66 },
                { label: "周六", value: 81 },
                { label: "周日", value: 58 }
            ]
        },
        {
            id: "bottom-right",
            title: "一周数据明细",
            type: "placeholder",
            position: { right: "24%", top: "69%", width: "25.5%", height: "30%" }
        }
    ]
};
