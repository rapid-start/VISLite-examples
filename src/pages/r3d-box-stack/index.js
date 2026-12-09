import { defineElement } from "zipaper"
import template from "./index.html"
import style from "./index.scss"

import Renderer3D from "@vislite/renderer3d"
import axesTheme from "../../tools/axesTheme"

const BOX = 0.56
const LEVEL_H = 0.5

function buildStack() {
    const list = []
    // 底层：四角 + 中心
    const base = [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0]]
    base.forEach(([x, z]) => list.push({ layer: 0, x, y: 0, z, color: "#60a5fa" }))
    // 中层：十字
    const mid = [[0, 0], [-0.7, 0], [0.7, 0], [0, -0.7], [0, 0.7]]
    mid.forEach(([x, z]) => list.push({ layer: 1, x, y: LEVEL_H, z, color: "#34d399" }))
    // 顶层：单块
    list.push({ layer: 2, x: 0, y: LEVEL_H * 2, z: 0, color: "#fbbf24" })
    return list
}

const LABELS = ["底层", "中层", "顶层"]

export default defineElement({
    template,
    style: {
        content: style
    },

    created() {
        setTimeout(() => {
            const stage = this.__el.querySelector("#box-stack-stage")
            const tip = this.__el.querySelector("#box-stack-tip")
            if (!stage) return
            stage.innerHTML = ""

            const stack = buildStack()

            const renderer = new Renderer3D(stage, {
                dpr: window.devicePixelRatio || 1,
                camera: {
                    projection: "perspective",
                    alpha: 30,
                    beta: 36,
                    distance: 6,
                    center: [0, 0.9, 0]
                }
            })
            renderer.setLight({ ambient: 0.78, intensity: 1.0, direction: [0.5, 0.8, 0.4] })

            const boxes = []
            renderer.begin()
            stack.forEach(d => {
                renderer.addBox({
                    x: d.x,
                    y: d.y,
                    z: d.z,
                    width: BOX,
                    height: LEVEL_H,
                    depth: BOX,
                    color: d.color,
                    userData: { layer: d.layer }
                })
                boxes.push({ primitive: renderer.lastPrimitive, color: d.color, data: d })
            })
            renderer.addAxes({
                ...axesTheme(),
                x: { min: -1.5, max: 1.5, ticks: 4, label: "X" },
                y: { min: 0, max: 1.8, ticks: 4, label: "Y" },
                z: { min: -1.5, max: 1.5, ticks: 4, label: "Z" }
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
                    const box = boxes.find(b => b.primitive === hit.primitive)
                    if (box !== hovered) {
                        if (hovered) renderer.update(hovered.primitive, { color: hovered.color })
                        hovered = box
                        renderer.update(box.primitive, { color: "#ffffff" })
                        renderer.render()
                    }
                    tip.innerHTML = `${LABELS[box.data.layer]} · 第 <strong>${box.data.layer + 1}</strong> 层`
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
