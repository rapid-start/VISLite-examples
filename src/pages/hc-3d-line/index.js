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
            const el = this.__el.querySelector("#chart-3d-line-chart")
            if (!el) return

    const routes = [
        { from: [8, 4, 12], to: [72, 8, 46], height: 18 },
        { from: [16, 10, 38], to: [86, 6, 18], height: 22 },
        { from: [4, 2, 28], to: [58, 12, 62], height: 16 },
        { from: [32, 3, 8], to: [94, 5, 38], height: 24 },
        { from: [22, 8, 54], to: [78, 2, 4], height: 20 }
    ]
    const paths = routes.map(route => {
        const points = []
        for (let i = 0; i <= 40; i++) {
            const t = i / 40
            const arc = Math.sin(t * Math.PI) * route.height
            points.push([
                route.from[0] + (route.to[0] - route.from[0]) * t,
                route.from[1] + (route.to[1] - route.from[1]) * t + arc,
                route.from[2] + (route.to[2] - route.from[2]) * t
            ])
        }
        return points
    })
            new H5Charts(el, {
        title: { text: "三维航线轨迹", subtext: "五条空间航线 · 弧线轨迹" },
        tooltip: { show: false },
        grid3D: { renderer: "auto", distance: 3.6, viewControl: { alpha: 30, beta: 42, autoRotate: false } },
        xAxis3D: { name: "经度" }, yAxis3D: { name: "纬度" }, zAxis3D: { name: "高度" },
        series: [{ type: "line3D", name: "航线", palette: ["#1d5fd6", "#18b8d6", "#29c489", "#f5be4b", "#f07454"], opacity: 0.92, data: paths }]
            })
        }, 200)
    }
})
