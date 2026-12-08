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
            const el = this.__el.querySelector("#scatter-bubble-chart")
            if (!el) return

            new H5Charts(el, {
        title: { text: "客单价 / 复购率气泡图" },
        tooltip: { trigger: "item", formatter: "{b}：{c}" },
        grid: { left: 72, right: 30, top: 48, bottom: 48 },
        xAxis: { type: "value", name: "客单价" },
        yAxis: { type: "value", name: "复购率" },
        series: [{ name: "门店", type: "scatter", symbolSize: function (params) { return Math.sqrt(params.value[2]) * 3; }, data: [
            [35, 12, 40], [48, 18, 90], [62, 22, 130], [76, 28, 60], [90, 35, 180], [105, 42, 110]
        ] }]
            })
        }, 200)
    }
})
