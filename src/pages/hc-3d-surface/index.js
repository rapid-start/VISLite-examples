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
            const el = this.__el.querySelector("#chart-3d-surface-chart")
            if (!el) return

    const x = [], z = [], values = []
    for (let i = 0; i < 49; i++) x.push(i)
    for (let j = 0; j < 41; j++) z.push(j)
    for (let j = 0; j < z.length; j++) {
        const row = []
        for (let i = 0; i < x.length; i++) {
            const ridge = 58 * Math.exp(-(Math.pow(i - 15, 2) / 120 + Math.pow(j - 17, 2) / 80))
            const hill = 43 * Math.exp(-(Math.pow(i - 35, 2) / 90 + Math.pow(j - 27, 2) / 120))
            const basin = -16 * Math.exp(-(Math.pow(i - 26, 2) / 160 + Math.pow(j - 10, 2) / 60))
            const ripple = 5 * Math.sin(i * 0.38) * Math.cos(j * 0.3)
            row.push(Math.max(1, ridge + hill + basin + ripple + 8))
        }
        values.push(row)
    }
            new H5Charts(el, {
        title: { text: "三维地形曲面", subtext: "高度着色 · 山脊与盆地" },
        tooltip: { show: false },
        grid3D: { renderer: "auto", distance: 3.5, viewControl: { alpha: 27, beta: 42, autoRotate: false } },
        xAxis3D: { name: "经度" }, yAxis3D: { name: "纬度" }, zAxis3D: { name: "海拔" },
        series: [{ type: "surface3D", name: "地形", heightScale: 1.02, minColor: "#123a6b", maxColor: "#a8f5dc", opacity: 0.94, wireframe: true, data: { x, z, values } }]
            })
        }, 200)
    }
})
