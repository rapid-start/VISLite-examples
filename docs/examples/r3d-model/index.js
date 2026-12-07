import Renderer3D from "@vislite/renderer3d"
import { obj } from "@vislite/renderer3d/obj"

const stage = document.getElementById("model-stage")

const renderer = new Renderer3D(stage, {
    dpr: window.devicePixelRatio || 1,
    camera: {
        projection: "perspective",
        alpha: 24,
        beta: 30,
        distance: 5,
        center: [0, 0.8, 0]
    }
})
renderer.setLight({ ambient: 0.78, intensity: 1.0, direction: [0.5, 0.8, 0.4] })

async function loadModel() {
    // 同目录 MTL / map_Kd 由 obj.load 自动按文件名查找
    const asset = await obj.load("./assets/box.obj")
    renderer.begin()
        .addAxes({
            x: { min: -2, max: 2, ticks: 5, label: "X" },
            y: { min: 0, max: 2, ticks: 4, label: "Y" },
            z: { min: -2, max: 2, ticks: 5, label: "Z" }
        })
        .addModel(asset)
        .render()
}

loadModel().catch(err => {
    console.error("模型加载失败：", err)
})

// 拖拽旋转 + 滚轮缩放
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

stage.addEventListener("wheel", e => {
    e.preventDefault()
    const cam = renderer.camera
    cam.distance *= 1 + e.deltaY * 0.001
    cam.distance = Math.max(3, Math.min(12, cam.distance))
    renderer.render()
}, { passive: false })
