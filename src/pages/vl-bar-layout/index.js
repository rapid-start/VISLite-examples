import { defineElement } from "zipaper"
import template from "./index.html"
import style from "./index.scss"

import { Canvas, BarLayout, getLoopColors } from "vislite"

const ORAL_DATA = {
    category: ["一月", "二月", "三月"],
    value: [
        { name: "City Alpha", data: [165, 170, 30] },
        { name: "City Beta", data: [150, 105, 110] },
        { name: "City Gamma", data: [220, 82, 63] }
    ]
}

export default defineElement({
    template,
    style: {
        content: style
    },

    created() {
        setTimeout(() => {
            const stage = this.__el.querySelector("#bar-layout-stage")
            if (!stage) return
            stage.innerHTML = ""

            const W = stage.clientWidth
            const H = stage.clientHeight
            const painter = new Canvas(stage, { region: false })

            const barLayout = new BarLayout()
            barLayout.setOption({
                x: 60,
                y: H - 70,
                width: W - 100,
                height: H - 150,
                category: "xAxis"
            }).bind(ORAL_DATA, bar => {
                painter.clearRect(0, 0, W, H)

                // 坐标轴基线
                const c = bar.coordinate
                painter.config({ strokeStyle: "#cbd5e1", lineWidth: 1 })
                    .beginPath()
                    .moveTo(c.x, c.y)
                    .lineTo(c.x + c.width, c.y)
                    .stroke()

                const colors = getLoopColors(bar.node.length)
                for (let i = 0; i < bar.node.length; i++) {
                    painter.config({ fillStyle: colors[i] })
                    for (const item of bar.node[i].bar) {
                        painter.fillRect(item.x, item.y, item.width, item.height)
                    }
                }
            })
        }, 200)
    }
})
