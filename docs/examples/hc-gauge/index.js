import H5Charts from "h5charts"

new H5Charts(document.getElementById("gauge-chart"), {
    theme: "dark",
    series: [{
        type: "gauge",
        min: 0,
        max: 100,
        startAngle: 210,
        endAngle: -30,
        splitNumber: 5,
        axisLine: {
            width: 12,
            color: [
                [0.6, "#22c55e"],
                [0.25, "#f59e0b"],
                [0.15, "#ef4444"]
            ]
        },
        pointer: { show: true, width: 4, length: "62%", color: "#e6edf7" },
        detail: {
            show: true,
            fontSize: 24,
            formatter: p => Math.round(p.value)
        },
        data: [{ value: 78, name: "综合评分" }]
    }]
})
