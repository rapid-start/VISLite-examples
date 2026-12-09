import { defineElement } from "zipaper"
import template from "./index.html"
import style from "./index.scss"

import { Canvas, PieLayout, getLoopColors } from "vislite"

const ORAL_DATA = [
    { value: 1048, name: "搜索引擎" },
    { value: 735, name: "直接访问" },
    { value: 580, name: "邮件" },
    { value: 484, name: "联盟广告" },
    { value: 300, name: "视频广告" }
]

export default defineElement({
    template,
    style: {
        content: style
    },

    created() {
        setTimeout(() => {
            const stage = this.__el.querySelector("#pie-solid-stage")
            if (!stage) return
            stage.innerHTML = ""

            const W = stage.clientWidth
            const H = stage.clientHeight
            const painter = new Canvas(stage, { region: true })

            const pieLayout = new PieLayout()
            pieLayout.setOption({
                cx: W / 2,
                cy: H / 2,
                radius: [0, 140]
            }).bind(ORAL_DATA, pie => {
                painter.clearRect(0, 0, W, H)
                const colors = getLoopColors(pie.count)

                for (let i = 0; i < pie.count; i++) {
                    const node = pie.node[i]

                    painter.setRegion(i + 1)
                        .config({ fillStyle: colors[i], shadowBlur: node.isHover ? 10 : 0 })
                        .fillArc(pie.cx, pie.cy, node.radius[0], node.radius[1], node.beginDeg, node.deg)

                    const label = node.label
                    painter.config({ strokeStyle: colors[i], lineWidth: 1.5, shadowBlur: 0 })
                        .beginPath()
                        .moveTo(label.line[0][0], label.line[0][1])
                        .lineTo(label.line[1][0], label.line[1][1])
                        .lineTo(label.line[2][0], label.line[2][1])
                        .stroke()

                    painter.config({ fillStyle: "#64748b", textAlign: label.align, fontSize: 12 })
                        .fillText(node.name, label.position[0], label.position[1])
                }
            })

            painter.bind("mousemove", region => {
                pieLayout.setHover(region ? +region - 1 : -1)
            })
        }, 200)
    }
})
