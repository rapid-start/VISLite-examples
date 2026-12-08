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
            const el = this.__el.querySelector("#chart-3d-bar-chart")
            if (!el) return

            new H5Charts(el, {
        title: { text: "三维柱状阵" },
        tooltip: { show: true, trigger: "item" },
        grid3D: { renderer: "auto", viewControl: { alpha: 30, beta: 45, autoRotate: true } },
        xAxis3D: { type: "category", data: ["A", "B", "C", "D"] },
        yAxis3D: { type: "category", data: ["一季度", "二季度", "三季度"] },
        zAxis3D: { type: "value" },
        series: [{ type: "bar3D", name: "销量", data: [
            [0, 0, 120], [1, 0, 180], [2, 0, 90], [3, 0, 150],
            [0, 1, 60], [1, 1, 140], [2, 1, 100], [3, 1, 80],
            [0, 2, 90], [1, 2, 70], [2, 2, 160], [3, 2, 110]
        ] }]
            })
        }, 200)
    }
})
