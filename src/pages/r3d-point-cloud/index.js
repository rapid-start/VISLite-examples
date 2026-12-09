import { defineElement } from "zipaper"
import template from "./index.html"
import style from "./index.scss"

import Renderer3D from "@vislite/renderer3d"
import axesTheme from "../../tools/axesTheme"

const COUNT = 130

function mix(c1, c2, t) {
    const p = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]
    const a = p(c1), b = p(c2)
    const r = Math.round(a[0] + (b[0] - a[0]) * t)
    const g = Math.round(a[1] + (b[1] - a[1]) * t)
    const bl = Math.round(a[2] + (b[2] - a[2]) * t)
    return "#" + [r, g, bl].map(v => v.toString(16).padStart(2, "0")).join("")
}

function gaussian() {
    let u = 0, v = 0
    while (u === 0) u = Math.random()
    v = Math.random()
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

function buildCloud() {
    const list = []
    for (let i = 0; i < COUNT; i++) {
        const x = +(gaussian() * 0.85).toFixed(3)
        const y = +(gaussian() * 0.85).toFixed(3)
        const z = +(gaussian() * 0.85).toFixed(3)
        const r = Math.sqrt(x * x + y * y + z * z)
        const t = Math.min(r / 1.7, 1)
        list.push({
            x, y, z,
            size: 4 + t * 6,
            color: mix("#22d3ee", "#a78bfa", t),
            opacity: +(0.55 + t * 0.45).toFixed(2)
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
            const stage = this.__el.querySelector("#point-cloud-stage")
            const tip = this.__el.querySelector("#point-cloud-tip")
            if (!stage) return
            stage.innerHTML = ""

            const cloud = buildCloud()

            const renderer = new Renderer3D(stage, {
                dpr: window.devicePixelRatio || 1,
                camera: {
                    projection: "perspective",
                    alpha: 28,
                    beta: 38,
                    distance: 6.5,
                    center: [0, 0, 0]
                }
            })
            renderer.setLight({ ambient: 0.78, intensity: 1.0, direction: [0.5, 0.8, 0.4] })

            renderer.begin()
            cloud.forEach(p => {
                renderer.addPoint({
                    x: p.x,
                    y: p.y,
                    z: p.z,
                    color: p.color,
                    size: p.size,
                    opacity: p.opacity,
                    userData: p
                })
            })
            renderer.addAxes({
                ...axesTheme(),
                x: { min: -1.5, max: 1.5, ticks: 4, label: "X" },
                y: { min: -1.5, max: 1.5, ticks: 4, label: "Y" },
                z: { min: -1.5, max: 1.5, ticks: 4, label: "Z" }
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
                    tip.innerHTML = `散点 · 坐标 (<strong>${p[0].toFixed(2)}</strong>, <strong>${p[1].toFixed(2)}</strong>, <strong>${p[2].toFixed(2)}</strong>)`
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
