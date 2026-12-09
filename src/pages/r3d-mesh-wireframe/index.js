import { defineElement } from "zipaper"
import template from "./index.html"
import style from "./index.scss"

import Renderer3D from "@vislite/renderer3d"
import axesTheme from "../../tools/axesTheme"

const N = 13
const RANGE = 1.5

function wave(x, z) {
    return Math.sin(x * 2) * Math.cos(z * 2) * 0.4
}

function buildMesh() {
    const pts = []
    for (let j = 0; j < N; j++) {
        const z = -RANGE + (j / (N - 1)) * RANGE * 2
        const row = []
        for (let i = 0; i < N; i++) {
            const x = -RANGE + (i / (N - 1)) * RANGE * 2
            row.push([x, wave(x, z), z])
        }
        pts.push(row)
    }
    const vertices = []
    const colors = []
    for (let j = 0; j < N - 1; j++) {
        for (let i = 0; i < N - 1; i++) {
            const p0 = pts[j][i]
            const p1 = pts[j + 1][i]
            const p2 = pts[j][i + 1]
            const p3 = pts[j + 1][i + 1]
            const tris = [[p0, p1, p2], [p2, p1, p3]]
            tris.forEach(tri => {
                tri.forEach(v => {
                    vertices.push(v)
                    colors.push("#22d3ee")
                })
            })
        }
    }
    return { vertices, colors }
}

export default defineElement({
    template,
    style: {
        content: style
    },

    created() {
        setTimeout(() => {
            const stage = this.__el.querySelector("#mesh-wireframe-stage")
            if (!stage) return
            stage.innerHTML = ""

            const mesh = buildMesh()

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
            renderer.addMesh({
                vertices: mesh.vertices,
                colors: mesh.colors,
                wireframe: true,
                opacity: 0.9
            })
            renderer.addAxes({
                ...axesTheme(),
                x: { min: -1.5, max: 1.5, ticks: 5, label: "X" },
                y: { min: -0.5, max: 0.5, ticks: 3, label: "Y" },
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
