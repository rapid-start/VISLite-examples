import { defineElement } from "zipaper"
import template from "./index.html"
import style from "./index.scss"

import { Canvas, animation } from "vislite"

const DURATION = 1200

export default defineElement({
    template,
    style: {
        content: style
    },

    created() {
        setTimeout(() => {
            const stage = this.__el.querySelector("#animation-tween-stage")
            const replayBtn = this.__el.querySelector("#replay-btn")
            if (!stage) return
            stage.innerHTML = ""

            const W = stage.clientWidth
            const H = stage.clientHeight
            const painter = new Canvas(stage, { region: false })

            let stop = null

            const draw = deep => {
                const barX = 70
                const barY = H / 2 - 24
                const barW = W - 140
                const barH = 48

                painter.clearRect(0, 0, W, H)

                // 背景轨道
                painter.config({ fillStyle: "#e2e8f0", rectRadius: [10, 10, 10, 10] })
                    .fillRect(barX, barY, barW, barH)

                // 进度填充
                const fillW = Math.max(0, barW * deep)
                painter.config({ fillStyle: "#38bdf8", rectRadius: [10, 10, 10, 10] })
                    .fillRect(barX, barY, fillW, barH)

                // 数值标签
                painter.config({ fillStyle: "#334155", textAlign: "center", fontSize: 18, fontWeight: 600 })
                    .fillText(Math.round(deep * 100) + "%", W / 2, barY + barH / 2 + 6)
            }

            const play = () => {
                if (stop) stop()
                draw(0)
                stop = animation(deep => draw(deep), DURATION, () => draw(1))
            }

            if (replayBtn) replayBtn.addEventListener("click", play)
            play()
        }, 200)
    }
})
