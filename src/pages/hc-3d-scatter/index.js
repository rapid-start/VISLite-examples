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
            const el = this.__el.querySelector("#chart-3d-scatter-chart")
            if (!el) return

            new H5Charts(el, {
        title: { text: "三维散点云" },
        tooltip: { show: true, trigger: "item" },
        grid3D: { viewControl: { alpha: 20, beta: 40, distance: 4 } },
        xAxis3D: { type: "value" }, yAxis3D: { type: "value" }, zAxis3D: { type: "value" },
        series: [{ type: "scatter3D", name: "样本", symbolSize: function (params) { return 6 + params.value[2] * 1.2 }, data: [
            [1, 2, 3], [3, 4, 5], [5, 2, 7], [7, 6, 4],
            [2, 8, 6], [6, 8, 9], [8, 3, 2], [4, 6, 8], [9, 9, 5]
        ] }]
            })
        }, 200)
    }
})
