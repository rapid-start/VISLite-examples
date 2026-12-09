import { defineElement } from "zipaper"
import template from "./index.html"
import style from "./index.scss"

import { Canvas, Cardinal } from "vislite"

const POINTS = [
    [60, 300],
    [150, 320],
    [220, 180],
    [300, 220],
    [380, 120],
    [460, 260],
    [560, 180]
]

export default defineElement({
    template,
    style: {
        content: style
    },

    created() {
        setTimeout(() => {
            const stage = this.__el.querySelector("#cardinal-spline-stage")
            if (!stage) return
            stage.innerHTML = ""

            const W = stage.clientWidth
            const H = stage.clientHeight
            const painter = new Canvas(stage, { region: false })

            const cardinal = new Cardinal().setP(POINTS)

            // 平滑样条曲线
            const x0 = POINTS[0][0]
            const x1 = POINTS[POINTS.length - 1][0]
            painter.beginPath()
                .config({ strokeStyle: "#38bdf8", lineWidth: 2.5, lineCap: "round", lineJoin: "round" })
            for (let x = x0; x <= x1; x += 4) {
                const y = cardinal.use(x)
                if (x === x0) painter.moveTo(x, y)
                else painter.lineTo(x, y)
            }
            painter.stroke()

            // 原始控制点
            POINTS.forEach(pt => {
                painter.config({ fillStyle: "#f97316" }).fillCircle(pt[0], pt[1], 5)
            })

            // 原始折线对照（淡色）
            painter.beginPath()
                .config({ strokeStyle: "#cbd5e1", lineWidth: 1, lineDash: [6, 6] })
            POINTS.forEach((pt, idx) => {
                if (idx === 0) painter.moveTo(pt[0], pt[1])
                else painter.lineTo(pt[0], pt[1])
            })
            painter.stroke()
        }, 200)
    }
})
