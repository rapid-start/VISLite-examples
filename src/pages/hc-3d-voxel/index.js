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
            const el = this.__el.querySelector("#chart-3d-voxel-chart")
            if (!el) return

    const voxels = []
    const nx = 12, ny = 8, nz = 12
    for (let z = 0; z < nz; z++) {
        for (let y = 0; y < ny; y++) {
            for (let x = 0; x < nx; x++) {
                const cx = x - 5.5, cy = y - 3.2, cz = z - 5.5
                const d = Math.sqrt(cx * cx + cy * cy * 1.8 + cz * cz)
                let density = Math.max(0, 1 - d / 8.2)
                density += 0.14 * Math.sin(x * 0.9 + z * 0.6) * Math.cos(y * 0.8)
                if (density > 0.24) voxels.push({ x, y, z, value: density })
            }
        }
    }
            new H5Charts(el, {
        title: { text: "三维体素密度", subtext: "规则网格 · 体素按密度着色" },
        tooltip: { show: false },
        grid3D: { renderer: "auto", distance: 3.5, viewControl: { alpha: 28, beta: 44, autoRotate: false } },
        xAxis3D: { name: "X 网格" }, yAxis3D: { name: "Z 网格" }, zAxis3D: { name: "密度层" },
        series: [{ type: "voxel3D", name: "体素", threshold: 0.28, voxelSize: function (value) { return 0.035 + value * 0.085 }, opacity: 0.86, palette: ["#2a8de0", "#32cfe0", "#62dfb2", "#ffe07a", "#ff9a62"], data: voxels }]
            })
        }, 200)
    }
})
