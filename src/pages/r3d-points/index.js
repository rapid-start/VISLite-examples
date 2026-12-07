import { defineElement } from "zipaper"
import template from "./index.html"
import style from "./index.scss"

import Renderer3D from "@vislite/renderer3d"
import axesTheme from "../../tools/axesTheme"

const COUNT = 60

function buildPoints() {
    const list = []
    for (let i = 0; i < COUNT; i++) {
        const t = i / COUNT
        const angle = t * Math.PI * 4
        const r = 0.6 + t * 1.2
        list.push({
            x: +(r * Math.cos(angle)).toFixed(3),
            y: +(t * 2.4).toFixed(3),
            z: +(r * Math.sin(angle)).toFixed(3)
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
            const stage = this.__el.querySelector("#points-stage")
            const tip = this.__el.querySelector("#points-tip")
            const toggle = this.__el.querySelector("#points-toggle")
            if (!stage) return
            stage.innerHTML = ""

            const points = buildPoints()

            const renderer = new Renderer3D(stage, {
                dpr: window.devicePixelRatio || 1,
                camera: {
                    projection: "perspective",
                    alpha: 26,
                    beta: 36,
                    distance: 7,
                    center: [0, 1.2, 0]
                }
            })
            renderer.setLight({ ambient: 0.78, intensity: 1.0, direction: [0.5, 0.8, 0.4] })

            renderer.begin()
            renderer.addLine({
                points: points.map(p => [p.x, p.y, p.z]),
                color: "#f97316",
                opacity: 0.55
            })
            points.forEach(p => {
                renderer.addPoint({
                    x: p.x,
                    y: p.y,
                    z: p.z,
                    color: "#22d3ee",
                    size: 6,
                    userData: p
                })
            })
            renderer.addAxes({
                ...axesTheme(),
                x: { min: -2, max: 2, ticks: 5, label: "X" },
                y: { min: 0, max: 2.4, ticks: 4, label: "Y" },
                z: { min: -2, max: 2, ticks: 5, label: "Z" }
            })
            renderer.render()

            let ortho = false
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
                    const label = hit.kind === "point" ? "散点" : "轨迹"
                    tip.innerHTML = `${label} · 坐标 (<strong>${p[0].toFixed(2)}</strong>, <strong>${p[1].toFixed(2)}</strong>, <strong>${p[2].toFixed(2)}</strong>)`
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
