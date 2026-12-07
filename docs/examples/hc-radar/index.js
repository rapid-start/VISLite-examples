import H5Charts from "h5charts"

const indicator = [
    { name: "销量", max: 100 },
    { name: "口碑", max: 100 },
    { name: "复购", max: 100 },
    { name: "活跃度", max: 100 },
    { name: "服务", max: 100 }
]

new H5Charts(document.getElementById("radar-chart"), {
    theme: "dark",
    tooltip: { trigger: "item" },
    legend: { top: 12 },
    series: [
        {
            type: "radar",
            name: "本期",
            indicator,
            itemStyle: { color: "#38bdf8" },
            lineStyle: { color: "#38bdf8", width: 2 },
            data: [{ value: [88, 76, 64, 90, 82] }]
        },
        {
            type: "radar",
            name: "上期",
            indicator,
            itemStyle: { color: "#f59e0b" },
            lineStyle: { color: "#f59e0b", width: 2 },
            data: [{ value: [72, 80, 70, 78, 75] }]
        }
    ]
})
