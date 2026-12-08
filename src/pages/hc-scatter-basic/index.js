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
            const el = this.__el.querySelector("#scatter-basic-chart")
            if (!el) return

            new H5Charts(el, {
        title: { text: "通勤时长与满意度散点" },
        tooltip: { trigger: "item" },
        grid: { left: 72, right: 30, top: 48, bottom: 48 },
        xAxis: { type: "value", name: "单程通勤（分钟）", nameGap: 28 },
        yAxis: { type: "value", name: "满意度", min: 40, max: 100 },
        series: [{ name: "受访者", type: "scatter", symbolSize: 14, itemStyle: { color: "#38bdf8" }, data: [
            [18, 92], [22, 88], [25, 85], [28, 81], [30, 78], [34, 74], [38, 70], [42, 66], [46, 62], [50, 57], [55, 53], [60, 48], [65, 45], [70, 42]
        ] }]
            })
        }, 200)
    }
})
