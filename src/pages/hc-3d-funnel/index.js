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
            const el = this.__el.querySelector("#chart-3d-funnel-chart")
            if (!el) return

            new H5Charts(el, {
        title: { text: "三维漏斗转化", subtext: "五阶段转化 · 锥台层级收窄" },
        tooltip: { show: false },
        grid3D: { renderer: "auto", distance: 3.2, viewControl: { alpha: 26, beta: 44, autoRotate: false } },
        series: [{ type: "funnel3D", name: "转化", height: 1.18, top: 0.72, gap: 0.075, opacity: 0.9, frame: false, palette: ["#1c5dd6", "#228bd6", "#2ec0c3", "#62d29c", "#f3c95f"], data: [
            { name: "曝光", value: 100 }, { name: "访问", value: 78 }, { name: "加购", value: 56 },
            { name: "下单", value: 31 }, { name: "支付", value: 18 }
        ] }]
            })
        }, 200)
    }
})
