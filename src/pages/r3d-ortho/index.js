import { defineElement } from "zipaper"
import template from "./index.html"
import style from "./index.scss"

import Renderer3D from "@vislite/renderer3d"
import axesTheme from "../../tools/axesTheme"

const BOXES = [
    { z: -1.6, color: "#38bdf8" },
    { z: 0, color: "#34d399" },
    { z: 1.6, color: "#f97316" }
]

export default defineElement({
    template,
    style: {
        content: style
    },

    created() {
        setTimeout(() => {
            const stage = this.__el.querySelector("#ortho-stage")
            const toggle = this.__el.querySelector("#ortho-toggle")
            if (!stage) return
            stage.innerHTML = ""

            const renderer = new Renderer3D(stage, {
                dpr: window.devicePixelRatio || 1,
                camera: {
                    projection: "orthographic",
                    orthoSize: 3,
                    alpha: 28,
                    beta: 30,
                    distance: 6,
                    center: [0, 0, 0]
                }
            })
            renderer.setLight({ ambient: 0.78, intensity: 1.0, direction: [0.5, 0.8, 0.4] })

            renderer.begin()
            BOXES.forEach(b => {
                renderer.addBox({
                    x: 0,
                    y: 0.25,
                    z: b.z,
                    width: 0.5,
                    height: 0.5,
                    depth: 0.5,
                    color: b.color
                })
            })
            renderer.addLine({
                points: [[0, 0, -1.6], [0, 0, 1.6]],
                color: "#94a3b8",
                opacity: 0.6
            })
            renderer.addAxes({
                ...axesTheme(),
                x: { min: -1.5, max: 1.5, ticks: 4, label: "X" },
                y: { min: 0, max: 1, ticks: 3, label: "Y" },
                z: { min: -2, max: 2, ticks: 5, label: "Z" }
            })
            renderer.render()

            let ortho = true
            toggle.addEventListener("click", () => {
                ortho = !ortho
                renderer.camera.projection = ortho ? "orthographic" : "perspective"
                renderer.render()
                toggle.textContent = ortho ? "切换透视投影" : "切换正交投影"
            })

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
                if (cam.projection === "orthographic") {
                    cam.orthoSize = Math.max(1.5, Math.min(6, cam.orthoSize * (1 + e.deltaY * 0.001)))
                } else {
                    cam.distance *= 1 + e.deltaY * 0.001
                    cam.distance = Math.max(3, Math.min(12, cam.distance))
                }
                renderer.render()
            }, { passive: false })
        }, 200)
    }
})
