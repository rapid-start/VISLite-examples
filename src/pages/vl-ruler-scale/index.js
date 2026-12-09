import { defineElement } from "zipaper"
import template from "./index.html"
import style from "./index.scss"

import { Canvas, ruler } from "vislite"

const DATA_MIN = 0
const DATA_MAX = 100
const TICK_COUNT = 5

export default defineElement({
    template,
    style: {
        content: style
    },

    created() {
        setTimeout(() => {
            const stage = this.__el.querySelector("#ruler-scale-stage")
            if (!stage) return
            stage.innerHTML = ""

            const W = stage.clientWidth
            const H = stage.clientHeight
            const painter = new Canvas(stage, { region: false })

            // 生成均匀刻度值（参数顺序：最大值、最小值、段数、约束）
            const ticks = ruler(DATA_MAX, DATA_MIN, TICK_COUNT, { min: DATA_MIN, max: DATA_MAX })

            const padX = 60
            const axisY = H / 2
            const axisLeft = padX
            const axisRight = W - padX

            const toX = value => axisLeft + (value - DATA_MIN) / (DATA_MAX - DATA_MIN) * (axisRight - axisLeft)

            // 主轴线
            painter.config({ strokeStyle: "#94a3b8", lineWidth: 1.5 })
                .beginPath()
                .moveTo(axisLeft, axisY)
                .lineTo(axisRight, axisY)
                .stroke()

            // 刻度线与标签
            ticks.forEach(value => {
                const x = toX(value)
                painter.config({ strokeStyle: "#94a3b8", lineWidth: 1.5 })
                    .beginPath()
                    .moveTo(x, axisY - 8)
                    .lineTo(x, axisY + 8)
                    .stroke()

                painter.config({ fillStyle: "#64748b", textAlign: "center", fontSize: 12 })
                    .fillText(String(Math.round(value)), x, axisY + 30)
            })

            // 刻度值序列标注
            painter.config({ fillStyle: "#334155", textAlign: "left", fontSize: 13 })
                .fillText("刻度：[" + ticks.map(v => Math.round(v)).join(", ") + "]", axisLeft, 60)
        }, 200)
    }
})
