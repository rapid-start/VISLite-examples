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
            const el = this.__el.querySelector("#bar-horizontal-chart")
            if (!el) return

            new H5Charts(el, {
        title: { text: "区域销售额横向对比" },
        tooltip: { trigger: "axis" },
        grid: { left: 72, right: 48, top: 48, bottom: 40 },
        xAxis: { type: "value", name: "销售额（万元）" },
        yAxis: { type: "category", data: ["华东", "华北", "华南", "西南", "东北"] },
        series: [{ type: "bar", name: "销售额", barWidth: "55%", itemStyle: { borderRadius: 6 }, label: { show: true, position: "right" }, data: [320, 210, 180, 120, 96] }]
            })
        }, 200)
    }
})
