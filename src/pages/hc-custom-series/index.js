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
            const el = this.__el.querySelector("#custom-series-chart")
            if (!el) return

            new H5Charts(el, {
        title: { text: "自定义系列：极坐标花瓣", subtext: "draw() 里直接调用 painter 绘制" },
        series: [{ type: "custom", draw: function ({ painter, grid, cx, cy }) {
            const radius = Math.min(grid.width, grid.height) * 0.36
            const inner = radius * 0.38
            const count = 12
            const palette = ["rgba(79,124,255,0.86)", "rgba(65,199,194,0.86)", "rgba(126,214,165,0.86)", "rgba(255,200,87,0.86)", "rgba(255,159,104,0.86)", "rgba(255,122,89,0.86)"]
            for (let i = 0; i < count; i++) {
                const start = (i / count) * Math.PI * 2 - Math.PI / 2
                const sweep = Math.PI * 2 / count - 0.045
                const size = 0.52 + 0.48 * Math.abs(Math.sin(i * 0.7))
                const outer = radius * (0.72 + size * 0.28)
                painter.config({ fillStyle: palette[i % palette.length] }).fillArc(cx, cy, inner, outer, start, sweep)
            }
            painter.config({ fillStyle: "#ffffff", strokeStyle: "#e3e9f2", lineWidth: 1 }).fillCircle(cx, cy, radius * 0.3)
            painter.config({ strokeStyle: "#e3e9f2", lineWidth: 1 }).strokeCircle(cx, cy, radius * 0.3)
            painter.config({ fillStyle: "#24324a", fontSize: 24, fontWeight: 700, textAlign: "center", textBaseline: "middle" }).fillText("H5Charts", cx, cy)
            painter.config({ fillStyle: "#8a94a6", fontSize: 11, fontWeight: 400, textAlign: "center", textBaseline: "middle" }).fillText("12 片花瓣 · 自定义路径", cx, cy + 26)
        } }]
            })
        }, 200)
    }
})
