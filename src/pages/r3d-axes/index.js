import { defineElement } from "zipaper"
import template from "./index.html"
import style from "./index.scss"

import Renderer3D from "@vislite/renderer3d"
import axesTheme from "../../tools/axesTheme"

export default defineElement({
    template,
    style: {
        content: style
    },

    created() {
        setTimeout(() => {
            const stage = this.__el.querySelector("#axes-stage")
            if (!stage) return
            stage.innerHTML = ""

            const renderer = new Renderer3D(stage, {
                dpr: window.devicePixelRatio || 1,
                camera: {
                    projection: "perspective",
                    alpha: 28,
                    beta: 38,
                    distance: 7,
                    center: [0, 0, 0]
                }
            })
            renderer.setLight({ ambient: 0.78, intensity: 1.0, direction: [0.5, 0.8, 0.4] })

            renderer.begin()
            // 被标注对象：中心方块
            renderer.addBox({
                x: 0, y: 0.25, z: 0,
                width: 0.5, height: 0.5, depth: 0.5,
                color: "#f97316"
            })
            // 原点与三轴端点参考点
            renderer.addPoint({ x: 0, y: 0, z: 0, color: "#ffffff", size: 8 })
            renderer.addPoint({ x: 3, y: 0, z: 0, color: "#ef4444", size: 7 })
            renderer.addPoint({ x: 0, y: 3, z: 0, color: "#22c55e", size: 7 })
            renderer.addPoint({ x: 0, y: 0, z: 3, color: "#3b82f6", size: 7 })
            // 空间参考线
            renderer.addLine({
                points: [[0, 0, 0], [2, 1.5, 1]],
                color: "#a78bfa",
                opacity: 0.7
            })
            renderer.addAxes({
                ...axesTheme(),
                x: { min: -3, max: 3, ticks: 6, label: "X" },
                y: { min: -3, max: 3, ticks: 6, label: "Y" },
                z: { min: -3, max: 3, ticks: 6, label: "Z" }
            })
            renderer.render()

            let dragging = false
            let lastX = 0
            let lastY = 0

            stage.addEventListener("pointerdown", e => {
                dragging = true
                lastX = e.clientX
                lastY = e.clientY
                stage.setPointerCapture(e.pointerId)
            })

            stage.addEventListener("pointermove", e => {
                if (!dragging) return
                const dx = e.clientX - lastX
                const dy = e.clientY - lastY
                lastX = e.clientX
                lastY = e.clientY
                const cam = renderer.camera
                cam.beta -= dx * 0.3
                cam.alpha += dy * 0.3
                cam.alpha = Math.max(-80, Math.min(80, cam.alpha))
                renderer.render()
            })

            const endDrag = () => { dragging = false }
            stage.addEventListener("pointerup", endDrag)
            stage.addEventListener("pointercancel", endDrag)
            stage.addEventListener("pointerleave", endDrag)

            stage.addEventListener("wheel", e => {
                e.preventDefault()
                const cam = renderer.camera
                cam.distance *= 1 + e.deltaY * 0.001
                cam.distance = Math.max(3, Math.min(12, cam.distance))
                renderer.render()
            }, { passive: false })
        }, 200)
    }
})
