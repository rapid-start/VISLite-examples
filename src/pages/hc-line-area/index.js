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
            const el = this.__el.querySelector("#line-area-chart")
            if (!el) return

            new H5Charts(el, {
        title: { text: "平滑面积趋势" },
        tooltip: { trigger: "axis" },
        legend: { top: 8 },
        grid: { left: 56, right: 24, top: 48, bottom: 40 },
        xAxis: { data: ["1月", "2月", "3月", "4月", "5月", "6月"] },
        yAxis: { type: "value" },
        series: [
            { type: "line", name: "自然流量", smooth: true, areaStyle: { opacity: 0.35 }, data: [320, 302, 341, 374, 390, 450] },
            { type: "line", name: "投放流量", smooth: true, areaStyle: { opacity: 0.35 }, data: [120, 132, 101, 134, 90, 230] }
        ]
            })
        }, 200)
    }
})
