import { defineElement } from "zipaper"
import template from "./index.html"
import style from "./index.scss"

import H5Charts from "h5charts"

export default defineElement({
    template,
    style: {
        content: style
    },

    created() {
        setTimeout(() => {
            const el = this.__el.querySelector("#line-dual-axis-chart")
            if (!el) return

            new H5Charts(el, {
        title: { text: "销售额与利润双轴组合" },
        tooltip: { trigger: "axis" },
        legend: { top: 8 },
        grid: { left: 56, right: 56, top: 48, bottom: 40 },
        xAxis: { type: "category", data: ["1月", "2月", "3月", "4月", "5月", "6月"] },
        yAxis: [
            { type: "value", name: "金额（万元）", min: 0, max: 280 },
            { type: "value", name: "利润率", min: 0, max: 60 }
        ],
        series: [
            { name: "销售额", type: "bar", barWidth: "44%", itemStyle: { color: "#4f7cff", borderRadius: [5, 5, 0, 0] }, data: [168, 192, 176, 218, 246, 268] },
            { name: "利润率", type: "line", smooth: true, symbolSize: 7, yAxisIndex: 1, lineStyle: { color: "#ff8a5b" }, data: [32, 34, 31, 36, 38, 39] }
        ]
            })
        }, 200)
    }
})
