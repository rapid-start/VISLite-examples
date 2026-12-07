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
            const el = this.__el.querySelector("#line-basic-chart")
            if (!el) return

            new H5Charts(el, {
        title: { text: "PC 与移动端访问趋势" },
        tooltip: { trigger: "axis" },
        legend: { top: 8 },
        grid: { left: 56, right: 24, top: 48, bottom: 40 },
        xAxis: { data: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"] },
        yAxis: { type: "value", name: "UV" },
        series: [
            { type: "line", name: "PC", smooth: true, symbolSize: 6, data: [120, 200, 150, 80, 70, 110, 130] },
            { type: "line", name: "移动", lineStyle: { type: "dashed" }, data: [90, 160, 190, 160, 150, 210, 200] }
        ]
            })
        }, 200)
    }
})
