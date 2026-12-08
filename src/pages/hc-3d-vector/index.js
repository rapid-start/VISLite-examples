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
            const el = this.__el.querySelector("#chart-3d-vector-chart")
            if (!el) return

    const field = []
    const nx = 6, ny = 3, nz = 5
    for (let z = 0; z < nz; z++) {
        for (let y = 0; y < ny; y++) {
            for (let x = 0; x < nx; x++) {
                const cx = x - (nx - 1) / 2
                const cz = z - (nz - 1) / 2
                const dy = Math.sin(x * 0.75 + z * 0.6) * 1.5 + (y - 1) * 0.55
                field.push({
                    x: x * 2.15, y: y * 1.75 + 0.8, z: z * 2.15,
                    dx: -cz * 1.15 + Math.sin(y * 0.7) * 0.3,
                    dy: dy,
                    dz: cx * 1.15 + Math.cos(x * 0.5) * 0.28
                })
            }
        }
    }
            new H5Charts(el, {
        title: { text: "三维向量场", subtext: "空间风场 · 线段表示方向与强度" },
        tooltip: { show: false },
        grid3D: { renderer: "auto", distance: 3.55, viewControl: { alpha: 27, beta: 43, autoRotate: false } },
        xAxis3D: { name: "X" }, yAxis3D: { name: "深度 Z" }, zAxis3D: { name: "高度 Y" },
        series: [{ type: "vector3D", name: "风场", arrowScale: 0.38, headScale: 0.24, opacity: 0.88, palette: ["#1b5fd0", "#22b8d6", "#42d49a", "#a6e86f"], data: field }]
            })
        }, 200)
    }
})
