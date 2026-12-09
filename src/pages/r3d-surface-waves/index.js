import { defineElement } from "zipaper"
import template from "./index.html"
import style from "./index.scss"

import Renderer3D from "@vislite/renderer3d"
import axesTheme from "../../tools/axesTheme"

const N = 21
const RANGE = 1.5

function mix(c1, c2, t) {
    const p = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]
    const a = p(c1), b = p(c2)
    const r = Math.round(a[0] + (b[0] - a[0]) * t)
    const g = Math.round(a[1] + (b[1] - a[1]) * t)
    const bl = Math.round(a[2] + (b[2] - a[2]) * t)
    return "#" + [r, g, bl].map(v => v.toString(16).padStart(2, "0")).join("")
}

function height(x, z) {
    return Math.sin(x * 2.2) * Math.cos(z * 2.2) * 0.45 + Math.sin(x * 1.3 + z * 1.1) * 0.2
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
        for (let i = 0; i < N; i++) row.push(+height(x[i], z[j]).toFixed(3))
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
            const stage = this.__el.querySelector("#surface-waves-stage")
            if (!stage) return
            stage.innerHTML = ""

            const surface = buildSurface()

            const renderer = new Renderer3D(stage, {
                dpr: window.devicePixelRatio || 1,
                camera: {
                    projection: "perspective",
                    alpha: 30,
                    beta: 38,
                    distance: 6.5,
                    center: [0, 0, 0]
                }
            })
            renderer.setLight({ ambient: 0.78, intensity: 1.0, direction: [0.5, 0.8, 0.4] })

            renderer.begin()
            renderer.addSurface({
                x: surface.x,
                z: surface.z,
                values: surface.values,
                color: (x, y, z) => mix("#38bdf8", "#f97316", (y + 0.65) / 1.3),
                opacity: 0.95
            })
            renderer.addAxes({
                ...axesTheme(),
                x: { min: -1.5, max: 1.5, ticks: 5, label: "X" },
                y: { min: -0.6, max: 0.6, ticks: 3, label: "Y" },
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
