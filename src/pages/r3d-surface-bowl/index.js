import { defineElement } from "zipaper"
import template from "./index.html"
import style from "./index.scss"

import Renderer3D from "@vislite/renderer3d"
import axesTheme from "../../tools/axesTheme"

const N = 19
const RANGE = 1.5

function bowl(x, z) {
    return (x * x + z * z) * 0.35 - 0.6
}

function buildSurface() {
    const x = []
    const z = []
    for (let i = 0; i < N; i++) {
        const v = -RANGE + (i / (N - 1)) * RANGE * 2
        x.push(+v.toFixed(3))
        z.push(+v.toFixed(3))
    }
    const values = []
    for (let j = 0; j < N; j++) {
        const row = []
        for (let i = 0; i < N; i++) row.push(+bowl(x[i], z[j]).toFixed(3))
        values.push(row)
    }
    return { x, z, values }
}

export default defineElement({
    template,
    style: {
        content: style
    },

    created() {
        setTimeout(() => {
            const stage = this.__el.querySelector("#surface-bowl-stage")
            if (!stage) return
            stage.innerHTML = ""

            const surface = buildSurface()

            const renderer = new Renderer3D(stage, {
                dpr: window.devicePixelRatio || 1,
                camera: {
                    projection: "perspective",
                    alpha: 28,
                    beta: 36,
                    distance: 6,
                    center: [0, 0, 0]
                }
            })
            renderer.setLight({ ambient: 0.78, intensity: 1.0, direction: [0.5, 0.8, 0.4] })

            renderer.begin()
            renderer.addSurface({
                x: surface.x,
                z: surface.z,
                values: surface.values,
                color: "#60a5fa",
                opacity: 0.8
            })
            renderer.addSurface({
                x: surface.x,
                z: surface.z,
                values: surface.values,
                color: "#e2e8f0",
                wireframe: true,
                opacity: 0.9
            })
            renderer.addAxes({
                ...axesTheme(),
                x: { min: -1.5, max: 1.5, ticks: 5, label: "X" },
                y: { min: -0.6, max: 0.3, ticks: 3, label: "Y" },
                z: { min: -1.5, max: 1.5, ticks: 5, label: "Z" }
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
