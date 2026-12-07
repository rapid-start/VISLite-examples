import { defineElement } from "zipaper"
import template from "./index.html"
import style from "./index.scss"

import Renderer3D from "@vislite/renderer3d"
import axesTheme from "../../tools/axesTheme"

const N = 4
const STEP = 1.0
const BAR = 0.68

function buildData() {
    const list = []
    for (let i = 0; i < N; i++) {
        for (let j = 0; j < N; j++) {
            const value = +(0.4 + 1.6 * Math.abs(Math.sin(i * 1.7 + j * 2.31))).toFixed(2)
            list.push({ i, j, x: (j - (N - 1) / 2) * STEP, z: (i - (N - 1) / 2) * STEP, value })
        }
    }
    return list
}

function mix(c1, c2, t) {
    const p = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]
    const a = p(c1), b = p(c2)
    const r = Math.round(a[0] + (b[0] - a[0]) * t)
    const g = Math.round(a[1] + (b[1] - a[1]) * t)
    const bl = Math.round(a[2] + (b[2] - a[2]) * t)
    return "#" + [r, g, bl].map(v => v.toString(16).padStart(2, "0")).join("")
}

export default defineElement({
    template,
    style: {
        content: style
    },

    created() {
        setTimeout(() => {
            const stage = this.__el.querySelector("#bars-stage")
            const tip = this.__el.querySelector("#bars-tip")
            if (!stage) return
            stage.innerHTML = ""

            const data = buildData()
            const max = Math.max(...data.map(d => d.value))

            const renderer = new Renderer3D(stage, {
                dpr: window.devicePixelRatio || 1,
                camera: {
                    projection: "perspective",
                    alpha: 28,
                    beta: 38,
                    distance: 6.5,
                    center: [0, 0.7, 0]
                }
            })
            renderer.setLight({ ambient: 0.78, intensity: 1.0, direction: [0.5, 0.8, 0.4] })

            const bars = []
            renderer.begin()
            data.forEach(d => {
                const t = d.value / max
                const color = mix("#38bdf8", "#f97316", t)
                renderer.addBox({
                    x: d.x,
                    y: 0,
                    z: d.z,
                    width: BAR,
                    height: d.value,
                    depth: BAR,
                    color,
                    userData: { i: d.i, j: d.j, value: d.value }
                })
                bars.push({ primitive: renderer.lastPrimitive, color, data: d })
            })
            renderer.addAxes({
                ...axesTheme(),
                x: { min: -2, max: 2, ticks: 5, label: "X" },
                y: { min: 0, max: 2.5, ticks: 4, label: "Y" },
                z: { min: -2, max: 2, ticks: 5, label: "Z" }
            })
            renderer.render()

            let dragging = false
            let lastX = 0
            let lastY = 0
            let hovered = null

            const resetHover = () => {
                if (hovered) {
                    renderer.update(hovered.primitive, { color: hovered.color })
                    hovered = null
                    renderer.render()
                }
                tip.hidden = true
            }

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
                if (hit && hit.primitive) {
                    const bar = bars.find(b => b.primitive === hit.primitive)
                    if (bar !== hovered) {
                        if (hovered) renderer.update(hovered.primitive, { color: hovered.color })
                        hovered = bar
                        renderer.update(bar.primitive, { color: "#ffffff" })
                        renderer.render()
                    }
                    const d = bar.data
                    tip.innerHTML = `第 <strong>${d.i + 1}</strong> 行 · 第 <strong>${d.j + 1}</strong> 列<br/>数值 <strong>${d.value.toFixed(2)}</strong>`
                    tip.style.left = x + "px"
                    tip.style.top = y + "px"
                    tip.hidden = false
                } else {
                    resetHover()
                }
            })

            const endDrag = () => { dragging = false }
            stage.addEventListener("pointerup", endDrag)
            stage.addEventListener("pointercancel", endDrag)
            stage.addEventListener("pointerleave", () => { resetHover(); endDrag() })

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
