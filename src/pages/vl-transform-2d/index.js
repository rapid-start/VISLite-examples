import { defineElement } from "zipaper"
import template from "./index.html"
import style from "./index.scss"

import { Canvas, move, rotate, scale } from "vislite"

const HALF = 28

// 基准正方形顶点（相对中心 cx, cy）
function basePoints(cx, cy) {
    return [
        [cx - HALF, cy - HALF],
        [cx + HALF, cy - HALF],
        [cx + HALF, cy + HALF],
        [cx - HALF, cy + HALF]
    ]
}

export default defineElement({
    template,
    style: {
        content: style
    },

    created() {
        setTimeout(() => {
            const stage = this.__el.querySelector("#transform-2d-stage")
            if (!stage) return
            stage.innerHTML = ""

            const W = stage.clientWidth
            const H = stage.clientHeight
            const painter = new Canvas(stage, { region: false })

            const centers = [100, 270, 440, 610].map(x => [x, H / 2])
            const labels = ["原始", "平移 move", "旋转 rotate", "缩放 scale"]
            const colors = ["#94a3b8", "#38bdf8", "#34d399", "#f97316"]

    centers.forEach(([cx, cy], idx) => {
        let points = basePoints(cx, cy)

        if (idx === 1) {
            points = points.map(([x, y]) => move(1, 0, 36, x, y))
        } else if (idx === 2) {
            points = points.map(([x, y]) => rotate(cx, cy, 0.5, x, y))
        } else if (idx === 3) {
            points = points.map(([x, y]) => scale(cx, cy, 1.4, x, y))
        }

        painter.beginPath()
            .config({ fillStyle: colors[idx] + "55", strokeStyle: colors[idx], lineWidth: 2 })
        points.forEach(([x, y], i) => {
            if (i === 0) painter.moveTo(x, y)
            else painter.lineTo(x, y)
        })
        painter.closePath().full()

        painter.config({ fillStyle: "#64748b", textAlign: "center", fontSize: 12 })
            .fillText(labels[idx], cx, cy + HALF + 34)
    })
        }, 200)
    }
})
