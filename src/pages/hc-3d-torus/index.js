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
            const el = this.__el.querySelector("#chart-3d-torus-chart")
            if (!el) return

            new H5Charts(el, {
        title: { text: "三维环形占比", subtext: "市场份额 · 环体分段" },
        tooltip: { show: false },
        grid3D: { renderer: "auto", distance: 3.25, viewControl: { alpha: 24, beta: 46, autoRotate: false } },
        series: [{ type: "torus3D", name: "份额", majorRadius: 0.8, tubeRadius: 0.19, centerY: 0.12, gap: 0.045, opacity: 0.9, frame: false, palette: ["#2f6df6", "#28b8d5", "#5fd3a4", "#f6c85f", "#f27a5b"], data: [
            { name: "云计算", value: 34 }, { name: "智能终端", value: 26 }, { name: "数字内容", value: 18 },
            { name: "企业服务", value: 12 }, { name: "其他", value: 10 }
        ] }]
            })
        }, 200)
    }
})
