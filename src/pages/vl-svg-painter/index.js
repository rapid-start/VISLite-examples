import { defineElement } from "zipaper"
import template from "./index.html"
import style from "./index.scss"

import { SVG } from "vislite"

export default defineElement({
    template,
    style: {
        content: style
    },

    created() {
        setTimeout(() => {
            const stage = this.__el.querySelector("#svg-painter-stage")
            if (!stage) return
            stage.innerHTML = ""

            const W = stage.clientWidth
            const H = stage.clientHeight
            const painter = new SVG(stage)

            // 圆角矩形
            painter.appendBoard("rect")
                .config({ fillStyle: "#38bdf8", rectRadius: [12, 12, 12, 12] })
                .fillRect(40, 50, 160, 110)

            // 线性渐变实心圆
            const gradient = painter
                .createLinearGradient(260, 40, 380, 160)
                .setColor(0, "#ffffff")
                .setColor(1, "#f97316")
                .value()
            painter.appendBoard("circle")
                .config({ fillStyle: gradient })
                .fillCircle(320, 105, 58)

            // 描边圆
            painter.appendBoard("circle")
                .config({ strokeStyle: "#34d399", lineWidth: 3 })
                .fullCircle(470, 105, 52)

            // 折线路径
            painter.appendBoard("path")
                .beginPath()
                .config({ strokeStyle: "#8e24aa", lineWidth: 3, lineCap: "round", lineJoin: "round" })
                .moveTo(40, 250)
                .lineTo(180, 190)
                .lineTo(320, 270)
                .lineTo(470, 210)
                .stroke()

            // 可点击色块：在 stage 上做事件委托，命中色块后切换填充色
            painter.appendBoard("rect")
                .config({ fillStyle: "#fdd835", rectRadius: [8, 8, 8, 8] })
                .fillRect(W / 2 - 60, 300, 120, 44)
            stage.addEventListener("click", (event) => {
                const el = event.target
                if (el && el.tagName.toLowerCase() === "path" && el.getAttribute("fill") === "#fdd835") {
                    el.setAttribute("fill", "#f59e0b")
                }
            })

            // 文字
            painter.appendBoard("text")
                .config({ fontSize: 16, fillStyle: "#334155", textAlign: "center" })
                .fillText("点击黄色色块可切换配色", W / 2, 380)
        }, 200)
    }
})
