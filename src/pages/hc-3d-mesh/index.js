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
            const el = this.__el.querySelector("#chart-3d-mesh-chart")
            if (!el) return

    const x = [], z = [], values = []
    const steps = 36
    for (let i = 0; i <= steps; i++) {
        x.push(i / steps * Math.PI * 2)
        z.push(i / steps * Math.PI * 2)
    }
    for (let j = 0; j <= steps; j++) {
        const row = []
        for (let i = 0; i <= steps; i++) {
            const v = 0.34 * Math.sin(x[i] * 1.55 + z[j] * 0.55)
                + 0.24 * Math.cos(x[i] * 0.8 - z[j] * 1.45)
                + 0.12 * Math.sin((x[i] + z[j]) * 2.1)
            row.push(v)
        }
        values.push(row)
    }
            new H5Charts(el, {
        title: { text: "三维波浪网格", subtext: "参数曲面 · 面片着色与线框" },
        tooltip: { show: false },
        grid3D: { renderer: "auto", distance: 3.45, viewControl: { alpha: 29, beta: 40, autoRotate: false } },
        xAxis3D: { name: "相位 X" }, yAxis3D: { name: "相位 Z" }, zAxis3D: { name: "振幅" },
        series: [{ type: "mesh3D", name: "波浪", heightScale: 1.0, opacity: 0.9, wireframe: true, wireOpacity: 0.16, palette: ["#0d3d82", "#1977d4", "#20bcc9", "#64df9a", "#ffd166"], data: { x, z, values } }]
            })
        }, 200)
    }
})
