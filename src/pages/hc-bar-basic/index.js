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
            const el = this.__el.querySelector("#bar-basic-chart")
            if (!el) return

            new H5Charts(el, {
        title: { text: "各品类周销量对比" },
        tooltip: { trigger: "axis" },
        grid: { left: 56, right: 24, top: 48, bottom: 40 },
        xAxis: { data: ["手机", "电脑", "穿戴", "音频", "配件", "家电", "相机"] },
        yAxis: { type: "value", name: "销量" },
        series: [{ type: "bar", name: "销量", barCategoryGap: "35%", itemStyle: { color: "#4f7cff", borderRadius: [5, 5, 0, 0] }, data: [120, 200, 150, 80, 70, 110, 130] }]
            })
        }, 200)
    }
})
