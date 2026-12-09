import { defineElement } from "zipaper"
import template from "./index.html"
import style from "./index.scss"

import Renderer3D from "@vislite/renderer3d"
import axesTheme from "../../tools/axesTheme"

const COUNT = 120
const RADIUS = 1.6

function mix(c1, c2, t) {
    const p = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]
    const a = p(c1), b = p(c2)
    const r = Math.round(a[0] + (b[0] - a[0]) * t)
    const g = Math.round(a[1] + (b[1] - a[1]) * t)
    const bl = Math.round(a[2] + (b[2] - a[2]) * t)
    return "#" + [r, g, bl].map(v => v.toString(16).padStart(2, "0")).join("")
}

function buildSphere() {
    const list = []
    const golden = Math.PI * (3 - Math.sqrt(5))
    for (let i = 0; i < COUNT; i++) {
        const y = 1 - (i / (COUNT - 1)) * 2
        const r = Math.sqrt(1 - y * y)
        const theta = i * golden
        const x = RADIUS * r * Math.cos(theta)
        const z = RADIUS * r * Math.sin(theta)
        const yn = (y + 1) / 2
        list.push({
            x: +x.toFixed(3),
            y: +(RADIUS * y).toFixed(3),
            z: +z.toFixed(3),
            color: mix("#34d399", "#60a5fa", yn)
        })
    }
    return list
}

export default defineElement({
    template,
    style: {
        content: style
    },

    created() {
        setTimeout(() => {
            const stage = this.__el.querySelector("#point-sphere-stage")
            const tip = this.__el.querySelector("#point-sphere-tip")
            if (!stage) return
            stage.innerHTML = ""

            const sphere = buildSphere()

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
            sphere.forEach(p => {
                renderer.addPoint({
                    x: p.x,
                    y: p.y,
                    z: p.z,
                    color: p.color,
                    size: 7,
                    userData: p
                })
            })
            renderer.addAxes({
                ...axesTheme(),
                x: { min: -1.8, max: 1.8, ticks: 5, label: "X" },
                y: { min: -1.8, max: 1.8, ticks: 5, label: "Y" },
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
                const rect = stage.getBoundingClientRect()
                const x = e.clientX - rect.left
                const y = e.clientY - rect.top

                if (dragging) {
                    const dx = e.clientX - lastX
                    const dy = e.clientY - lastY
                    lastX = e.clientX
                    lastY = e.clientY
                    const cam = renderer.camera
                    cam.beta -= dx * 0.3
                    cam.alpha += dy * 0.3
                    cam.alpha = Math.max(-80, Math.min(80, cam.alpha))
                    renderer.render()
                    return
                }

                const hit = renderer.hitTest(x, y)
                if (hit) {
                    const p = hit.point || []
                    tip.innerHTML = `球面点 · 坐标 (<strong>${p[0].toFixed(2)}</strong>, <strong>${p[1].toFixed(2)}</strong>, <strong>${p[2].toFixed(2)}</strong>)`
                    tip.style.left = x + "px"
                    tip.style.top = y + "px"
                    tip.hidden = false
                } else {
                    tip.hidden = true
                }
            })

            const endDrag = () => { dragging = false }
            stage.addEventListener("pointerup", endDrag)
            stage.addEventListener("pointercancel", endDrag)
            stage.addEventListener("pointerleave", () => { tip.hidden = true; endDrag() })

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
