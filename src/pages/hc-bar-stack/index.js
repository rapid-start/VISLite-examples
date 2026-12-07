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
            const el = this.__el.querySelector("#bar-stack-chart")
            if (!el) return

            new H5Charts(el, {
        title: { text: "线上 / 线下销量堆叠" },
        tooltip: { trigger: "axis" },
        legend: { top: 8 },
        grid: { left: 56, right: 24, top: 48, bottom: 40 },
        xAxis: { data: ["一季度", "二季度", "三季度", "四季度"] },
        yAxis: { type: "value" },
        series: [
            { type: "bar", name: "线上", stack: "总销量", data: [120, 190, 150, 210] },
            { type: "bar", name: "线下", stack: "总销量", data: [70, 90, 120, 80] }
        ]
            })
        }, 200)
    }
})
