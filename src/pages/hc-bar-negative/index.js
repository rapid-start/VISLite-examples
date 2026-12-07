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
            const el = this.__el.querySelector("#bar-negative-chart")
            if (!el) return

            new H5Charts(el, {
        title: { text: "同比增减背离柱" },
        tooltip: { trigger: "axis" },
        grid: { left: 56, right: 32, top: 48, bottom: 40 },
        xAxis: { data: ["1月", "2月", "3月", "4月", "5月", "6月"] },
        yAxis: { splitLine: { lineStyle: { color: "#edf0f5" } } },
        series: [{ name: "同比变化", type: "bar", barWidth: "44%", itemStyle: { borderRadius: [3, 3, 0, 0] }, data: [
            { value: -45, itemStyle: { color: "#f08a7a" } },
            { value: -28, itemStyle: { color: "#f08a7a" } },
            { value: 32, itemStyle: { color: "#5b8ff9" } },
            { value: 58, itemStyle: { color: "#5b8ff9" } },
            { value: -12, itemStyle: { color: "#f08a7a" } },
            { value: 65, itemStyle: { color: "#5b8ff9" } }
        ] }]
            })
        }, 200)
    }
})
