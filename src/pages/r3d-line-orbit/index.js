import { defineElement } from "zipaper"
import template from "./index.html"
import style from "./index.scss"

import Renderer3D from "@vislite/renderer3d"
import axesTheme from "../../tools/axesTheme"

const SEG = 64

function ring(radius, tiltAxis, tiltDeg, color) {
    const pts = []
    const phi = tiltDeg * Math.PI / 180
    for (let i = 0; i <= SEG; i++) {
        const t = i / SEG * Math.PI * 2
        let x = radius * Math.cos(t)
        let y = 0
        let z = radius * Math.sin(t)
        if (tiltAxis === "x") {
            const ny = y * Math.cos(phi) - z * Math.sin(phi)
            const nz = y * Math.sin(phi) + z * Math.cos(phi)
            y = ny; z = nz
        } else if (tiltAxis === "z") {
            const nx = x * Math.cos(phi) - y * Math.sin(phi)
            const ny = x * Math.sin(phi) + y * Math.cos(phi)
            x = nx; y = ny
        }
        pts.push([+x.toFixed(3), +y.toFixed(3), +z.toFixed(3)])
    }
    return { points: pts, color }
}

const ORBITS = [
    ring(1.6, "none", 0, "#38bdf8"),
    ring(1.2, "x", 30, "#f97316"),
    ring(0.8, "z", 60, "#34d399")
]

export default defineElement({
    template,
    style: {
        content: style
    },

    created() {
        setTimeout(() => {
            const stage = this.__el.querySelector("#line-orbit-stage")
            if (!stage) return
            stage.innerHTML = ""

            const renderer = new Renderer3D(stage, {
                dpr: window.devicePixelRatio || 1,
                camera: {
                    projection: "perspective",
                    alpha: 28,
                    beta: 38,
                    distance: 6,
                    center: [0, 0, 0]
                }
            })
            renderer.setLight({ ambient: 0.78, intensity: 1.0, direction: [0.5, 0.8, 0.4] })

            renderer.begin()
            ORBITS.forEach(o => {
                renderer.addLine({ points: o.points, color: o.color, opacity: 0.85 })
            })
            renderer.addAxes({
                ...axesTheme(),
                x: { min: -1.8, max: 1.8, ticks: 5, label: "X" },
                y: { min: -1.2, max: 1.2, ticks: 4, label: "Y" },
                z: { min: -1.8, max: 1.8, ticks: 5, label: "Z" }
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
