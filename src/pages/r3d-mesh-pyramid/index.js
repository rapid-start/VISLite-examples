import { defineElement } from "zipaper"
import template from "./index.html"
import style from "./index.scss"

import Renderer3D from "@vislite/renderer3d"
import axesTheme from "../../tools/axesTheme"

const S = 0.8
const H = 1.4

function mix(c1, c2, t) {
    const p = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]
    const a = p(c1), b = p(c2)
    const r = Math.round(a[0] + (b[0] - a[0]) * t)
    const g = Math.round(a[1] + (b[1] - a[1]) * t)
    const bl = Math.round(a[2] + (b[2] - a[2]) * t)
    return "#" + [r, g, bl].map(v => v.toString(16).padStart(2, "0")).join("")
}

function buildPyramid() {
    const b0 = [-S, 0, -S]
    const b1 = [S, 0, -S]
    const b2 = [S, 0, S]
    const b3 = [-S, 0, S]
    const apex = [0, H, 0]

    const sides = [
        [apex, b0, b1],
        [apex, b1, b2],
        [apex, b2, b3],
        [apex, b3, b0]
    ]
    const base = [
        [b0, b3, b2],
        [b0, b2, b1]
    ]

    const vertices = []
    const colors = []
    sides.forEach((tri, k) => {
        const color = mix("#a78bfa", "#60a5fa", k / (sides.length - 1))
        tri.forEach(v => { vertices.push(v); colors.push(color) })
    })
    base.forEach(tri => {
        tri.forEach(v => { vertices.push(v); colors.push("#475569") })
    })
    return { vertices, colors }
}

export default defineElement({
    template,
    style: {
        content: style
    },

    created() {
        setTimeout(() => {
            const stage = this.__el.querySelector("#mesh-pyramid-stage")
            if (!stage) return
            stage.innerHTML = ""

            const pyramid = buildPyramid()

            const renderer = new Renderer3D(stage, {
                dpr: window.devicePixelRatio || 1,
                camera: {
                    projection: "perspective",
                    alpha: 28,
                    beta: 36,
                    distance: 5.5,
                    center: [0, 0.6, 0]
                }
            })
            renderer.setLight({ ambient: 0.78, intensity: 1.0, direction: [0.5, 0.8, 0.4] })

            renderer.begin()
            renderer.addMesh({
                vertices: pyramid.vertices,
                colors: pyramid.colors,
                opacity: 0.95
            })
            renderer.addAxes({
                ...axesTheme(),
                x: { min: -1, max: 1, ticks: 4, label: "X" },
                y: { min: 0, max: 1.5, ticks: 4, label: "Y" },
                z: { min: -1, max: 1, ticks: 4, label: "Z" }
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
